// DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeScrollAnimations();
    initializeFAQ();
    initializeContactForm();
    initializeSmoothScroll();
    initializeStatsCounter();
    initializeBackToTop();
});

// Navigation
function initializeNavigation() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    window.addEventListener('scroll', () => {
        let current = '';
        const sections = document.querySelectorAll('section[id]');

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });
}

// Scroll Animations
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(element => {
        observer.observe(element);
    });
}

// FAQ Accordion
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            faqItems.forEach(other => {
                other.classList.remove('active');
            });

            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// Contact Form
function initializeContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const name = form.querySelector('#name').value.trim();
        const phone = form.querySelector('#phone').value.trim();
        const message = form.querySelector('#message').value.trim();

        if (!name || !phone || !message) {
            showNotification('Mohon lengkapi semua field.', 'error');
            return;
        }

        var waMessage = 'Halo, saya ' + name + ' (' + phone + '). ' + message;
        var waUrl = 'https://wa.me/6281234567890?text=' + encodeURIComponent(waMessage);

        showNotification('Mengalihkan ke WhatsApp...', 'success');

        setTimeout(function() {
            window.open(waUrl, '_blank');
        }, 1000);

        form.reset();
    });
}

// Smooth Scroll
function initializeSmoothScroll() {
    var links = document.querySelectorAll('a[href^="#"]');

    links.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var targetSection = document.querySelector(targetId);

            if (targetSection) {
                var offsetTop = targetSection.offsetTop - 70;

                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Stats Counter Animation
function initializeStatsCounter() {
    var statNumbers = document.querySelectorAll('.stat-number[data-target]');
    var hasAnimated = false;

    function animateCounters() {
        statNumbers.forEach(function(counter) {
            var target = parseInt(counter.getAttribute('data-target'));
            var duration = 2000;
            var startTime = null;

            function updateCount(timestamp) {
                if (!startTime) startTime = timestamp;
                var progress = Math.min((timestamp - startTime) / duration, 1);
                var easeProgress = 1 - Math.pow(1 - progress, 3);
                var currentValue = Math.floor(easeProgress * target);
                counter.textContent = currentValue.toLocaleString('id-ID');

                if (progress < 1) {
                    requestAnimationFrame(updateCount);
                } else {
                    counter.textContent = target.toLocaleString('id-ID');
                }
            }

            requestAnimationFrame(updateCount);
        });
    }

    var statsSection = document.querySelector('.stats-bar');
    if (!statsSection) return;

    var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                animateCounters();
            }
        });
    }, { threshold: 0.5 });

    observer.observe(statsSection);
}

// Back to Top Button
function initializeBackToTop() {
    var backToTop = document.getElementById('backToTop');
    if (!backToTop) return;

    window.addEventListener('scroll', function() {
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });

    backToTop.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Notification
function showNotification(message, type) {
    var notification = document.createElement('div');
    notification.textContent = message;

    var bgColor = type === 'success' ? '#27ae60' : '#e74c3c';

    notification.style.cssText =
        'position:fixed;top:20px;right:20px;background:' + bgColor +
        ';color:#fff;padding:1rem 1.5rem;border-radius:10px;' +
        'box-shadow:0 5px 15px rgba(0,0,0,0.2);z-index:10000;' +
        'transform:translateX(120%);transition:transform 0.3s ease;font-size:0.95rem;';

    document.body.appendChild(notification);

    setTimeout(function() {
        notification.style.transform = 'translateX(0)';
    }, 100);

    setTimeout(function() {
        notification.style.transform = 'translateX(120%)';
        setTimeout(function() {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Keyboard accessibility
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        var hamburger = document.getElementById('hamburger');
        var navMenu = document.getElementById('nav-menu');

        if (navMenu && navMenu.classList.contains('active')) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    }
});
