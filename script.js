/**
 * Landing Page Dentista - JavaScript
 * Otimizado, Profissional e PerformÃ¡tico
 */

'use strict';

// ===========================
// DOM ELEMENTS
// ===========================
const DOM = {
    header: document.querySelector('.header'),
    menuToggle: document.querySelector('.menu-toggle'),
    nav: document.querySelector('.nav'),
    navLinks: document.querySelectorAll('.nav-link'),
    faqItems: document.querySelectorAll('.faq-item'),
    faqQuestions: document.querySelectorAll('.faq-question'),
    whatsappFloat: document.querySelector('.whatsapp-float'),
    whatsappButtons: document.querySelectorAll('[href*="wa.me"], [href*="whatsapp"]'),
    scrollToTop: document.querySelector('.scroll-to-top'),
    urgencyCount: document.querySelector('.urgency-count'),
    carousel: {
        container: document.querySelector('.differentials-carousel'),
        prevBtn: document.querySelector('.carousel-btn-prev'),
        nextBtn: document.querySelector('.carousel-btn-next'),
        items: document.querySelectorAll('.differential-item'),
        indicators: document.querySelectorAll('.carousel-indicators .indicator')
    }
};

// ===========================
// CONFIGURATION
// ===========================
const CONFIG = {
    carousel: {
        autoScrollInterval: 4000,
        scrollBehavior: 'smooth'
    },
    header: {
        scrollThreshold: 100
    },
    scrollToTop: {
        showThreshold: 300
    }
};

// ===========================
// UTILITY FUNCTIONS
// ===========================
const Utils = {
    /**
     * Debounce function para otimizar eventos de scroll/resize
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function para limitar execuÃ§Ãµes
     */
    throttle(func, limit) {
        let inThrottle;
        return function (...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Smooth scroll para elemento
     */
    smoothScrollTo(element, offset = 80) {
        if (!element) return;

        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    },

    /**
     * Gera nÃºmero aleatÃ³rio entre min e max
     */
    random(min, max) {
        return Math.floor(Math.random() * (max - min + 1) + min);
    }
};

// ===========================
// MOBILE MENU
// ===========================
const MobileMenu = {
    init() {
        if (!DOM.menuToggle || !DOM.nav) return;

        DOM.menuToggle.addEventListener('click', this.toggle.bind(this));
        DOM.navLinks.forEach(link => {
            link.addEventListener('click', this.close.bind(this));
        });
        document.addEventListener('click', this.handleOutsideClick.bind(this));
    },

    toggle() {
        DOM.nav.classList.toggle('active');
        DOM.menuToggle.classList.toggle('active');

        // Acessibilidade
        const isExpanded = DOM.nav.classList.contains('active');
        DOM.menuToggle.setAttribute('aria-expanded', isExpanded);
    },

    close() {
        DOM.nav.classList.remove('active');
        DOM.menuToggle.classList.remove('active');
        DOM.menuToggle.setAttribute('aria-expanded', 'false');
    },

    handleOutsideClick(e) {
        if (!DOM.nav.contains(e.target) && !DOM.menuToggle.contains(e.target)) {
            this.close();
        }
    }
};

// ===========================
// SMOOTH SCROLL
// ===========================
const SmoothScroll = {
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', this.handleClick);
        });
    },

    handleClick(e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;

        e.preventDefault();
        const target = document.querySelector(href);

        if (target) {
            Utils.smoothScrollTo(target);

            // Fechar menu mobile se estiver aberto
            MobileMenu.close();
        }
    }
};

// ===========================
// HEADER SCROLL EFFECT
// ===========================
const HeaderScroll = {
    lastScroll: 0,

    init() {
        if (!DOM.header) return;

        window.addEventListener('scroll', Utils.throttle(this.handleScroll.bind(this), 100));
    },

    handleScroll() {
        const currentScroll = window.pageYOffset;

        if (currentScroll > CONFIG.header.scrollThreshold) {
            DOM.header.classList.add('scrolled');
        } else {
            DOM.header.classList.remove('scrolled');
        }

        this.lastScroll = currentScroll;
    }
};

// ===========================
// FAQ ACCORDION
// ===========================
const FAQ = {
    init() {
        DOM.faqQuestions.forEach(question => {
            question.addEventListener('click', this.toggle.bind(this));
        });
    },

    toggle(e) {
        const faqItem = e.currentTarget.closest('.faq-item');
        const isActive = faqItem.classList.contains('active');

        // Fechar outros FAQs
        DOM.faqItems.forEach(item => {
            if (item !== faqItem) {
                item.classList.remove('active');
                const btn = item.querySelector('.faq-question');
                if (btn) btn.setAttribute('aria-expanded', 'false');
            }
        });

        // Toggle FAQ atual
        faqItem.classList.toggle('active');
        e.currentTarget.setAttribute('aria-expanded', !isActive);
    }
};

// ===========================
// DIFFERENTIALS CAROUSEL
// ===========================
const Carousel = {
    currentIndex: 0,
    autoScrollTimer: null,

    init() {
        if (!DOM.carousel.container) return;

        this.setupEventListeners();
        this.startAutoScroll();
        this.updateIndicators();
    },

    setupEventListeners() {
        // BotÃµes de navegaÃ§Ã£o
        DOM.carousel.prevBtn?.addEventListener('click', () => {
            this.navigate('prev');
            this.resetAutoScroll();
        });

        DOM.carousel.nextBtn?.addEventListener('click', () => {
            this.navigate('next');
            this.resetAutoScroll();
        });

        // Indicadores
        DOM.carousel.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                this.scrollToItem(index);
                this.resetAutoScroll();
            });
        });

        // Pausar auto-scroll ao passar mouse
        DOM.carousel.container.addEventListener('mouseenter', () => {
            this.stopAutoScroll();
        });

        DOM.carousel.container.addEventListener('mouseleave', () => {
            this.startAutoScroll();
        });

        // Touch support
        this.setupTouchSupport();
    },

    setupTouchSupport() {
        let touchStartX = 0;
        let touchEndX = 0;

        DOM.carousel.container.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        DOM.carousel.container.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        });
    },

    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                this.navigate('next');
            } else {
                this.navigate('prev');
            }
            this.resetAutoScroll();
        }
    },

    navigate(direction) {
        const totalItems = DOM.carousel.items.length;

        if (direction === 'prev') {
            this.currentIndex = this.currentIndex === 0 ? totalItems - 1 : this.currentIndex - 1;
        } else {
            this.currentIndex = (this.currentIndex + 1) % totalItems;
        }

        this.scrollToItem(this.currentIndex);
    },

    scrollToItem(index) {
        if (index < 0 || index >= DOM.carousel.items.length) return;

        const item = DOM.carousel.items[index];
        const scrollAmount = item.offsetLeft - DOM.carousel.container.offsetLeft;

        DOM.carousel.container.scrollTo({
            left: scrollAmount,
            behavior: CONFIG.carousel.scrollBehavior
        });

        this.currentIndex = index;
        this.updateIndicators();
    },

    updateIndicators() {
        DOM.carousel.indicators.forEach((indicator, index) => {
            if (index === this.currentIndex) {
                indicator.classList.add('active');
                indicator.setAttribute('aria-selected', 'true');
            } else {
                indicator.classList.remove('active');
                indicator.setAttribute('aria-selected', 'false');
            }
        });
    },

    startAutoScroll() {
        this.autoScrollTimer = setInterval(() => {
            this.navigate('next');
        }, CONFIG.carousel.autoScrollInterval);
    },

    stopAutoScroll() {
        if (this.autoScrollTimer) {
            clearInterval(this.autoScrollTimer);
            this.autoScrollTimer = null;
        }
    },

    resetAutoScroll() {
        this.stopAutoScroll();
        this.startAutoScroll();
    }
};

// ===========================
// SCROLL TO TOP BUTTON
// ===========================
const ScrollToTop = {
    init() {
        if (!DOM.scrollToTop) return;

        window.addEventListener('scroll', Utils.throttle(this.handleScroll.bind(this), 100));
        DOM.scrollToTop.addEventListener('click', this.scrollToTop);
    },

    handleScroll() {
        if (window.pageYOffset > CONFIG.scrollToTop.showThreshold) {
            DOM.scrollToTop.classList.add('visible');
        } else {
            DOM.scrollToTop.classList.remove('visible');
        }
    },

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
};

// ===========================
// WHATSAPP TRACKING
// ===========================
const WhatsAppTracking = {
    init() {
        DOM.whatsappButtons.forEach(button => {
            button.addEventListener('click', this.trackClick);
        });
    },

    trackClick(e) {
        const buttonText = this.textContent.trim();
        const buttonLocation = this.closest('section')?.className || 'unknown';

        // Analytics tracking
        console.log('WhatsApp Click:', {
            text: buttonText,
            location: buttonLocation,
            timestamp: new Date().toISOString()
        });

        // Google Analytics (quando configurado)
        if (typeof gtag !== 'undefined') {
            gtag('event', 'whatsapp_click', {
                'event_category': 'conversion',
                'event_label': buttonLocation,
                'value': buttonText
            });
        }

        // Facebook Pixel (quando configurado)
        if (typeof fbq !== 'undefined') {
            fbq('track', 'Contact', {
                source: buttonLocation
            });
        }
    }
};

// ===========================
// URGENCY COUNTER
// ===========================
const UrgencyCounter = {
    init() {
        if (!DOM.urgencyCount) return;

        this.updateCounter();
        setInterval(() => this.updateCounter(), 60000); // Atualizar a cada minuto
    },

    updateCounter() {
        const now = new Date();
        const hour = now.getHours();

        // Simular variaÃ§Ã£o de vagas baseada na hora
        let spots = 5 - (hour % 5);
        spots = Math.max(1, Math.min(5, spots)); // Entre 1 e 5

        DOM.urgencyCount.textContent = spots;
    }
};

// ===========================
// LAZY LOADING DE IMAGENS
// ===========================
const LazyLoading = {
    init() {
        if ('IntersectionObserver' in window) {
            this.setupObserver();
        }
    },

    setupObserver() {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;

                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.classList.add('loaded');
                        observer.unobserve(img);
                    }
                }
            });
        }, {
            rootMargin: '50px 0px'
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
};

// ===========================
// ANIMATION ON SCROLL
// ===========================
const AnimateOnScroll = {
    init() {
        if (!('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        const elements = document.querySelectorAll('.service-card, .differential-item, .testimonial-card, .result-item');

        elements.forEach((el, index) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
            observer.observe(el);
        });
    }
};

// ===========================
// COOKIE CONSENT
// ===========================
const CookieConsent = {
    init() {
        const hasConsent = localStorage.getItem('cookieConsent');

        if (!hasConsent) {
            setTimeout(() => this.show(), 2000);
        }
    },

    show() {
        const banner = document.createElement('div');
        banner.className = 'cookie-banner';
        banner.innerHTML = `
            <div class="cookie-content">
                <p>
                    <i class="fas fa-cookie-bite"></i>
                    Usamos cookies para melhorar sua experiÃªncia. Ao continuar navegando, vocÃª concorda com nossa polÃ­tica de privacidade.
                </p>
                <button onclick="CookieConsent.accept()" class="btn btn-primary btn-sm">
                    Aceitar
                </button>
            </div>
        `;

        // Adicionar estilos inline
        banner.style.cssText = `
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(17, 24, 39, 0.98);
            color: white;
            padding: 1.5rem;
            z-index: 10000;
            backdrop-filter: blur(10px);
            box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
        `;

        document.body.appendChild(banner);
    },

    accept() {
        localStorage.setItem('cookieConsent', 'true');
        const banner = document.querySelector('.cookie-banner');
        if (banner) {
            banner.style.transform = 'translateY(100%)';
            banner.style.transition = 'transform 0.3s ease';
            setTimeout(() => banner.remove(), 300);
        }
    }
};

// ===========================
// PERFORMANCE MONITORING
// ===========================
const PerformanceMonitoring = {
    init() {
        if (!('PerformanceObserver' in window)) return;

        // Monitor LCP (Largest Contentful Paint)
        try {
            const lcpObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                const lastEntry = entries[entries.length - 1];
                console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
            });

            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        } catch (e) {
            console.log('LCP monitoring nÃ£o suportado');
        }

        // Monitor CLS (Cumulative Layout Shift)
        try {
            const clsObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        console.log('CLS:', entry.value);
                    }
                }
            });

            clsObserver.observe({ entryTypes: ['layout-shift'] });
        } catch (e) {
            console.log('CLS monitoring nÃ£o suportado');
        }
    }
};

// ===========================
// INITIALIZATION
// ===========================
const App = {
    init() {
        // Verificar se DOM estÃ¡ pronto
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initModules());
        } else {
            this.initModules();
        }
    },

    initModules() {
        console.log('%cðŸ¦· Landing Page Dentista Loaded! ', 'background: #0B66D4; color: white; padding: 10px; font-size: 14px; font-weight: bold;');

        // Inicializar todos os mÃ³dulos
        MobileMenu.init();
        SmoothScroll.init();
        HeaderScroll.init();
        FAQ.init();
        Carousel.init();
        ScrollToTop.init();
        WhatsAppTracking.init();
        UrgencyCounter.init();
        LazyLoading.init();
        AnimateOnScroll.init();
        CookieConsent.init();
        PerformanceMonitoring.init();

        console.log('âœ… Todos os mÃ³dulos inicializados com sucesso!');
    }
};

// Iniciar aplicaÃ§Ã£o
App.init();

// Expor mÃ³dulos necessÃ¡rios globalmente
window.CookieConsent = CookieConsent;
// ===========================
// PWA INSTALLATION
// ===========================
const PWA = {
    deferredPrompt: null,

    init() {
        // Registrar Service Worker
        if ('serviceWorker' in navigator) {
            this.registerServiceWorker();
        }

        // Listen for install prompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
        });

        // Listen for successful install
        window.addEventListener('appinstalled', () => {
            console.log('[PWA] App instalado com sucesso!');
            Toast.show('App instalado! Agora você pode acessar offline.', 'success');
            this.deferredPrompt = null;
        });
    },

    async registerServiceWorker() {
        try {
            const registration = await navigator.serviceWorker.register('/sw.js');
            console.log('[PWA] Service Worker registrado:', registration.scope);

            // Verificar atualizações
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        Toast.show('Nova versão disponível! Recarregue para atualizar.', 'info');
                    }
                });
            });
        } catch (error) {
            console.error('[PWA] Erro ao registrar Service Worker:', error);
        }
    },

    showInstallButton() {
        // Mostrar toast com opção de instalar
        setTimeout(() => {
            Toast.show(
                'Instale nosso app para acesso rápido e offline!',
                'info',
                7000
            );
        }, 5000);
    },

    async install() {
        if (!this.deferredPrompt) {
            console.log('[PWA] Prompt de instalação não disponível');
            return;
        }

        this.deferredPrompt.prompt();
        
        const { outcome } = await this.deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            console.log('[PWA] Usuário aceitou instalar');
        } else {
            console.log('[PWA] Usuário recusou instalar');
        }
        
        this.deferredPrompt = null;
    }
};

// ===========================
// TOAST NOTIFICATIONS
// ===========================
const Toast = {
    container: null,
    toastId: 0,

    init() {
        this.container = DOM.toastContainer || document.getElementById('toastContainer');
    },

    show(message, type = 'info', duration = 5000, title = '') {
        if (!this.container) this.init();

        const id = ++this.toastId;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('data-toast-id', id);

        const icon = this.getIcon(type);
        const toastTitle = title || this.getTitle(type);

        toast.innerHTML = `
            <div class="toast-icon">
                <i class="${icon}"></i>
            </div>
            <div class="toast-content">
                ${toastTitle ? `<div class="toast-title">${toastTitle}</div>` : ''}
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" aria-label="Fechar notificação">
                <i class="fas fa-times"></i>
            </button>
        `;

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.hide(id));

        this.container.appendChild(toast);

        if (duration > 0) {
            setTimeout(() => this.hide(id), duration);
        }

        return id;
    },

    hide(id) {
        const toast = this.container.querySelector(`[data-toast-id="${id}"]`);
        
        if (toast) {
            toast.classList.add('removing');
            setTimeout(() => toast.remove(), 300);
        }
    },

    getIcon(type) {
        const ik = {
            success: 'fas fa-check-circle',
            error: 'fas fa-times-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        return icons[type] || icons.info;
    },

    getTite(type) {
        const titles = {
            success: 'Sucesso!',
            error: 'Erro!',
            warning: 'Atenção!',
            info: 'Informação'
        };
        return titles[type] || '';
    }
};

// ===========================
// GALLERY MODAL
// ===========================
const GalleryModal = {
    modal: null,
    currentIndex: 0,
    images: [],

    init() {
        this.modal = document.getElementById('galleryModal');
        if (!this.modal) return;

        this.image = this.modal.querySelector('.gallery-modal-image');
        this.caption = this.modal.querySelector('.gallery-modal-caption');
        this.counter = this.modal.querySelector('.gallery-modal-counter');
        this.closeBtn = this.modal.querySelector('.gallery-modal-close');
        this.prevBtn = this.modal.querySelector('.gallery-modal-prev');
        this.nextBtn = this.modal.querySelector('.gallery-modal-next');
        this.overlay = this.modal.querySelector('.gallery-modal-overlay');

        this.setupEventListeners();
        this.collectImages();
    },

    setupEventListeners() {
        this.closeBtn.addEventListener('click', () => this.close());
        this.overlay.addEventListener('click', () => this.close());
        this.prevBtn.addEventListener('click', () => this.navigate('prev'));
        this.nextBtn.addEventListener('click', () => this.navigate('next'));

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!this.modal.classList.contains('active')) return;

            switch(e.key) {
                case 'Escape':
                    this.close();
                    break;
                case 'ArrowLeft':
                    this.navigate('prev');
                    break;
                case 'ArrowRight':
                    this.navigate('next');
                    break;
            }
        });
    },

    collectImages() {
        // Coletar todas as imagens da galeria de resultados
        const resultItems = document.querySelectorAll('.result-item');
        
        this.images = Array.from(resultItems).map(item => ({
            src: item.querySelector('.result-image').src,
            alt: item.querySelector('.result-image').alt,
            caption: item.querySelector('.result-caption').textContent
        }));

        // Adicionar eventos de clique nas imagens
        resultItems.forEach((item, index) => {
            item.style.cursor = 'pointer';
            item.addEventListener('click', () => this.open(index));
        });
    },

    open(index) {
        this.currentIndex = index;
        this.updateImage();
        this.modal.classList.add('active');
        this.modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    },

    close() {
        this.modal.classList.remove('active');
        this.modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    },

    navigate(direction) {
        if (direction === 'prev') {
            this.currentIndex = this.currentIndex === 0 
                ? this.images.length - 1 
                : this.currentIndex - 1;
        } else {
            this.currentIndex = (this.currentIndex + 1) % this.images.length;
        }
        
        this.updateImage();
    },

    updateImage() {
        const current = this.images[this.currentIndex];
        
        this.image.src = current.src;
        this.image.alt = current.alt;
        this.caption.textContent = current.caption;
        this.counter.textContent = `${this.currentIndex + 1} / ${this.images.length}`;
    }
};




// ===========================
// DENTIST PHOTO OVERLAY
// ===========================
const DentistOverlay = {
    wrapper: null,
    overlay: null,
    isActive: false,

    init() {
        this.wrapper = document.getElementById('dentistPhotoWrapper');
        this.overlay = document.getElementById('credentialsOverlay');
        
        if (!this.wrapper || !this.overlay) return;

        // Mobile: toggle ao clicar/tocar
        if (window.innerWidth <= 768) {
            this.wrapper.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggle();
            });

            // Fechar ao clicar fora
            document.addEventListener('click', (e) => {
                if (this.isActive && !this.wrapper.contains(e.target)) {
                    this.close();
                }
            });
        }
        
        console.log('[Dentist Overlay] Inicializado');
    },

    toggle() {
        this.isActive = !this.isActive;
        
        if (this.isActive) {
            this.open();
        } else {
            this.close();
        }
    },

    open() {
        this.overlay.classList.add('active');
        this.isActive = true;
        
        // Tracking
        if (window.PerformanceMonitor) {
            PerformanceMonitor.trackConversion('dentist_credentials_viewed');
        }
    },

    close() {
        this.overlay.classList.remove('active');
        this.isActive = false;
    }
};

