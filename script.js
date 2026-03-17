/* ==========================================
   FORTUNA FOODSTORE — JavaScript
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ========== NAVBAR ==========
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const allNavLinks = document.querySelectorAll('.nav-link');

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    document.body.appendChild(overlay);

    // Scroll: add scrolled class
    const handleScroll = () => {
        if (window.scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Back to top visibility
        const backBtn = document.getElementById('backToTop');
        if (window.scrollY > 500) {
            backBtn.classList.add('visible');
        } else {
            backBtn.classList.remove('visible');
        }

        // Active nav link
        updateActiveNav();
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // run once on load

    // Toggle mobile nav
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
        overlay.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    overlay.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    });

    // Close mobile nav when clicking a link
    allNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navLinks.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Active nav link based on scroll position
    function updateActiveNav() {
        const sections = document.querySelectorAll('section');
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        allNavLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    // ========== BACK TO TOP ==========
    document.getElementById('backToTop').addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ========== SCROLL ANIMATIONS ==========
    const animateElements = document.querySelectorAll('[data-animate]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const delay = el.getAttribute('data-delay') || 0;
                setTimeout(() => {
                    el.classList.add('animate-in');
                }, parseInt(delay));
                observer.unobserve(el);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    animateElements.forEach(el => observer.observe(el));

    // ========== COUNTER ANIMATION ==========
    const counters = document.querySelectorAll('.stat-number');
    let countersAnimated = false;

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersAnimated) {
                countersAnimated = true;
                counters.forEach(counter => {
                    const target = parseFloat(counter.getAttribute('data-count'));
                    const isDecimal = target % 1 !== 0;
                    const duration = 2000;
                    const start = performance.now();

                    function updateCounter(currentTime) {
                        const elapsed = currentTime - start;
                        const progress = Math.min(elapsed / duration, 1);
                        // Ease out effect
                        const eased = 1 - Math.pow(1 - progress, 3);
                        const current = target * eased;

                        if (isDecimal) {
                            counter.textContent = current.toFixed(1);
                        } else {
                            counter.textContent = Math.floor(current).toLocaleString();
                        }

                        if (progress < 1) {
                            requestAnimationFrame(updateCounter);
                        }
                    }

                    requestAnimationFrame(updateCounter);
                });
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) counterObserver.observe(statsSection);

    // ========== CATEGORY PRODUCT SYSTEM ==========

    // Railway backend URL
    const API_BASE = 'https://fortuna-foodstore-production.up.railway.app';

    // Product data per category (fallback jika API tidak tersedia)
    // img: local file or free Unsplash photo URL
    const IMG = {
        healthy: 'images/prod_healthy.png',
        japanese: 'images/prod_japanese.png',
        kue: 'images/prod_kue.png',
        condiments: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80',
        filling: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80',
        flour: 'images/prod_flour.png',
        frozen: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80',
        packaging: 'https://images.unsplash.com/photo-1612099456671-bddee3e3db7f?w=400&q=80',
        nut: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&q=80',
        sweetener: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80',
    };

    const categoryData = {
        healthy: {
            name: 'Healthy Food Ingredients',
            products: [
                { name: 'Oat Flakes Premium', img: IMG.healthy, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Oat pilihan kaya serat untuk sarapan sehat setiap hari.' },
                { name: 'Chia Seeds Organik', img: IMG.healthy, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Biji chia organik kaya omega-3, protein & serat alami.' },
                { name: 'Psyllium Husk', img: IMG.healthy, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Serat alami untuk pencernaan sehat dan diet rendah karbohidrat.' },
                { name: 'Flaxseed / Biji Rami', img: IMG.healthy, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Sumber omega-3 nabati dan antioksidan alami.' },
                { name: 'Quinoa Putih', img: IMG.healthy, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Superfood tinggi protein, bebas gluten, cocok untuk diet sehat.' },
                { name: 'Madu Murni Raw', img: IMG.healthy, badge: 'Hot', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Madu asli tanpa pengolahan, kaya enzim dan antioksidan.' },
            ]
        },
        japanese: {
            name: 'Japanese Food Ingredients',
            products: [
                { name: 'Miso Paste', img: IMG.japanese, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Pasta miso Jepang asli untuk sup, marinade, dan saus.' },
                { name: 'Nori / Rumput Laut', img: IMG.japanese, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Nori premium untuk sushi, onigiri, dan snack sehat.' },
                { name: 'Dashi Stock / Kaldu', img: IMG.japanese, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kaldu dashi instan untuk berbagai masakan Jepang.' },
                { name: 'Katakuriko / Tepung Kentang', img: IMG.japanese, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Tepung katakuriko untuk karaage, mochi, dan thickener kuah.' },
                { name: 'Togarashi / Cabai Jepang', img: IMG.japanese, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Bumbu cabai khas Jepang untuk ramen, teriyaki, dan takoyaki.' },
                { name: 'Matcha Powder Grade A', img: IMG.japanese, badge: 'Hot', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Matcha premium grade A untuk minuman, kue, dan dessert.' },
            ]
        },
        kue: {
            name: 'Bahan Tambahan Kue',
            products: [
                { name: 'SP Emulsifier', img: IMG.kue, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Emulsifier SP untuk mengembangkan dan melembutkan cake/bolu.' },
                { name: 'Baking Powder', img: IMG.kue, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Baking powder double acting untuk pengembang kue sempurna.' },
                { name: 'Ovalet / Cake Emulsifier', img: IMG.kue, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Ovalet untuk bolu, cake, dan sponge cake agar lembut.' },
                { name: 'Perisa Vanilla Premium', img: IMG.kue, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Ekstrak vanilla asli untuk cita rasa kue yang harum dan lezat.' },
                { name: 'Pewarna Makanan Set', img: IMG.kue, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Set pewarna makanan food grade untuk dekorasi kue.' },
                { name: 'Cream of Tartar', img: IMG.kue, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Penstabil putih telur untuk meringue, macaron, dan butter cream.' },
            ]
        },
        condiments: {
            name: 'Condiments',
            products: [
                { name: 'Kecap Asin Import', img: IMG.condiments, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kecap asin premium untuk tumisan, marinade, dan sushi.' },
                { name: 'Oyster Sauce Premium', img: IMG.condiments, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Saus tiram kental untuk tumisan, cah sayur, dan nasi goreng.' },
                { name: 'Fish Sauce / Kecap Ikan', img: IMG.condiments, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kecap ikan Thailand untuk bumbu masakan dan saus.' },
                { name: 'Sriracha Sauce', img: IMG.condiments, badge: 'Hot', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Saus cabai Sriracha original untuk cocolan dan bumbu.' },
                { name: 'Sesame Oil / Minyak Wijen', img: IMG.condiments, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Minyak wijen premium untuk aroma masakan Asia yang khas.' },
                { name: 'Hoisin Sauce', img: IMG.condiments, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Saus hoisin manis untuk bebek peking, pecel mie, dan tumisan.' },
            ]
        },
        filling: {
            name: 'Filling',
            products: [
                { name: 'Selai Strawberry', img: IMG.filling, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Selai stroberi manis untuk isian roti, kue, dan pastri.' },
                { name: 'Nutella / Cokelat Hazelnut', img: IMG.filling, badge: 'Hot', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Pasta cokelat hazelnut untuk isian roti, crepe, dan wafer.' },
                { name: 'Pasta Pandan', img: IMG.filling, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Pasta pandan kaya aroma untuk isian kue, klepon, dan wajik.' },
                { name: 'Custard Powder', img: IMG.filling, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Bubuk custard instan untuk isian sus dan donat yang creamy.' },
                { name: 'Red Bean Paste', img: IMG.filling, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Pasta kacang merah manis untuk isian mochi, roti, dan daifuku.' },
                { name: 'Cream Cheese Block', img: IMG.filling, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Krim keju premium untuk isian kue, cheesecake, dan frosting.' },
            ]
        },
        flour: {
            name: 'Flour',
            products: [
                { name: 'Sriboga Hime Tepung Terigu Original Premium 1kg', img: 'images/flour_hime.png', badge: 'Best Seller', link: 'https://shopee.co.id/Sriboga-Hime-Tepung-Terigu-Original-Premium-1kg-i.1122099849.25801723714', desc: 'Tepung terigu premium serbaguna untuk roti, mie, pastri, dan aneka kue.' },
                { name: 'Sriboga Double Zero Tepung Terigu Premium 1kg', img: 'images/flour_doublezero.png', badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Tepung terigu double zero berkualitas tinggi, ideal untuk pizza dan pasta.' },
                { name: 'Sriboga Ninja Tepung Terigu Original Premium 1kg', img: 'images/flour_ninja.png', badge: '', link: 'https://shopee.co.id/Sriboga-Ninja-Tepung-Terigu-Original-Premium-1kg-i.1122099849.20986487589', desc: 'Tepung terigu original premium untuk berbagai kebutuhan masakan sehari-hari.' },
                { name: 'Sriboga Easymix Japanese Tempura 1kg', img: 'images/flour_tempura.png', badge: 'New', link: 'https://shopee.co.id/Sriboga-Easymix-Japanese-Tempura-Tepung-Siap-Pakai-1kg-i.1122099849.25151916349', desc: 'Tepung siap pakai untuk tempura gaya Jepang yang crispy dan renyah.' },
                { name: 'Sriboga Easymix Crispy ala Kentucky 1kg', img: 'images/flour_kentucky.png', badge: 'Hot', link: 'https://shopee.co.id/Sriboga-Easymix-Crispy-Ala-Kentucky-Tepung-Siap-Pakai-1kg-i.1122099849.20995485483', desc: 'Tepung bumbu siap pakai untuk ayam goreng crispy ala Kentucky.' },
                { name: 'Sriboga Easymix Fish \'n Chip Batter 1kg', img: 'images/flour_fishnchip.png', badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Tepung siap pakai untuk fish & chip yang renyah dan lezat.' },
                { name: 'Sriboga Yokozuna Tepung Terigu Original Premium 1kg', img: 'images/flour_yokozuna.png', badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Tepung terigu Yokozuna premium untuk berbagai olahan kue dan masakan.' },
            ]
        },
        frozen: {
            name: 'Frozen Food',
            products: [
                { name: 'Pastry Sheet / Puff Pastry', img: IMG.frozen, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Adonan puff pastry siap pakai untuk croissant dan pastel.' },
                { name: 'Pie Crust Frozen', img: IMG.frozen, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kulit pie siap pakai untuk tart buah dan custard tart.' },
                { name: 'Kluwan / Gyoza Skin', img: IMG.frozen, badge: 'Hot', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kulit gyoza tipis untuk pangsit goreng, kukus, dan soup.' },
                { name: 'Spring Roll Pastry', img: IMG.frozen, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kulit lumpia tipis renyah untuk lumpia goreng dan segar.' },
                { name: 'Wontons / Kulit Pangsit', img: IMG.frozen, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kulit wonton untuk sup, goreng, dan yam wonton.' },
                { name: 'Cream Puff / Choux Shell', img: IMG.frozen, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Cangkang sus beku siap isi untuk cream puff dan eclairs.' },
            ]
        },
        packaging: {
            name: 'Packaging Kemasan',
            products: [
                { name: 'Dus Kotak Kue', img: IMG.packaging, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kotak kemasan kue berbagai ukuran, cantik dan food grade.' },
                { name: 'Plastik Mika Roll Cake', img: IMG.packaging, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Plastik mika bening untuk kemasan roll cake dan dessert.' },
                { name: 'Paper Bag Kraft', img: IMG.packaging, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kantong kertas kraft cokelat untuk bakery dan oleh-oleh.' },
                { name: 'Baking Cup / Cupcake Liner', img: IMG.packaging, badge: 'Hot', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Cup kertas untuk cupcake, muffin, dan kue bolu mini.' },
                { name: 'Seal Bag / Standing Pouch', img: IMG.packaging, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kantong plastik berdiri dengan zipper untuk snack dan kue.' },
                { name: 'Loyang Alumunium Foil', img: IMG.packaging, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Loyang foil sekali pakai untuk brownies, puding, dan lasagna.' },
            ]
        },
        nut: {
            name: 'Nut Seed Grain',
            products: [
                { name: 'Almond Roasted', img: IMG.nut, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kacang almond panggang premium, kaya protein dan lemak sehat.' },
                { name: 'Walnut / Kenari Import', img: IMG.nut, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Walnut berkualitas untuk kue, granola, dan salad premium.' },
                { name: 'Sunflower Seeds', img: IMG.nut, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Biji bunga matahari panggang untuk topping roti dan salad.' },
                { name: 'Wijen Putih / Sesame', img: IMG.nut, badge: 'Hot', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Biji wijen putih untuk roti burger, onde-onde, dan onigiri.' },
                { name: 'Cashew / Mete Premium', img: IMG.nut, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Kacang mete pilihan, renyah dan bergizi untuk snack sehat.' },
                { name: 'Pumpkin Seeds', img: IMG.nut, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Biji labu hijau untuk smoothie bowl, granola, dan salad.' },
            ]
        },
        sweetener: {
            name: 'Sweetener',
            products: [
                { name: 'Gula Pasir Premium', img: IMG.sweetener, badge: 'Best Seller', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Gula pasir putih halus premium untuk berbagai kebutuhan kue.' },
                { name: 'Brown Sugar / Gula Merah', img: IMG.sweetener, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Gula cokelat lembab kaya molases untuk cookies dan kopi.' },
                { name: 'Erythritol / Gula Diet', img: IMG.sweetener, badge: 'Hot', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Pemanis erythritol bebas kalori untuk kue diet dan keto.' },
                { name: 'Stevia Powder', img: IMG.sweetener, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Pemanis alami dari daun stevia, 200x lebih manis dari gula.' },
                { name: 'Palm Sugar / Gula Aren', img: IMG.sweetener, badge: '', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Gula aren asli untuk kolak, wedang, cendol, dan es buah.' },
                { name: 'Powdered Sugar / Gula Halus', img: IMG.sweetener, badge: 'New', link: 'https://shopee.co.id/fortunafoodstore', desc: 'Gula tepung ultra-halus untuk frosting, donat, dan buttercream.' },
            ]
        }
    };

    const categoryView = document.getElementById('categoryView');
    const productListView = document.getElementById('productListView');
    const productListTitle = document.getElementById('productListTitle');
    const productListGrid = document.getElementById('productListGrid');
    const btnBack = document.getElementById('btnBackToCategory');
    const catCards = document.querySelectorAll('.cat-card');

    function openCategory(catKey) {
        const data = categoryData[catKey];
        if (!data) return;

        // Coba API Railway terlebih dahulu
        fetch(`${API_BASE}/api/categories/${catKey}/products`)
            .then(res => res.ok ? res.json() : Promise.reject('API error'))
            .then(({ category, products }) => {
                // Gunakan data dari API (Railway backend)
                renderProducts(category.name, products.map(p => ({
                    name: p.name,
                    img: p.image ? `${API_BASE}/${p.image}` : data.products[0]?.img,
                    badge: p.badge,
                    link: p.shopee_link || 'https://shopee.co.id/fortunafoodstore',
                    desc: p.description || ''
                })), category.name);
            })
            .catch(() => {
                // Fallback ke data hardcoded jika Railway tidak bisa diakses
                renderProducts(data.name, data.products, data.name);
            });
    }


    function renderProducts(title, products) {
        // Set title
        productListTitle.textContent = title;

        // Build product cards HTML
        productListGrid.innerHTML = products.map((p, i) => {
            const badgeHtml = p.badge
                ? `<span class="product-badge ${p.badge === 'New' ? 'new' : p.badge === 'Hot' ? 'hot' : ''}">${p.badge}</span>`
                : '';
            return `
                <div class="product-card" style="opacity:0;transform:translateY(20px);transition:opacity 0.4s ease ${i * 70}ms,transform 0.4s ease ${i * 70}ms">
                    <div class="product-image" style="background:#f8f8f8;padding:0;overflow:hidden">
                        <img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(135deg,#f5f5f5,#e0e0e0)'">
                        ${badgeHtml}
                    </div>
                    <div class="product-info">
                        <span class="product-category">${title}</span>
                        <h3 class="product-name">${p.name}</h3>
                        <p class="product-desc">${p.desc}</p>
                        <a href="${p.link}" target="_blank" class="btn btn-shopee btn-sm" style="width:100%;justify-content:center;margin-top:12px">
                            <i class="fas fa-shopping-cart"></i> Beli di Shopee
                        </a>
                    </div>
                </div>
            `;
        }).join('');

        // Switch view
        categoryView.style.display = 'none';
        productListView.style.display = 'block';

        // Scroll to products section
        document.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Animate cards in
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                productListGrid.querySelectorAll('.product-card').forEach(card => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                });
            });
        });
    }


    // Category card click
    catCards.forEach(card => {
        card.addEventListener('click', () => {
            openCategory(card.getAttribute('data-cat'));
        });
    });

    // Back button
    if (btnBack) {
        btnBack.addEventListener('click', () => {
            productListView.style.display = 'none';
            categoryView.style.display = 'block';
            document.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    // ========== CONTACT FORM ==========
    const contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('contactName').value.trim();
        const email = document.getElementById('contactEmail').value.trim();
        const message = document.getElementById('contactMessage').value.trim();

        if (!name || !email || !message) return;

        // Show success state
        const wrapper = contactForm.closest('.contact-form-wrapper');
        wrapper.innerHTML = `
            <div class="form-success">
                <i class="fas fa-check-circle"></i>
                <h3>Pesan Terkirim!</h3>
                <p>Terima kasih ${name}, pesan Anda telah kami terima. Kami akan segera menghubungi Anda.</p>
            </div>
        `;
    });

    // ========== SMOOTH SCROLL for all anchor links ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            e.preventDefault();
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ========== FLOATING WA ANIMATION ==========
    const floatingWa = document.getElementById('floatingWa');
    setTimeout(() => {
        if (floatingWa) {
            const tooltip = floatingWa.querySelector('.floating-wa-tooltip');
            if (tooltip) {
                tooltip.style.opacity = '1';
                tooltip.style.transform = 'translateX(0)';
                setTimeout(() => {
                    tooltip.style.opacity = '';
                    tooltip.style.transform = '';
                }, 4000);
            }
        }
    }, 3000);
});
