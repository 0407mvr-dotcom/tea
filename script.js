// =============================================
// ЗАГРУЗКА СТРАНИЦЫ
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('loaded');
    initParticles();
    initScrollEffects();
    initCart();
    initNewsletter();
    initScrollTop();
    initMobileMenu();
    initTilt3D();
});

// =============================================
// 1. СИСТЕМА ЧАСТИЦ
// =============================================
function initParticles() {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    resize();

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.speedY = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.3 + 0.05;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > width) this.speedX *= -1;
            if (this.y < 0 || this.y > height) this.speedY *= -1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(199, 161, 122, ${this.opacity})`;
            ctx.fill();
        }
    }

    function createParticles(count) {
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }
    createParticles(80);

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(199, 161, 122, ${0.04 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', () => {
        resize();
        particles = [];
        createParticles(80);
    });
}

// =============================================
// 2. 3D TILT ЭФФЕКТ
// =============================================
function initTilt3D() {
    const cards = document.querySelectorAll('.product-card-3d');
    
    cards.forEach(card => {
        const wrapper = card.querySelector('.product-3d-wrapper');
        if (!wrapper) return;
        
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            
            const rotateY = (x - 0.5) * 16;
            const rotateX = (y - 0.5) * -16;
            
            wrapper.style.transform = `
                rotateX(${rotateX}deg) 
                rotateY(${rotateY}deg) 
                translateZ(15px)
            `;
            
            const image = card.querySelector('.product-image-3d');
            if (image) {
                const shineX = x * 100;
                const shineY = y * 100;
                const shine = image.querySelector('.product-shine');
                if (shine) {
                    shine.style.background = `
                        radial-gradient(
                            circle at ${shineX}% ${shineY}%, 
                            rgba(255,255,255,0.07) 0%, 
                            transparent 60%
                        )
                    `;
                }
            }
        });
        
        card.addEventListener('mouseleave', () => {
            wrapper.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
            
            const image = card.querySelector('.product-image-3d');
            if (image) {
                const shine = image.querySelector('.product-shine');
                if (shine) {
                    shine.style.background = '';
                }
            }
        });
    });
}

// =============================================
// 3. ЭФФЕКТЫ ПРИ СКРОЛЛЕ
// =============================================
function initScrollEffects() {
    const progressBar = document.querySelector('.progress-bar');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        progressBar.style.width = progress + '%';
    });

    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach((section, index) => {
            const sectionTop = section.offsetTop - 150;
            if (window.scrollY >= sectionTop) {
                current = index;
            }
        });
        navLinks.forEach((link, index) => {
            link.classList.toggle('active', index === current);
        });
    });

    const animateElements = document.querySelectorAll(
        '.benefit-item, .product-card-3d, .step, .review-card'
    );

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(el);
    });
}

// =============================================
// 4. КОРЗИНА (ПОЛНОСТЬЮ РАБОЧАЯ)
// =============================================
function initCart() {
    let cartItems = [];
    let cartCount = 0;
    const cartDisplay = document.querySelector('.cart-count');
    const addButtons = document.querySelectorAll('.btn-add, .btn-add-3d');

    // Создаём модальное окно корзины
    const modal = document.createElement('div');
    modal.className = 'cart-modal';
    modal.id = 'cartModal';
    modal.innerHTML = `
        <div class="cart-modal-content">
            <button class="cart-modal-close" id="cartClose">✕</button>
            <h2>🛒 Ваша корзина</h2>
            <p>Товары, которые вы выбрали</p>
            <div class="cart-items" id="cartItems">
                <div class="cart-empty">
                    <span class="cart-empty-icon">🫖</span>
                    Корзина пуста<br>
                    <span style="font-size:14px;color:#6b5d53;">Добавьте товары, чтобы сделать заказ</span>
                </div>
            </div>
            <div class="cart-total">
                <span>Итого:</span>
                <span id="cartTotal">0$</span>
            </div>
            <div class="cart-actions">
                <button class="btn-secondary" id="cartClear">Очистить</button>
                <button class="btn-primary" id="cartCheckout">Оформить заказ</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // Открыть корзину по клику на кнопку
    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openCart();
        });
    }

    // Закрыть корзину
    const closeBtn = document.getElementById('cartClose');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeCart);
    }

    // Закрыть по клику вне модалки
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeCart();
        }
    });

    // Закрыть по ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
            closeCart();
        }
    });

    function openCart() {
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        renderCart();
    }

    function closeCart() {
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    function renderCart() {
        const container = document.getElementById('cartItems');
        const totalEl = document.getElementById('cartTotal');
        
        if (cartItems.length === 0) {
            container.innerHTML = `
                <div class="cart-empty">
                    <span class="cart-empty-icon">🫖</span>
                    Корзина пуста<br>
                    <span style="font-size:14px;color:#6b5d53;">Добавьте товары, чтобы сделать заказ</span>
                </div>
            `;
            totalEl.textContent = '0$';
            return;
        }

        let html = '';
        let total = 0;
        cartItems.forEach((item, index) => {
            const price = parseFloat(item.price.replace('$', ''));
            total += price;
            html += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <span class="cart-item-name">${item.name}</span>
                        <span class="cart-item-price">${item.price}</span>
                    </div>
                    <button class="cart-item-remove" data-index="${index}">✕</button>
                </div>
            `;
        });

        container.innerHTML = html;
        totalEl.textContent = total + '$';

        // Добавляем обработчики на кнопки удаления
        container.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                cartItems.splice(index, 1);
                cartCount = cartItems.length;
                updateCartCount();
                renderCart();
                if (cartItems.length === 0) {
                    closeCart();
                }
            });
        });
    }

    function updateCartCount() {
        if (cartDisplay) {
            cartDisplay.textContent = cartCount;
            cartDisplay.classList.remove('pop');
            setTimeout(() => cartDisplay.classList.add('pop'), 10);
        }
    }

    // Добавление товаров
    addButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Находим имя и цену товара
            const card = btn.closest('.product-info-3d, .tea-info, .product-info');
            let name, price;
            
            if (card) {
                const nameEl = card.querySelector('h3');
                const priceEl = card.querySelector('.price');
                if (nameEl) name = nameEl.textContent.trim();
                if (priceEl) price = priceEl.textContent.trim();
            }

            // Если не нашли, берём из карточки
            if (!name || !price) {
                const wrapper = btn.closest('.product-3d-wrapper, .tea-card, .product-card');
                if (wrapper) {
                    const nameEl = wrapper.querySelector('h3');
                    const priceEl = wrapper.querySelector('.price');
                    if (nameEl) name = nameEl.textContent.trim();
                    if (priceEl) price = priceEl.textContent.trim();
                }
            }

            if (name && price) {
                cartItems.push({ name, price });
                cartCount = cartItems.length;
                updateCartCount();
                showNotification('✦ ' + name + ' добавлен в корзину!');
                createClickParticles(e);
            } else {
                showNotification('⚠️ Не удалось добавить товар');
            }
        });
    });

    // Очистить корзину
    const clearBtn = document.getElementById('cartClear');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (cartItems.length > 0) {
                cartItems = [];
                cartCount = 0;
                updateCartCount();
                renderCart();
                closeCart();
                showNotification('🗑️ Корзина очищена');
            }
        });
    }

    // Оформить заказ
    const checkoutBtn = document.getElementById('cartCheckout');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cartItems.length > 0) {
                const total = cartItems.reduce((sum, item) => sum + parseFloat(item.price.replace('$', '')), 0);
                showNotification('✅ Заказ оформлен на сумму ' + total + '$! Спасибо! 🍃');
                cartItems = [];
                cartCount = 0;
                updateCartCount();
                renderCart();
                closeCart();
            } else {
                showNotification('⚠️ Корзина пуста');
            }
        });
    }

    // Открыть корзину из уведомления (клик по корзине в шапке)
    window.openCart = openCart;
}

// =============================================
// 5. ЧАСТИЦЫ ПРИ КЛИКЕ
// =============================================
function createClickParticles(e) {
    const x = e.clientX || window.innerWidth / 2;
    const y = e.clientY || window.innerHeight / 2;

    for (let i = 0; i < 10; i++) {
        const particle = document.createElement('div');
        const size = Math.random() * 6 + 3;
        const angle = (Math.PI * 2 * i) / 10;
        const distance = 50 + Math.random() * 40;

        particle.style.cssText = `
            position: fixed;
            width: ${size}px;
            height: ${size}px;
            background: radial-gradient(circle, #c7a17a, #a88462);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            left: ${x}px;
            top: ${y}px;
            transform: translate(-50%, -50%);
            transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
        `;

        document.body.appendChild(particle);

        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;

        requestAnimationFrame(() => {
            particle.style.transform = `translate(${dx - size/2}px, ${dy - size/2}px) scale(0)`;
            particle.style.opacity = '0';
        });

        setTimeout(() => particle.remove(), 900);
    }
}

// =============================================
// 6. УВЕДОМЛЕНИЕ
// =============================================
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, rgba(199, 161, 122, 0.95), rgba(168, 132, 98, 0.95));
        color: #0a0807;
        padding: 16px 32px;
        border-radius: 60px;
        font-weight: 700;
        font-size: 15px;
        z-index: 2000;
        box-shadow: 0 20px 60px rgba(0,0,0,0.6);
        backdrop-filter: blur(20px);
        animation: notifSlide 0.5s ease;
        font-family: 'Inter', sans-serif;
        border: 1px solid rgba(255,255,255,0.1);
        max-width: 90%;
        text-align: center;
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(-50%) translateY(-20px)';
        notification.style.transition = 'all 0.5s ease';
        setTimeout(() => notification.remove(), 500);
    }, 2500);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes notifSlide {
        from { opacity: 0; transform: translateX(-50%) translateY(30px) scale(0.8); }
        to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
    }
`;
document.head.appendChild(style);

// =============================================
// 7. ПОДПИСКА
// =============================================
function initNewsletter() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        if (input.value && input.value.includes('@')) {
            showNotification('✦ Спасибо! Скидка 15% отправлена на почту!');
            input.value = '';
            input.blur();
        } else {
            showNotification('⚠️ Пожалуйста, введите корректный email');
            input.style.borderColor = '#ff6b6b';
            setTimeout(() => {
                input.style.borderColor = 'rgba(199, 161, 122, 0.15)';
            }, 1500);
        }
    });
}

// =============================================
// 8. КНОПКА НАВЕРХ
// =============================================
function initScrollTop() {
    const btn = document.getElementById('scrollTop');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// =============================================
// 9. МОБИЛЬНОЕ МЕНЮ
// =============================================
function initMobileMenu() {
    const btn = document.querySelector('.mobile-menu');
    if (!btn) return;

    btn.addEventListener('click', () => {
        const nav = document.querySelector('.nav');
        if (nav) {
            const isOpen = nav.style.display === 'flex';
            nav.style.display = isOpen ? 'none' : 'flex';
            nav.style.flexDirection = 'column';
            nav.style.position = 'absolute';
            nav.style.top = '70px';
            nav.style.left = '0';
            nav.style.width = '100%';
            nav.style.background = 'rgba(10, 8, 7, 0.98)';
            nav.style.padding = '30px';
            nav.style.backdropFilter = 'blur(30px)';
            nav.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
            nav.style.gap = '16px';
            nav.style.alignItems = 'center';
            nav.style.zIndex = '999';
        }
    });
}

console.log('✦ CHÁ Tea House v3.0 — Полностью рабочий сайт');
console.log('✦ Кликни на 🛒 чтобы открыть корзину!');