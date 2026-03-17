/* ==========================================
   FORTUNA FOODSTORE — Admin Panel JavaScript
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    const API = '';

    // Elements
    const loginScreen = document.getElementById('loginScreen');
    const dashboard = document.getElementById('adminDashboard');
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');
    const sidebar = document.getElementById('sidebar');
    const btnMenu = document.getElementById('btnMenu');
    const btnLogout = document.getElementById('btnLogout');
    const pageTitle = document.getElementById('pageTitle');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const modalClose = document.getElementById('modalClose');

    let allCategories = [];
    let allProducts = [];

    // ========== AUTH ==========
    async function checkAuth() {
        try {
            const res = await fetch(`${API}/api/admin/check`);
            const data = await res.json();
            if (data.isAdmin) {
                showDashboard();
            }
        } catch (e) { /* not logged in */ }
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginError.style.display = 'none';

        const username = document.getElementById('loginUser').value;
        const password = document.getElementById('loginPass').value;

        try {
            const res = await fetch(`${API}/api/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (data.success) {
                showDashboard();
            } else {
                loginError.textContent = data.error || 'Login gagal!';
                loginError.style.display = 'block';
            }
        } catch (err) {
            loginError.textContent = 'Tidak bisa terhubung ke server!';
            loginError.style.display = 'block';
        }
    });

    btnLogout.addEventListener('click', async () => {
        await fetch(`${API}/api/admin/logout`, { method: 'POST' });
        dashboard.style.display = 'none';
        loginScreen.style.display = 'flex';
    });

    function showDashboard() {
        loginScreen.style.display = 'none';
        dashboard.style.display = 'flex';
        loadDashboard();
    }

    // ========== NAVIGATION ==========
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;

            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            document.getElementById('page' + page.charAt(0).toUpperCase() + page.slice(1)).classList.add('active');

            const titles = { dashboard: 'Dashboard', products: 'Produk', categories: 'Kategori' };
            pageTitle.textContent = titles[page] || page;

            if (page === 'products') loadProducts();
            if (page === 'categories') loadCategories();
            if (page === 'dashboard') loadDashboard();

            sidebar.classList.remove('open');
        });
    });

    btnMenu.addEventListener('click', () => sidebar.classList.toggle('open'));

    // ========== MODAL ==========
    function openModal(title, html) {
        modalTitle.textContent = title;
        modalBody.innerHTML = html;
        modalOverlay.classList.add('active');
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
    }

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // ========== DASHBOARD ==========
    async function loadDashboard() {
        try {
            const [catRes, prodRes] = await Promise.all([
                fetch(`${API}/api/categories`),
                fetch(`${API}/api/admin/products`)
            ]);
            allCategories = await catRes.json();
            allProducts = await prodRes.json();

            document.getElementById('statCategories').textContent = allCategories.length;
            document.getElementById('statProducts').textContent = allProducts.length;

            const imgs = allProducts.filter(p => p.image && !p.image.startsWith('http')).length;
            document.getElementById('statImages').textContent = imgs;
        } catch (e) {
            console.error('Failed to load dashboard:', e);
        }
    }

    // ========== PRODUCTS ==========
    async function loadProducts() {
        try {
            const [catRes, prodRes] = await Promise.all([
                fetch(`${API}/api/categories`),
                fetch(`${API}/api/admin/products`)
            ]);
            allCategories = await catRes.json();
            allProducts = await prodRes.json();

            // Populate filter
            const filter = document.getElementById('filterCategory');
            const current = filter.value;
            filter.innerHTML = '<option value="">Semua Kategori</option>';
            allCategories.forEach(c => {
                filter.innerHTML += `<option value="${c.key}" ${c.key === current ? 'selected' : ''}>${c.emoji} ${c.name}</option>`;
            });

            renderProducts(current);

            filter.onchange = () => renderProducts(filter.value);
        } catch (e) {
            console.error('Failed to load products:', e);
        }
    }

    function renderProducts(filterKey) {
        const filtered = filterKey ? allProducts.filter(p => p.category_key === filterKey) : allProducts;
        const tbody = document.getElementById('productsBody');

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--admin-text2);padding:40px">Belum ada produk.</td></tr>';
            return;
        }

        tbody.innerHTML = filtered.map(p => {
            const imgSrc = p.image || '';
            const badgeClass = p.badge === 'Best Seller' ? 'best' : p.badge === 'New' ? 'new' : p.badge === 'Hot' ? 'hot' : '';
            return `
                <tr>
                    <td><img src="${imgSrc.startsWith('http') ? imgSrc : '/' + imgSrc}" class="product-thumb" onerror="this.style.background='#2d3140'" alt=""></td>
                    <td><strong>${escHtml(p.name)}</strong><br><small style="color:var(--admin-text2)">${escHtml((p.description || '').substring(0, 60))}...</small></td>
                    <td>${escHtml(p.category_name || p.category_key)}</td>
                    <td>${p.badge ? `<span class="badge-tag ${badgeClass}">${escHtml(p.badge)}</span>` : '—'}</td>
                    <td>
                        <div class="action-btns">
                            <button class="btn-edit" onclick="editProduct(${p.id})" title="Edit"><i class="fas fa-pen"></i></button>
                            <button class="btn-delete" onclick="deleteProduct(${p.id})" title="Hapus"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Add Product
    document.getElementById('btnAddProduct').addEventListener('click', () => {
        const catOpts = allCategories.map(c => `<option value="${c.key}">${c.emoji} ${c.name}</option>`).join('');
        openModal('Tambah Produk', `
            <form id="formProduct">
                <div class="form-group">
                    <label>Kategori</label>
                    <select name="category_key" required>${catOpts}</select>
                </div>
                <div class="form-group">
                    <label>Nama Produk</label>
                    <input type="text" name="name" placeholder="Nama produk" required>
                </div>
                <div class="form-group">
                    <label>Deskripsi</label>
                    <textarea name="description" placeholder="Deskripsi singkat"></textarea>
                </div>
                <div class="form-group">
                    <label>Gambar</label>
                    <div class="upload-area" id="uploadArea">
                        <i class="fas fa-cloud-upload-alt"></i>
                        <p>Klik untuk upload gambar</p>
                        <input type="file" id="fileInput" accept="image/*" style="display:none">
                    </div>
                    <img class="upload-preview" id="uploadPreview">
                    <input type="hidden" name="image" id="imageInput">
                </div>
                <div class="form-group">
                    <label>Badge</label>
                    <select name="badge">
                        <option value="">Tidak ada</option>
                        <option value="Best Seller">Best Seller</option>
                        <option value="New">New</option>
                        <option value="Hot">Hot</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Link Shopee</label>
                    <input type="url" name="shopee_link" placeholder="https://shopee.co.id/..." value="https://shopee.co.id/fortunafoodstore">
                </div>
                <button type="submit" class="btn-submit"><i class="fas fa-plus"></i> Tambah Produk</button>
            </form>
        `);
        setupUpload();
        setupFormSubmit('formProduct', 'POST', '/api/admin/products', loadProducts);
    });

    // Edit Product
    window.editProduct = function (id) {
        const p = allProducts.find(x => x.id === id);
        if (!p) return;

        const catOpts = allCategories.map(c =>
            `<option value="${c.key}" ${c.key === p.category_key ? 'selected' : ''}>${c.emoji} ${c.name}</option>`
        ).join('');

        const badgeOpts = ['', 'Best Seller', 'New', 'Hot'].map(b =>
            `<option value="${b}" ${b === p.badge ? 'selected' : ''}>${b || 'Tidak ada'}</option>`
        ).join('');

        openModal('Edit Produk', `
            <form id="formProduct">
                <div class="form-group">
                    <label>Kategori</label>
                    <select name="category_key" required>${catOpts}</select>
                </div>
                <div class="form-group">
                    <label>Nama Produk</label>
                    <input type="text" name="name" value="${escAttr(p.name)}" required>
                </div>
                <div class="form-group">
                    <label>Deskripsi</label>
                    <textarea name="description">${escHtml(p.description || '')}</textarea>
                </div>
                <div class="form-group">
                    <label>Gambar</label>
                    <div class="upload-area" id="uploadArea">
                        <i class="fas fa-cloud-upload-alt"></i>
                        <p>Klik untuk ganti gambar</p>
                        <input type="file" id="fileInput" accept="image/*" style="display:none">
                    </div>
                    <img class="upload-preview" id="uploadPreview" src="${p.image && !p.image.startsWith('http') ? '/' + p.image : p.image}" style="${p.image ? 'display:block' : ''}">
                    <input type="hidden" name="image" id="imageInput" value="${escAttr(p.image || '')}">
                </div>
                <div class="form-group">
                    <label>Badge</label>
                    <select name="badge">${badgeOpts}</select>
                </div>
                <div class="form-group">
                    <label>Link Shopee</label>
                    <input type="url" name="shopee_link" value="${escAttr(p.shopee_link || '')}">
                </div>
                <button type="submit" class="btn-submit"><i class="fas fa-save"></i> Simpan Perubahan</button>
            </form>
        `);
        setupUpload();
        setupFormSubmit('formProduct', 'PUT', `/api/admin/products/${id}`, loadProducts);
    };

    // Delete Product
    window.deleteProduct = async function (id) {
        if (!confirm('Yakin ingin menghapus produk ini?')) return;
        try {
            await fetch(`${API}/api/admin/products/${id}`, { method: 'DELETE' });
            loadProducts();
        } catch (e) {
            alert('Gagal menghapus produk!');
        }
    };

    // ========== CATEGORIES ==========
    async function loadCategories() {
        try {
            const [catRes, prodRes] = await Promise.all([
                fetch(`${API}/api/categories`),
                fetch(`${API}/api/admin/products`)
            ]);
            allCategories = await catRes.json();
            allProducts = await prodRes.json();

            const tbody = document.getElementById('categoriesBody');
            tbody.innerHTML = allCategories.map(c => {
                const count = allProducts.filter(p => p.category_key === c.key).length;
                return `
                    <tr>
                        <td style="font-size:1.5rem">${c.emoji || '📁'}</td>
                        <td><strong>${escHtml(c.name)}</strong></td>
                        <td><code style="background:var(--admin-surface2);padding:2px 8px;border-radius:4px;font-size:0.8rem">${escHtml(c.key)}</code></td>
                        <td style="color:var(--admin-text2)">${escHtml(c.description || '—')}</td>
                        <td><strong>${count}</strong> produk</td>
                        <td>
                            <div class="action-btns">
                                <button class="btn-edit" onclick="editCategory(${c.id})" title="Edit"><i class="fas fa-pen"></i></button>
                                <button class="btn-delete" onclick="deleteCategory(${c.id})" title="Hapus"><i class="fas fa-trash"></i></button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        } catch (e) {
            console.error('Failed to load categories:', e);
        }
    }

    document.getElementById('btnAddCategory').addEventListener('click', () => {
        openModal('Tambah Kategori', `
            <form id="formCategory">
                <div class="form-group">
                    <label>Key (unik, huruf kecil)</label>
                    <input type="text" name="key" placeholder="contoh: snacks" pattern="[a-z_]+" required>
                </div>
                <div class="form-group">
                    <label>Nama Kategori</label>
                    <input type="text" name="name" placeholder="Contoh: Snacks & Camilan" required>
                </div>
                <div class="form-group">
                    <label>Emoji</label>
                    <input type="text" name="emoji" placeholder="🍿" maxlength="4">
                </div>
                <div class="form-group">
                    <label>Deskripsi</label>
                    <input type="text" name="description" placeholder="Deskripsi singkat">
                </div>
                <button type="submit" class="btn-submit"><i class="fas fa-plus"></i> Tambah Kategori</button>
            </form>
        `);
        setupFormSubmit('formCategory', 'POST', '/api/admin/categories', loadCategories);
    });

    window.editCategory = function (id) {
        const c = allCategories.find(x => x.id === id);
        if (!c) return;

        openModal('Edit Kategori', `
            <form id="formCategory">
                <div class="form-group">
                    <label>Key</label>
                    <input type="text" value="${escAttr(c.key)}" disabled style="opacity:0.5">
                </div>
                <div class="form-group">
                    <label>Nama Kategori</label>
                    <input type="text" name="name" value="${escAttr(c.name)}" required>
                </div>
                <div class="form-group">
                    <label>Emoji</label>
                    <input type="text" name="emoji" value="${escAttr(c.emoji || '')}" maxlength="4">
                </div>
                <div class="form-group">
                    <label>Deskripsi</label>
                    <input type="text" name="description" value="${escAttr(c.description || '')}">
                </div>
                <button type="submit" class="btn-submit"><i class="fas fa-save"></i> Simpan Perubahan</button>
            </form>
        `);
        setupFormSubmit('formCategory', 'PUT', `/api/admin/categories/${id}`, loadCategories);
    };

    window.deleteCategory = async function (id) {
        const c = allCategories.find(x => x.id === id);
        const count = allProducts.filter(p => p.category_key === c?.key).length;
        if (!confirm(`Yakin hapus kategori "${c?.name}"? ${count} produk di dalamnya juga akan dihapus!`)) return;
        try {
            await fetch(`${API}/api/admin/categories/${id}`, { method: 'DELETE' });
            loadCategories();
        } catch (e) {
            alert('Gagal menghapus kategori!');
        }
    };

    // ========== UPLOAD HELPER ==========
    function setupUpload() {
        const area = document.getElementById('uploadArea');
        const input = document.getElementById('fileInput');
        const preview = document.getElementById('uploadPreview');
        const hiddenInput = document.getElementById('imageInput');

        if (!area) return;

        area.addEventListener('click', () => input.click());

        input.addEventListener('change', async () => {
            const file = input.files[0];
            if (!file) return;

            // Show preview
            const reader = new FileReader();
            reader.onload = (e) => {
                preview.src = e.target.result;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);

            // Upload
            const formData = new FormData();
            formData.append('image', file);

            try {
                const res = await fetch(`${API}/api/admin/upload`, {
                    method: 'POST',
                    body: formData
                });
                const data = await res.json();
                if (data.success) {
                    hiddenInput.value = data.path;
                    area.innerHTML = '<i class="fas fa-check-circle" style="color:var(--admin-success)"></i><p>Gambar berhasil diupload!</p>';
                }
            } catch (e) {
                alert('Gagal upload gambar!');
            }
        });
    }

    // ========== FORM HELPER ==========
    function setupFormSubmit(formId, method, url, callback) {
        setTimeout(() => {
            const form = document.getElementById(formId);
            if (!form) return;

            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(form);
                const body = {};
                formData.forEach((v, k) => { body[k] = v; });

                try {
                    const res = await fetch(`${API}${url}`, {
                        method,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(body)
                    });
                    const data = await res.json();

                    if (data.success) {
                        closeModal();
                        if (callback) callback();
                    } else {
                        alert(data.error || 'Terjadi kesalahan!');
                    }
                } catch (err) {
                    alert('Tidak bisa terhubung ke server!');
                }
            });
        }, 100);
    }

    // ========== UTILITIES ==========
    function escHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function escAttr(str) {
        return String(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // ========== INIT ==========
    checkAuth();
});
