/**
 * GSAP 3D Animations
 * Advanced animations for the platform
 */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    'use strict';
    
    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger, TextPlugin, MotionPathPlugin);
    
    // Initialize animations
    initHeroAnimations();
    initFeatureAnimations();
    initScrollAnimations();
    initParallaxEffects();
    initCardAnimations();
    initTextReveal();
    initCounterAnimations();
});

/**
 * Hero Section Animations
 */
function initHeroAnimations() {
    const tl = gsap.timeline();
    
    tl.from('.hero-badge', {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    })
    .from('.title-line-1', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    }, '-=0.5')
    .from('.title-line-2', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    }, '-=0.7')
    .from('.title-line-3', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    }, '-=0.7')
    .from('.hero-description', {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    }, '-=0.5')
    .from('.hero-cta', {
        scale: 0.9,
        opacity: 0,
        duration: 1,
        ease: 'back.out(1.7)'
    }, '-=0.3')
    .from('.hero-stats .stat-item', {
        y: 30,
        opacity: 0,
        stagger: 0.2,
        duration: 1,
        ease: 'power3.out'
    }, '-=0.5');
}

/**
 * Feature Cards Animations
 */
function initFeatureAnimations() {
    gsap.utils.toArray('.feature-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top bottom-=50',
                toggleActions: 'play none none reverse'
            },
            y: 50,
            opacity: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out'
        });
        
        // Hover animation
        card.addEventListener('mouseenter', () => {
            gsap.to(card, {
                y: -10,
                scale: 1.02,
                duration: 0.3,
                ease: 'power2.out'
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                y: 0,
                scale: 1,
                duration: 0.3,
                ease: 'power2.out'
            });
        });
    });
}

/**
 * Scroll Triggered Animations
 */
function initScrollAnimations() {
    // Section headers
    gsap.utils.toArray('.section-header').forEach(header => {
        gsap.from(header, {
            scrollTrigger: {
                trigger: header,
                start: 'top bottom-=50',
                toggleActions: 'play none none reverse'
            },
            y: 50,
            opacity: 0,
            duration: 1,
            ease: 'power3.out'
        });
    });
    
    // Stats cards
    gsap.utils.toArray('.stat-card').forEach((stat, i) => {
        gsap.from(stat, {
            scrollTrigger: {
                trigger: stat,
                start: 'top bottom-=50',
                toggleActions: 'play none none reverse'
            },
            scale: 0.5,
            opacity: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'back.out(1.7)'
        });
    });
    
    // Testimonials
    gsap.utils.toArray('.testimonial-card').forEach((testimonial, i) => {
        gsap.from(testimonial, {
            scrollTrigger: {
                trigger: testimonial,
                start: 'top bottom-=50',
                toggleActions: 'play none none reverse'
            },
            x: i % 2 === 0 ? -100 : 100,
            opacity: 0,
            duration: 1,
            ease: 'power3.out'
        });
    });
}

/**
 * Parallax Effects
 */
function initParallaxEffects() {
    // Gradient spheres
    gsap.to('.sphere-1', {
        scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1
        },
        y: 200,
        x: -100,
        ease: 'none'
    });
    
    gsap.to('.sphere-2', {
        scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1
        },
        y: -200,
        x: 100,
        ease: 'none'
    });
    
    gsap.to('.sphere-3', {
        scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1
        },
        y: 150,
        x: 150,
        ease: 'none'
    });
}

/**
 * Card Animations
 */
function initCardAnimations() {
    // Floating cards
    gsap.to('#card1', {
        y: -30,
        rotation: 5,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
    });
    
    gsap.to('#card2', {
        y: 30,
        rotation: -5,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.5
    });
    
    gsap.to('#card3', {
        y: -20,
        x: 20,
        rotation: 8,
        duration: 3.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1
    });
    
    // 3D hover effect
    document.querySelectorAll('.card-3d').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateY = (x - centerX) / 20;
            const rotateX = (centerY - y) / 20;
            
            gsap.to(card.querySelector('.card-3d-inner'), {
                rotationY: rotateY,
                rotationX: rotateX,
                duration: 0.5,
                ease: 'power2.out'
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card.querySelector('.card-3d-inner'), {
                rotationY: 0,
                rotationX: 0,
                duration: 0.5,
                ease: 'power2.out'
            });
        });
    });
}

/**
 * Text Reveal Animations
 */
function initTextReveal() {
    gsap.utils.toArray('.reveal-text').forEach(text => {
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: text,
                start: 'top bottom-=50',
                toggleActions: 'play none none reverse'
            }
        });
        
        tl.from(text, {
            opacity: 0,
            duration: 0.5
        });
    });
}

/**
 * Counter Animations
 */
function initCounterAnimations() {
    const counters = document.querySelectorAll('.counter');
    
    counters.forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const suffix = counter.getAttribute('data-suffix') || '';
        
        ScrollTrigger.create({
            trigger: counter,
            start: 'top bottom-=100',
            onEnter: () => {
                let current = 0;
                const increment = target / 50;
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        counter.textContent = target + suffix;
                        clearInterval(timer);
                    } else {
                        counter.textContent = Math.floor(current) + suffix;
                    }
                }, 20);
            },
            once: true
        });
    });
}

/**
 * Page Transition
 */
function initPageTransition() {
    gsap.to('body', {
        opacity: 1,
        duration: 0.5,
        ease: 'power2.out'
    });
}

// Run page transition
initPageTransition();