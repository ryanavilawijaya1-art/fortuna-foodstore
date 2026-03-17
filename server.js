/* ==========================================
   FORTUNA FOODSTORE — Express Server
   ========================================== */

const express = require('express');
const session = require('express-session');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const { getDb, initializeDatabase, seedAdmin, seedData } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// ========== MIDDLEWARE ==========
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'fortuna-foodstore-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Serve static files (frontend)
app.use(express.static(path.join(__dirname), {
    index: 'index.html'
}));

// Serve admin panel
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// ========== IMAGE UPLOAD ==========
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(__dirname, 'images');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const name = 'prod_' + Date.now() + ext;
        cb(null, name);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Format file tidak didukung. Gunakan JPG, PNG, atau WebP.'));
        }
    }
});

// ========== AUTH MIDDLEWARE ==========
function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) {
        return next();
    }
    return res.status(401).json({ error: 'Unauthorized. Silakan login terlebih dahulu.' });
}

// ==========================================
//  PUBLIC API ROUTES
// ==========================================

// GET /api/categories — list all categories
app.get('/api/categories', (req, res) => {
    const db = getDb();
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC').all();
    res.json(categories);
});

// GET /api/categories/:key/products — products for a category
app.get('/api/categories/:key/products', (req, res) => {
    const db = getDb();
    const category = db.prepare('SELECT * FROM categories WHERE key = ?').get(req.params.key);
    if (!category) return res.status(404).json({ error: 'Kategori tidak ditemukan.' });

    const products = db.prepare('SELECT * FROM products WHERE category_key = ? ORDER BY sort_order ASC').all(req.params.key);
    res.json({ category, products });
});

// ==========================================
//  ADMIN AUTH ROUTES
// ==========================================

// POST /api/admin/login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Username dan password wajib diisi.' });
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ error: 'Username atau password salah.' });
    }

    req.session.isAdmin = true;
    req.session.adminUser = username;
    res.json({ success: true, message: 'Login berhasil!' });
});

// POST /api/admin/logout
app.post('/api/admin/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// GET /api/admin/check — check if logged in
app.get('/api/admin/check', (req, res) => {
    res.json({ isAdmin: !!(req.session && req.session.isAdmin) });
});

// ==========================================
//  ADMIN CRUD ROUTES
// ==========================================

// --- Products ---

// GET /api/admin/products — all products with category name
app.get('/api/admin/products', requireAdmin, (req, res) => {
    const db = getDb();
    const products = db.prepare(`
        SELECT p.*, c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_key = c.key
        ORDER BY p.category_key, p.sort_order ASC
    `).all();
    res.json(products);
});

// POST /api/admin/products — add new product
app.post('/api/admin/products', requireAdmin, (req, res) => {
    const { category_key, name, description, image, badge, shopee_link, sort_order } = req.body;
    if (!category_key || !name) {
        return res.status(400).json({ error: 'category_key dan name wajib diisi.' });
    }

    const db = getDb();
    const result = db.prepare(`
        INSERT INTO products (category_key, name, description, image, badge, shopee_link, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(category_key, name, description || '', image || '', badge || '', shopee_link || 'https://shopee.co.id/fortunafoodstore', sort_order || 0);

    res.json({ success: true, id: result.lastInsertRowid });
});

// PUT /api/admin/products/:id — update product
app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const { name, description, image, badge, shopee_link, sort_order, category_key } = req.body;
    const db = getDb();

    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Produk tidak ditemukan.' });

    db.prepare(`
        UPDATE products SET name=?, description=?, image=?, badge=?, shopee_link=?, sort_order=?, category_key=?
        WHERE id=?
    `).run(
        name || existing.name,
        description !== undefined ? description : existing.description,
        image || existing.image,
        badge !== undefined ? badge : existing.badge,
        shopee_link || existing.shopee_link,
        sort_order !== undefined ? sort_order : existing.sort_order,
        category_key || existing.category_key,
        req.params.id
    );

    res.json({ success: true });
});

// DELETE /api/admin/products/:id — delete product
app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = getDb();
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ success: true });
});

// --- Categories ---

// POST /api/admin/categories — add category
app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const { key, name, emoji, description, bg_gradient, sort_order } = req.body;
    if (!key || !name) {
        return res.status(400).json({ error: 'key dan name wajib diisi.' });
    }

    const db = getDb();
    try {
        const result = db.prepare(`
            INSERT INTO categories (key, name, emoji, description, bg_gradient, sort_order)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(key, name, emoji || '', description || '', bg_gradient || '', sort_order || 0);
        res.json({ success: true, id: result.lastInsertRowid });
    } catch (e) {
        res.status(400).json({ error: 'Key kategori sudah digunakan.' });
    }
});

// PUT /api/admin/categories/:id — update category
app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const { name, emoji, description, bg_gradient, sort_order } = req.body;
    const db = getDb();

    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Kategori tidak ditemukan.' });

    db.prepare(`
        UPDATE categories SET name=?, emoji=?, description=?, bg_gradient=?, sort_order=?
        WHERE id=?
    `).run(
        name || existing.name,
        emoji !== undefined ? emoji : existing.emoji,
        description !== undefined ? description : existing.description,
        bg_gradient || existing.bg_gradient,
        sort_order !== undefined ? sort_order : existing.sort_order,
        req.params.id
    );

    res.json({ success: true });
});

// DELETE /api/admin/categories/:id — delete category + its products
app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const db = getDb();
    const cat = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
    if (!cat) return res.status(404).json({ error: 'Kategori tidak ditemukan.' });

    const deleteAll = db.transaction(() => {
        db.prepare('DELETE FROM products WHERE category_key = ?').run(cat.key);
        db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
    });
    deleteAll();

    res.json({ success: true });
});

// --- Upload ---

// POST /api/admin/upload — upload product image
app.post('/api/admin/upload', requireAdmin, upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
    res.json({ success: true, path: 'images/' + req.file.filename });
});

// ==========================================
//  INITIALIZE & START
// ==========================================
initializeDatabase();
seedAdmin();
seedData();

app.listen(PORT, () => {
    console.log('');
    console.log('🏪 ═══════════════════════════════════════');
    console.log('   FORTUNA FOODSTORE SERVER');
    console.log('   ─────────────────────────────────────');
    console.log(`   🌐 Website:  http://localhost:${PORT}`);
    console.log(`   🔧 Admin:    http://localhost:${PORT}/admin`);
    console.log('   📦 Database: SQLite (database.db)');
    console.log('═══════════════════════════════════════════');
    console.log('');
});
