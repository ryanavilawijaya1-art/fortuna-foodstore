/* ==========================================
   FORTUNA FOODSTORE — Database Setup (SQLite)
   ========================================== */

const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.db');

let db;

function getDb() {
    if (!db) {
        db = new Database(DB_PATH);
        db.pragma('journal_mode = WAL');
        db.pragma('foreign_keys = ON');
    }
    return db;
}

/* ---------- Create Tables ---------- */
function initializeDatabase() {
    const db = getDb();

    db.exec(`
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            key TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            emoji TEXT DEFAULT '',
            description TEXT DEFAULT '',
            bg_gradient TEXT DEFAULT '',
            sort_order INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_key TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT DEFAULT '',
            image TEXT DEFAULT '',
            badge TEXT DEFAULT '',
            shopee_link TEXT DEFAULT 'https://shopee.co.id/fortunafoodstore',
            sort_order INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (category_key) REFERENCES categories(key)
        );

        CREATE TABLE IF NOT EXISTS admin_users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
        );
    `);

    console.log('✅ Database tables created.');
}

/* ---------- Seed Default Admin ---------- */
function seedAdmin() {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin');

    if (!existing) {
        const hash = bcrypt.hashSync('fortuna2026', 10);
        db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run('admin', hash);
        console.log('✅ Default admin created (admin / fortuna2026)');
    }
}

/* ---------- Seed Categories & Products ---------- */
function seedData() {
    const db = getDb();

    // Check if already seeded
    const count = db.prepare('SELECT COUNT(*) as c FROM categories').get();
    if (count.c > 0) {
        console.log('ℹ️  Data already exists, skipping seed.');
        return;
    }

    const insertCat = db.prepare(`
        INSERT INTO categories (key, name, emoji, description, bg_gradient, sort_order)
        VALUES (@key, @name, @emoji, @description, @bg_gradient, @sort_order)
    `);

    const insertProd = db.prepare(`
        INSERT INTO products (category_key, name, description, image, badge, shopee_link, sort_order)
        VALUES (@category_key, @name, @description, @image, @badge, @shopee_link, @sort_order)
    `);

    // --- Categories ---
    const categories = [
        { key: 'healthy',   name: 'Healthy Food Ingredients', emoji: '🥦', description: 'Bahan makanan sehat pilihan', bg_gradient: 'linear-gradient(135deg,#e0f7e9,#b2f0c2)', sort_order: 1 },
        { key: 'japanese',  name: 'Japanese Food Ingredients', emoji: '🍱', description: 'Bahan masakan asli Jepang', bg_gradient: 'linear-gradient(135deg,#fff0f5,#ffc2d9)', sort_order: 2 },
        { key: 'kue',       name: 'Bahan Tambahan Kue', emoji: '🧁', description: 'Emulsifier, perisa, pewarna', bg_gradient: 'linear-gradient(135deg,#fff8e1,#ffe082)', sort_order: 3 },
        { key: 'condiments', name: 'Condiments', emoji: '🫙', description: 'Saus, sambal & bumbu pelengkap', bg_gradient: 'linear-gradient(135deg,#fff3e0,#ffcc80)', sort_order: 4 },
        { key: 'filling',   name: 'Filling', emoji: '🍓', description: 'Isian kue, roti & pastri', bg_gradient: 'linear-gradient(135deg,#fce4ec,#f48fb1)', sort_order: 5 },
        { key: 'flour',     name: 'Flour', emoji: '🌾', description: 'Tepung terigu, beras & jenis lainnya', bg_gradient: 'linear-gradient(135deg,#f5f5f5,#e0e0e0)', sort_order: 6 },
        { key: 'frozen',    name: 'Frozen Food', emoji: '🧊', description: 'Makanan beku siap pakai', bg_gradient: 'linear-gradient(135deg,#e3f2fd,#90caf9)', sort_order: 7 },
        { key: 'packaging', name: 'Packaging Kemasan', emoji: '📦', description: 'Wadah, plastik & kemasan food grade', bg_gradient: 'linear-gradient(135deg,#ede7f6,#ce93d8)', sort_order: 8 },
        { key: 'nut',       name: 'Nut Seed Grain', emoji: '🥜', description: 'Kacang, biji-bijian & serealia', bg_gradient: 'linear-gradient(135deg,#fff8e1,#ffecb3)', sort_order: 9 },
        { key: 'sweetener', name: 'Sweetener', emoji: '🍯', description: 'Gula, madu & pemanis alternatif', bg_gradient: 'linear-gradient(135deg,#fce4ec,#ffcdd2)', sort_order: 10 },
    ];

    // --- Products per category ---
    const products = [
        // Healthy Food
        { category_key: 'healthy', name: 'Oat Flakes Premium', description: 'Oat pilihan kaya serat untuk sarapan sehat setiap hari.', image: 'images/prod_healthy.png', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'healthy', name: 'Chia Seeds Organik', description: 'Biji chia organik kaya omega-3, protein & serat alami.', image: 'images/prod_healthy.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'healthy', name: 'Psyllium Husk', description: 'Serat alami untuk pencernaan sehat dan diet rendah karbohidrat.', image: 'images/prod_healthy.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'healthy', name: 'Flaxseed / Biji Rami', description: 'Sumber omega-3 nabati dan antioksidan alami.', image: 'images/prod_healthy.png', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'healthy', name: 'Quinoa Putih', description: 'Superfood tinggi protein, bebas gluten, cocok untuk diet sehat.', image: 'images/prod_healthy.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'healthy', name: 'Madu Murni Raw', description: 'Madu asli tanpa pengolahan, kaya enzim dan antioksidan.', image: 'images/prod_healthy.png', badge: 'Hot', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },

        // Japanese Food
        { category_key: 'japanese', name: 'Miso Paste', description: 'Pasta miso Jepang asli untuk sup, marinade, dan saus.', image: 'images/prod_japanese.png', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'japanese', name: 'Nori / Rumput Laut', description: 'Nori premium untuk sushi, onigiri, dan snack sehat.', image: 'images/prod_japanese.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'japanese', name: 'Dashi Stock / Kaldu', description: 'Kaldu dashi instan untuk berbagai masakan Jepang.', image: 'images/prod_japanese.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'japanese', name: 'Katakuriko / Tepung Kentang', description: 'Tepung katakuriko untuk karaage, mochi, dan thickener kuah.', image: 'images/prod_japanese.png', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'japanese', name: 'Togarashi / Cabai Jepang', description: 'Bumbu cabai khas Jepang untuk ramen, teriyaki, dan takoyaki.', image: 'images/prod_japanese.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'japanese', name: 'Matcha Powder Grade A', description: 'Matcha premium grade A untuk minuman, kue, dan dessert.', image: 'images/prod_japanese.png', badge: 'Hot', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },

        // Bahan Tambahan Kue
        { category_key: 'kue', name: 'SP Emulsifier', description: 'Emulsifier SP untuk mengembangkan dan melembutkan cake/bolu.', image: 'images/prod_kue.png', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'kue', name: 'Baking Powder', description: 'Baking powder double acting untuk pengembang kue sempurna.', image: 'images/prod_kue.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'kue', name: 'Ovalet / Cake Emulsifier', description: 'Ovalet untuk bolu, cake, dan sponge cake agar lembut.', image: 'images/prod_kue.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'kue', name: 'Perisa Vanilla Premium', description: 'Ekstrak vanilla asli untuk cita rasa kue yang harum dan lezat.', image: 'images/prod_kue.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'kue', name: 'Pewarna Makanan Set', description: 'Set pewarna makanan food grade untuk dekorasi kue.', image: 'images/prod_kue.png', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'kue', name: 'Cream of Tartar', description: 'Penstabil putih telur untuk meringue, macaron, dan butter cream.', image: 'images/prod_kue.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },

        // Condiments
        { category_key: 'condiments', name: 'Kecap Asin Import', description: 'Kecap asin premium untuk tumisan, marinade, dan sushi.', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'condiments', name: 'Oyster Sauce Premium', description: 'Saus tiram kental untuk tumisan, cah sayur, dan nasi goreng.', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'condiments', name: 'Fish Sauce / Kecap Ikan', description: 'Kecap ikan Thailand untuk bumbu masakan dan saus.', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'condiments', name: 'Sriracha Sauce', description: 'Saus cabai Sriracha original untuk cocolan dan bumbu.', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80', badge: 'Hot', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'condiments', name: 'Sesame Oil / Minyak Wijen', description: 'Minyak wijen premium untuk aroma masakan Asia yang khas.', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'condiments', name: 'Hoisin Sauce', description: 'Saus hoisin manis untuk bebek peking, pecel mie, dan tumisan.', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },

        // Filling
        { category_key: 'filling', name: 'Selai Strawberry', description: 'Selai stroberi manis untuk isian roti, kue, dan pastri.', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'filling', name: 'Nutella / Cokelat Hazelnut', description: 'Pasta cokelat hazelnut untuk isian roti, crepe, dan wafer.', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80', badge: 'Hot', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'filling', name: 'Pasta Pandan', description: 'Pasta pandan kaya aroma untuk isian kue, klepon, dan wajik.', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'filling', name: 'Custard Powder', description: 'Bubuk custard instan untuk isian sus dan donat yang creamy.', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'filling', name: 'Red Bean Paste', description: 'Pasta kacang merah manis untuk isian mochi, roti, dan daifuku.', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'filling', name: 'Cream Cheese Block', description: 'Krim keju premium untuk isian kue, cheesecake, dan frosting.', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },

        // Flour (Sriboga real products)
        { category_key: 'flour', name: 'Sriboga Hime Tepung Terigu Original Premium 1kg', description: 'Tepung terigu premium serbaguna untuk roti, mie, pastri, dan aneka kue.', image: 'images/flour_hime.png', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/Sriboga-Hime-Tepung-Terigu-Original-Premium-1kg-i.1122099849.25801723714', sort_order: 1 },
        { category_key: 'flour', name: 'Sriboga Double Zero Tepung Terigu Premium 1kg', description: 'Tepung terigu double zero berkualitas tinggi, ideal untuk pizza dan pasta.', image: 'images/flour_doublezero.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'flour', name: 'Sriboga Ninja Tepung Terigu Original Premium 1kg', description: 'Tepung terigu original premium untuk berbagai kebutuhan masakan sehari-hari.', image: 'images/flour_ninja.png', badge: '', shopee_link: 'https://shopee.co.id/Sriboga-Ninja-Tepung-Terigu-Original-Premium-1kg-i.1122099849.20986487589', sort_order: 3 },
        { category_key: 'flour', name: 'Sriboga Easymix Japanese Tempura 1kg', description: 'Tepung siap pakai untuk tempura gaya Jepang yang crispy dan renyah.', image: 'images/flour_tempura.png', badge: 'New', shopee_link: 'https://shopee.co.id/Sriboga-Easymix-Japanese-Tempura-Tepung-Siap-Pakai-1kg-i.1122099849.25151916349', sort_order: 4 },
        { category_key: 'flour', name: 'Sriboga Easymix Crispy ala Kentucky 1kg', description: 'Tepung bumbu siap pakai untuk ayam goreng crispy ala Kentucky.', image: 'images/flour_kentucky.png', badge: 'Hot', shopee_link: 'https://shopee.co.id/Sriboga-Easymix-Crispy-Ala-Kentucky-Tepung-Siap-Pakai-1kg-i.1122099849.20995485483', sort_order: 5 },
        { category_key: 'flour', name: "Sriboga Easymix Fish 'n Chip Batter 1kg", description: 'Tepung siap pakai untuk fish & chip yang renyah dan lezat.', image: 'images/flour_fishnchip.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },
        { category_key: 'flour', name: 'Sriboga Yokozuna Tepung Terigu Original Premium 1kg', description: 'Tepung terigu Yokozuna premium untuk berbagai olahan kue dan masakan.', image: 'images/flour_yokozuna.png', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 7 },

        // Frozen Food
        { category_key: 'frozen', name: 'Pastry Sheet / Puff Pastry', description: 'Adonan puff pastry siap pakai untuk croissant dan pastel.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'frozen', name: 'Pie Crust Frozen', description: 'Kulit pie siap pakai untuk tart buah dan custard tart.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'frozen', name: 'Kluwan / Gyoza Skin', description: 'Kulit gyoza tipis untuk pangsit goreng, kukus, dan soup.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', badge: 'Hot', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'frozen', name: 'Spring Roll Pastry', description: 'Kulit lumpia tipis renyah untuk lumpia goreng dan segar.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'frozen', name: 'Wontons / Kulit Pangsit', description: 'Kulit wonton untuk sup, goreng, dan yam wonton.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'frozen', name: 'Cream Puff / Choux Shell', description: 'Cangkang sus beku siap isi untuk cream puff dan eclairs.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },

        // Packaging
        { category_key: 'packaging', name: 'Dus Kotak Kue', description: 'Kotak kemasan kue berbagai ukuran, cantik dan food grade.', image: 'https://images.unsplash.com/photo-1612099456671-bddee3e3db7f?w=400&q=80', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'packaging', name: 'Plastik Mika Roll Cake', description: 'Plastik mika bening untuk kemasan roll cake dan dessert.', image: 'https://images.unsplash.com/photo-1612099456671-bddee3e3db7f?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'packaging', name: 'Paper Bag Kraft', description: 'Kantong kertas kraft cokelat untuk bakery dan oleh-oleh.', image: 'https://images.unsplash.com/photo-1612099456671-bddee3e3db7f?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'packaging', name: 'Baking Cup / Cupcake Liner', description: 'Cup kertas untuk cupcake, muffin, dan kue bolu mini.', image: 'https://images.unsplash.com/photo-1612099456671-bddee3e3db7f?w=400&q=80', badge: 'Hot', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'packaging', name: 'Seal Bag / Standing Pouch', description: 'Kantong plastik berdiri dengan zipper untuk snack dan kue.', image: 'https://images.unsplash.com/photo-1612099456671-bddee3e3db7f?w=400&q=80', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'packaging', name: 'Loyang Alumunium Foil', description: 'Loyang foil sekali pakai untuk brownies, puding, dan lasagna.', image: 'https://images.unsplash.com/photo-1612099456671-bddee3e3db7f?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },

        // Nut Seed Grain
        { category_key: 'nut', name: 'Almond Roasted', description: 'Kacang almond panggang premium, kaya protein dan lemak sehat.', image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&q=80', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'nut', name: 'Walnut / Kenari Import', description: 'Walnut berkualitas untuk kue, granola, dan salad premium.', image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'nut', name: 'Sunflower Seeds', description: 'Biji bunga matahari panggang untuk topping roti dan salad.', image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'nut', name: 'Wijen Putih / Sesame', description: 'Biji wijen putih untuk roti burger, onde-onde, dan onigiri.', image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&q=80', badge: 'Hot', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'nut', name: 'Cashew / Mete Premium', description: 'Kacang mete pilihan, renyah dan bergizi untuk snack sehat.', image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'nut', name: 'Pumpkin Seeds', description: 'Biji labu hijau untuk smoothie bowl, granola, dan salad.', image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&q=80', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },

        // Sweetener
        { category_key: 'sweetener', name: 'Gula Pasir Premium', description: 'Gula pasir putih halus premium untuk berbagai kebutuhan kue.', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80', badge: 'Best Seller', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 1 },
        { category_key: 'sweetener', name: 'Brown Sugar / Gula Merah', description: 'Gula cokelat lembab kaya molases untuk cookies dan kopi.', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 2 },
        { category_key: 'sweetener', name: 'Erythritol / Gula Diet', description: 'Pemanis erythritol bebas kalori untuk kue diet dan keto.', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80', badge: 'Hot', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 3 },
        { category_key: 'sweetener', name: 'Stevia Powder', description: 'Pemanis alami dari daun stevia, 200x lebih manis dari gula.', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 4 },
        { category_key: 'sweetener', name: 'Palm Sugar / Gula Aren', description: 'Gula aren asli untuk kolak, wedang, cendol, dan es buah.', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80', badge: '', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 5 },
        { category_key: 'sweetener', name: 'Powdered Sugar / Gula Halus', description: 'Gula tepung ultra-halus untuk frosting, donat, dan buttercream.', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80', badge: 'New', shopee_link: 'https://shopee.co.id/fortunafoodstore', sort_order: 6 },
    ];

    // Insert in transaction for speed
    const seedAll = db.transaction(() => {
        categories.forEach(c => insertCat.run(c));
        products.forEach(p => insertProd.run(p));
    });

    seedAll();
    console.log(`✅ Seeded ${categories.length} categories and ${products.length} products.`);
}

/* ---------- Exports ---------- */
module.exports = { getDb, initializeDatabase, seedAdmin, seedData };
