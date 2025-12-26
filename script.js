// FAQ Accordion
document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', function() {
        const item = btn.closest('.faq-item');
        const isOpen = item.classList.contains('open');
        // Ferme tous
        document.querySelectorAll('.faq-item').forEach(i => {
            i.classList.remove('open');
            const q = i.querySelector('.faq-question');
            if (q) q.setAttribute('aria-expanded', 'false');
        });
        // Ouvre si ce n'était pas déjà ouvert
        if (!isOpen) {
            item.classList.add('open');
            btn.setAttribute('aria-expanded', 'true');
        }
    });
});
// DOM Elements
const navbar = document.querySelector('.navbar');
const bookingForm = document.getElementById('bookingForm');
const successModal = document.getElementById('successModal');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const dateInput = document.getElementById('date');
const loadCalendlyBtn = document.getElementById('loadCalendlyBtn');
const calendlyContainer = document.getElementById('calendlyContainer');
const gdprBanner = document.getElementById('gdprBanner');
const gdprAccept = document.getElementById('gdprAccept');
const gdprDecline = document.getElementById('gdprDecline');
const stickyReserveBtn = document.getElementById('stickyReserveBtn');

// Set minimum date to tomorrow
const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
const minDate = tomorrow.toISOString().split('T')[0];
if (dateInput) dateInput.setAttribute('min', minDate);

// Urgency: Random spots left (3-5)
// Urgency: Random spots left (3-7) shared across all sections
function getSpotsLeft() {
    // Utilise localStorage pour garder le même nombre sur la session
    let spots = localStorage.getItem('spotsLeft');
    if (!spots) {
        spots = Math.floor(Math.random() * 5) + 3; // 3-7
        localStorage.setItem('spotsLeft', spots);
    }
    return spots;
}

function updateAllSpotsLeft() {
    const spots = getSpotsLeft();
    const hero = document.getElementById('spotsLeftHero');
    const booking = document.getElementById('spotsLeftBooking');
    const cta = document.getElementById('spotsLeftCTA');
    if (hero) hero.textContent = spots;
    if (booking) booking.textContent = spots;
    if (cta) cta.textContent = spots;
}

updateAllSpotsLeft();

// --- A/B CTA test ---
function initABTest() {
    try {
        let variant = localStorage.getItem('ctaVariant');
        if (!variant) {
            variant = (Math.random() < 0.5) ? 'A' : 'B';
            localStorage.setItem('ctaVariant', variant);
        }
        const a = document.getElementById('ctaVariantA');
        const b = document.getElementById('ctaVariantB');
        if (a && b) {
            if (variant === 'A') { a.style.display = ''; b.style.display = 'none'; }
            else { a.style.display = 'none'; b.style.display = ''; }
        }
        // Track variant for analytics
        sendGAEvent('ab_test_variant', { variant });
    } catch (e) {
        console.warn('AB test init error', e);
    }
}
initABTest();

// Navbar scroll effect
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.1)';
    } else {
        navbar.style.boxShadow = 'none';
    }
    
    lastScroll = currentScroll;
});

// Mobile menu toggle
if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('active');
    // Toggle icon
    const icon = mobileMenuBtn.querySelector('i');
    if (navLinks.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
    } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    }
});

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        const navLinks = document.querySelector('.nav-links');
        const icon = mobileMenuBtn?.querySelector('i');
        navLinks.classList.remove('active');
        if (icon) {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Form submission
if (bookingForm) bookingForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(this);
    const data = Object.fromEntries(formData);
    
    // Validate form
    if (!data.name || !data.email || !data.phone || !data.date || !data.time) {
        alert('Please fill out all required fields.');
        return;
    }
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        alert('Please enter a valid email address.');
        return;
    }
    
    // Simulate form submission
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Show success modal
        showModal();
        
        // Reset form
        bookingForm.reset();
        
        // Log booking data (in real app, this would be sent to server)
        console.log('Booking submitted:', data);
    }, 1500);
});

// Modal functions
function showModal() {
    if (!successModal) return;
    // save previously focused element
    window._previousActiveElement = document.activeElement;
    successModal.classList.add('active');
    successModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    // focus the close button for keyboard users
    const closeBtn = document.getElementById('successModalClose');
    if (closeBtn) closeBtn.focus();
}

function closeModal() {
    if (!successModal) return;
    successModal.classList.remove('active');
    successModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // restore focus
    try { if (window._previousActiveElement) window._previousActiveElement.focus(); } catch (e) {}
}

// Close modal on outside click
if (successModal) successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
        closeModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && successModal.classList.contains('active')) {
        closeModal();
    }
});

// --- Lazy-load images ---
const lazyImages = document.querySelectorAll('img.lazy');
if ('IntersectionObserver' in window && lazyImages.length) {
    const imgObserver = new IntersectionObserver((entries, imgObserver) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imgObserver.unobserve(img);
            }
        });
    });
    lazyImages.forEach(img => imgObserver.observe(img));
} else {
    // Fallback: load all
    lazyImages.forEach(img => img.src = img.dataset.src);
}

// --- GDPR / Calendly lazy load ---
function sendGAEvent(name, params = {}) {
    if (window.gtag) {
        window.gtag('event', name, params);
    } else {
        console.log('GA event', name, params);
    }
}

function loadCalendlyWidget() {
    if (!calendlyContainer) return;
    // Avoid double-load
    if (window.__calendlyLoaded) return;
    window.__calendlyLoaded = true;
    const url = 'https://assets.calendly.com/assets/external/widget.js';
    const initCalendly = () => {
        try {
            calendlyContainer.innerHTML = '';
            const widget = document.createElement('div');
            widget.className = 'calendly-inline-widget';
            widget.setAttribute('data-url', 'https://calendly.com/nowebcontact/30min?hide_gdpr_banner=1&primary_color=6366f1');
            const mobileShort = (window.innerWidth < 480) ? 'height:420px;' : 'height:630px;';
            widget.style.cssText = `min-width:320px; ${mobileShort}`;
            calendlyContainer.appendChild(widget);

            // Prefer Calendly.initInlineWidgets (plural) if available
            if (window.Calendly) {
                if (typeof window.Calendly.initInlineWidgets === 'function') {
                    window.Calendly.initInlineWidgets();
                } else if (typeof window.Calendly.initInlineWidget === 'function') {
                    // some versions expose initInlineWidget
                    // attempt to init each element
                    const widgets = document.querySelectorAll('.calendly-inline-widget');
                    widgets.forEach(w => {
                        try {
                            window.Calendly.initInlineWidget({
                                url: w.getAttribute('data-url'),
                                parentElement: w
                            });
                        } catch (e) { /* ignore */ }
                    });
                } else {
                    // fallback: Calendly object present but no init functions — inject iframe
                    const iframe = document.createElement('iframe');
                    iframe.src = 'https://calendly.com/nowebcontact/30min?hide_gdpr_banner=1&primary_color=6366f1';
                    iframe.style = `width:100%; border:0; ${mobileShort}`;
                    calendlyContainer.innerHTML = '';
                    calendlyContainer.appendChild(iframe);
                }
            } else {
                // If Calendly not available, also fallback to iframe
                const iframe = document.createElement('iframe');
                iframe.src = 'https://calendly.com/nowebcontact/30min?hide_gdpr_banner=1&primary_color=6366f1';
                iframe.style = `width:100%; border:0; ${mobileShort}`;
                calendlyContainer.innerHTML = '';
                calendlyContainer.appendChild(iframe);
            }

            sendGAEvent('calendly_loaded');
        } catch (err) {
            console.error('Calendly init error', err);
            // final fallback: place iframe
            const iframe = document.createElement('iframe');
            iframe.src = 'https://calendly.com/nowebcontact/30min?hide_gdpr_banner=1&primary_color=6366f1';
            iframe.style = 'width:100%; border:0; height:520px;';
            calendlyContainer.innerHTML = '';
            calendlyContainer.appendChild(iframe);
        }
    };

    // If script is already present on the page, just init
    const existing = document.querySelector('script[src="' + url + '"]');
    if (existing) {
        // If Calendly global already loaded, init immediately, else wait for load
        if (window.Calendly) initCalendly();
        else {
            existing.addEventListener('load', initCalendly);
            existing.addEventListener('error', initCalendly);
        }
        return;
    }

    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    script.onload = initCalendly;
    script.onerror = initCalendly;
    document.body.appendChild(script);
}

if (loadCalendlyBtn) {
    loadCalendlyBtn.addEventListener('click', () => {
        // if consent required show banner
        const consent = localStorage.getItem('calendly_consent');
        if (consent === 'accepted') {
            loadCalendlyWidget();
        } else if (consent === 'declined') {
            calendlyContainer.innerHTML = '<p>You have declined loading the calendar. You can accept in settings.</p>';
        } else {
            // show banner to ask
            if (gdprBanner) gdprBanner.style.display = 'flex';
        }
    });
}

if (gdprAccept) gdprAccept.addEventListener('click', () => {
    localStorage.setItem('calendly_consent', 'accepted');
    if (gdprBanner) gdprBanner.style.display = 'none';
    loadCalendlyWidget();
    sendGAEvent('gdpr_accept');
});
if (gdprDecline) gdprDecline.addEventListener('click', () => {
    localStorage.setItem('calendly_consent', 'declined');
    if (gdprBanner) gdprBanner.style.display = 'none';
    calendlyContainer.innerHTML = '<p>You have declined loading the calendar.</p>';
    sendGAEvent('gdpr_decline');
});

// Auto-show banner if no consent
if (!localStorage.getItem('calendly_consent')) {
    if (gdprBanner) gdprBanner.style.display = 'flex';
}

// Sticky reserve opens booking anchor and triggers Calendly load prompt
if (stickyReserveBtn) stickyReserveBtn.addEventListener('click', () => {
    const consent = localStorage.getItem('calendly_consent');
    if (consent === 'accepted') loadCalendlyWidget();
    // send event
    sendGAEvent('sticky_reserve_click');
});

// Intersection Observer for animations
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
        }
    });
}, observerOptions);

// Observe all cards and sections
document.querySelectorAll('.service-card, .pricing-card, .portfolio-item, .testimonial-card, .problem-card, .faq-item, .process-step, .guarantee-card, .logo-item').forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `all 0.5s ease ${index * 0.05}s`; // staggered animation
    observer.observe(el);
});

// Add CSS for animation
const style = document.createElement('style');
style.textContent = `
    .animate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(style);

// Countdown timer for urgency (optional feature)
function updateCountdown() {
    const urgencyText = document.querySelector('.urgency-text');
    if (urgencyText) {
        // Random number between 3 and 10 for remaining spots
        const spots = Math.floor(Math.random() * 8) + 3;
        urgencyText.innerHTML = `<i class="fas fa-clock"></i> Offer valid for the next ${spots} customers`;
    }
}

// Phone number formatting
const phoneInput = document.getElementById('phone');
if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 0) {
            if (value.length <= 3) {
                value = value;
            } else if (value.length <= 6) {
                value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
            } else {
                value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
            }
        }
        e.target.value = value;
    });
}

// Add floating animation to promo badge
const promoBadge = document.querySelector('.promo-badge');
if (promoBadge) {
    setInterval(() => {
        promoBadge.style.transform = 'scale(1.05)';
        setTimeout(() => {
            promoBadge.style.transform = 'scale(1)';
        }, 300);
    }, 3000);
}

// Exit intent popup (shows when user tries to leave)
let exitIntentShown = false;
document.addEventListener('mouseout', (e) => {
    if (!exitIntentShown && e.clientY < 10) {
        exitIntentShown = true;
        // You could show a popup here
        console.log('Exit intent detected - user might be leaving');
    }
});

// Scroll progress indicator
const progressBar = document.createElement('div');
progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 3px;
    background: linear-gradient(90deg, #0b72ff, #0066cc);
    z-index: 9999;
    transition: width 0.1s ease;
`;
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    progressBar.style.width = scrollPercent + '%';
});

// Console message
console.log('%c🚀 NoWebsite', 'color: #0b72ff; font-size: 20px; font-weight: bold;');
console.log('%cProfessional websites delivered in 3 days.', 'color: #64748b; font-size: 14px;');
