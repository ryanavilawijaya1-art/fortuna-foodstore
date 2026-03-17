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

    // ========== CATEGORY PRODUCT SYSTEM (API-powered) ==========

    const categoryView = document.getElementById('categoryView');
    const productListView = document.getElementById('productListView');
    const productListTitle = document.getElementById('productListTitle');
    const productListGrid = document.getElementById('productListGrid');
    const btnBack = document.getElementById('btnBackToCategory');
    const catCards = document.querySelectorAll('.cat-card');

    async function openCategory(catKey) {
        try {
            const res = await fetch(`/api/categories/${catKey}/products`);
            if (!res.ok) throw new Error('Failed to fetch');
            const { category, products } = await res.json();

            // Set title
            productListTitle.textContent = category.name;

            // Build product cards HTML
            productListGrid.innerHTML = products.map((p, i) => {
                const badgeHtml = p.badge
                    ? `<span class="product-badge ${p.badge === 'New' ? 'new' : p.badge === 'Hot' ? 'hot' : ''}">${p.badge}</span>`
                    : '';
                const imgSrc = p.image || '';
                return `
                    <div class="product-card" style="opacity:0;transform:translateY(20px);transition:opacity 0.4s ease ${i * 70}ms,transform 0.4s ease ${i * 70}ms">
                        <div class="product-image" style="background:#f8f8f8;padding:0;overflow:hidden">
                            <img src="${imgSrc}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(135deg,#f5f5f5,#e0e0e0)'">
                            ${badgeHtml}
                        </div>
                        <div class="product-info">
                            <span class="product-category">${category.name}</span>
                            <h3 class="product-name">${p.name}</h3>
                            <p class="product-desc">${p.description || ''}</p>
                            <a href="${p.shopee_link || 'https://shopee.co.id/fortunafoodstore'}" target="_blank" class="btn btn-shopee btn-sm" style="width:100%;justify-content:center;margin-top:12px">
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
        } catch (err) {
            console.error('Failed to load products:', err);
            productListGrid.innerHTML = '<p style="text-align:center;padding:40px;color:#999">Gagal memuat produk. Pastikan server berjalan.</p>';
            categoryView.style.display = 'none';
            productListView.style.display = 'block';
        }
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
