// Dhrudhi Labs - Main Website JavaScript

// ========== DOM ELEMENTS ==========
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const header = document.querySelector('.header');
const revealElements = document.querySelectorAll('.reveal-up');
const contactForm = document.getElementById('contact-form');

// ========== MOBILE NAVIGATION ==========
class MobileNavigation {
    constructor() {
        this.init();
    }

    init() {
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => this.toggleMenu());
            
            // Close menu when clicking on links
            document.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => this.closeMenu());
            });

            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                    this.closeMenu();
                }
            });
        }
    }

    toggleMenu() {
        navMenu.classList.toggle('show');
        navToggle.classList.toggle('active');
        document.body.classList.toggle('nav-open');
    }

    closeMenu() {
        navMenu.classList.remove('show');
        navToggle.classList.remove('active');
        document.body.classList.remove('nav-open');
    }
}

// ========== SMOOTH SCROLLING ==========
class SmoothScroll {
    constructor() {
        this.init();
    }

    init() {
        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                
                if (target) {
                    const headerHeight = header ? header.offsetHeight : 0;
                    const targetPosition = target.offsetTop - headerHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// ========== SCROLL EFFECTS ==========
class ScrollEffects {
    constructor() {
        this.init();
    }

    init() {
        window.addEventListener('scroll', () => {
            this.updateHeader();
            this.revealElements();
        });

        // Initial check for elements in view
        this.revealElements();
    }

    updateHeader() {
        if (header) {
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
    }

    revealElements() {
        const windowHeight = window.innerHeight;
        const triggerBottom = windowHeight * 0.85;

        revealElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            
            if (elementTop < triggerBottom) {
                element.classList.add('visible');
            }
        });
    }
}

// ========== CONTACT FORM ==========
class ContactFormHandler {
    constructor() {
        this.init();
    }

    init() {
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => this.handleSubmit(e));
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.innerHTML;
        
        // Show loading state
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitButton.disabled = true;
        
        try {
            // Simulate form submission (replace with actual endpoint)
            await this.simulateFormSubmission(formData);
            
            // Show success message
            this.showMessage('success', 'Thank you! Your message has been sent successfully. We\'ll get back to you within 24 hours.');
            contactForm.reset();
            
        } catch (error) {
            // Show error message
            this.showMessage('error', 'Oops! There was an error sending your message. Please try again or contact us directly at support@dhrudhi.in');
            console.error('Form submission error:', error);
        } finally {
            // Reset button
            submitButton.innerHTML = originalButtonText;
            submitButton.disabled = false;
        }
    }

    async simulateFormSubmission(formData) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Log form data for now (replace with actual submission logic)
        const data = Object.fromEntries(formData.entries());
        console.log('Form submission:', data);
        
        // For demonstration, randomly succeed or fail
        if (Math.random() > 0.1) {
            return { success: true };
        } else {
            throw new Error('Simulated network error');
        }
    }

    showMessage(type, message) {
        // Remove existing messages
        const existingMessage = document.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `form-message form-message--${type}`;
        messageEl.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i>
            <span>${message}</span>
        `;

        // Style the message
        messageEl.style.cssText = `
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 1rem;
            margin-top: 1rem;
            border-radius: 0.5rem;
            font-weight: 500;
            background-color: ${type === 'success' ? '#dcfce7' : '#fee2e2'};
            color: ${type === 'success' ? '#166534' : '#dc2626'};
            border: 1px solid ${type === 'success' ? '#bbf7d0' : '#fecaca'};
        `;

        // Insert message after form
        contactForm.parentNode.insertBefore(messageEl, contactForm.nextSibling);

        // Auto-remove after 10 seconds
        setTimeout(() => {
            messageEl.remove();
        }, 10000);
    }
}

// ========== PERFORMANCE OPTIMIZATION ==========
class PerformanceOptimizer {
    constructor() {
        this.init();
    }

    init() {
        // Lazy load images when they come into view
        this.lazyLoadImages();
        
        // Preload critical resources
        this.preloadCriticalResources();
    }

    lazyLoadImages() {
        const images = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    preloadCriticalResources() {
        // Preload hero section background or critical images
        const criticalImages = [
            '/src/assets/images/portfolio/svarah-showcase.png',
            // Add other critical images
        ];

        criticalImages.forEach(src => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'image';
            link.href = src;
            document.head.appendChild(link);
        });
    }
}

// ========== ANALYTICS ==========
class Analytics {
    constructor() {
        this.init();
    }

    init() {
        // Track scroll depth
        this.trackScrollDepth();
        
        // Track CTA clicks
        this.trackCTAClicks();
    }

    trackScrollDepth() {
        let maxScroll = 0;
        const milestones = [25, 50, 75, 100];
        const trackedMilestones = new Set();

        window.addEventListener('scroll', () => {
            const scrollPercent = Math.round((window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100);
            
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                
                milestones.forEach(milestone => {
                    if (scrollPercent >= milestone && !trackedMilestones.has(milestone)) {
                        trackedMilestones.add(milestone);
                        this.trackEvent('scroll_depth', { percent: milestone });
                    }
                });
            }
        });
    }

    trackCTAClicks() {
        // Track portfolio clicks
        document.querySelectorAll('.portfolio-actions a').forEach(button => {
            button.addEventListener('click', (e) => {
                const action = e.target.textContent.includes('View Details') ? 'view_details' : 'download';
                const app = e.target.closest('.portfolio-card').querySelector('.portfolio-title').textContent;
                
                this.trackEvent('portfolio_cta_click', { action, app });
            });
        });

        // Track contact form engagement
        const formInputs = contactForm?.querySelectorAll('input, select, textarea');
        formInputs?.forEach(input => {
            let hasInteracted = false;
            input.addEventListener('focus', () => {
                if (!hasInteracted) {
                    hasInteracted = true;
                    this.trackEvent('contact_form_engagement', { field: input.name });
                }
            });
        });
    }

    trackEvent(eventName, parameters = {}) {
        // Send to Google Analytics 4 if available
        if (typeof gtag !== 'undefined') {
            gtag('event', eventName, parameters);
        }
        
        // Log for development
        console.log('Analytics Event:', eventName, parameters);
    }
}

// ========== ACCESSIBILITY ENHANCEMENTS ==========
class AccessibilityEnhancements {
    constructor() {
        this.init();
    }

    init() {
        // Skip to main content link
        this.addSkipLink();
        
        // Keyboard navigation improvements
        this.improveKeyboardNav();
        
        // Focus management
        this.manageFocus();
    }

    addSkipLink() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'skip-link';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: #2563eb;
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 9999;
            transform: translateY(-100%);
            transition: transform 0.3s;
        `;

        skipLink.addEventListener('focus', () => {
            skipLink.style.transform = 'translateY(0)';
        });

        skipLink.addEventListener('blur', () => {
            skipLink.style.transform = 'translateY(-100%)';
        });

        document.body.insertBefore(skipLink, document.body.firstChild);

        // Add main content ID
        const heroSection = document.querySelector('.hero');
        if (heroSection) {
            heroSection.id = 'main-content';
        }
    }

    improveKeyboardNav() {
        // Ensure all interactive elements are keyboard accessible
        const interactiveElements = document.querySelectorAll('a, button, input, select, textarea');
        
        interactiveElements.forEach(element => {
            if (!element.hasAttribute('tabindex') && element.tabIndex === -1) {
                element.tabIndex = 0;
            }
        });

        // Add keyboard support for mobile menu
        if (navToggle) {
            navToggle.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navToggle.click();
                }
            });
        }
    }

    manageFocus() {
        // Focus management for mobile menu
        navToggle?.addEventListener('click', () => {
            setTimeout(() => {
                if (navMenu.classList.contains('show')) {
                    const firstLink = navMenu.querySelector('a');
                    firstLink?.focus();
                }
            }, 100);
        });

        // Trap focus in mobile menu when open
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' && navMenu.classList.contains('show')) {
                const focusableElements = navMenu.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (e.shiftKey && document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        });
    }
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all components
    new MobileNavigation();
    new SmoothScroll();
    new ScrollEffects();
    new ContactFormHandler();
    new PerformanceOptimizer();
    new Analytics();
    new AccessibilityEnhancements();

    // Log initialization
    console.log('🚀 Dhrudhi Labs website initialized successfully!');
});

// ========== ERROR HANDLING ==========
window.addEventListener('error', (event) => {
    console.error('JavaScript error:', event.error);
    
    // Track errors in analytics if available
    if (typeof gtag !== 'undefined') {
        gtag('event', 'exception', {
            description: event.error.toString(),
            fatal: false
        });
    }
});

// ========== EXPORT FOR TESTING ==========
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MobileNavigation,
        SmoothScroll,
        ScrollEffects,
        ContactFormHandler,
        PerformanceOptimizer,
        Analytics,
        AccessibilityEnhancements
    };
}