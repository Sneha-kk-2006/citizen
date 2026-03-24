document.addEventListener('DOMContentLoaded', () => {
    // Reveal Engine (IntersectionObserver)
    const observerOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -10% 0px"
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => revealObserver.observe(el));

    // Image Sequence Player
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const context = canvas.getContext('2d');
        const frameCount = 240;
        
        // Helper to format frame numbers (001, 002, ...)
        const currentFrame = index => (
            `public/images/ezgif-frame-${index.toString().padStart(3, '0')}.png`
        );

        const images = [];
        const sequenceState = {
            frame: 0
        };

        // Preload images with progress tracking
        let imagesLoaded = 0;
        const loader = document.getElementById('hero-loader');

        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.onload = () => {
                imagesLoaded++;
                if (imagesLoaded === frameCount) {
                    if (loader) loader.classList.add('fade-out');
                }
            };
            img.onerror = () => {
                imagesLoaded++; // Count as loaded to avoid blocking
            };
            img.src = currentFrame(i);
            images.push(img);
        }

        // Resize logic outside of render loop
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            render();
        };

        const render = () => {
            const img = images[sequenceState.frame];
            if (img && img.complete) {
                context.clearRect(0, 0, canvas.width, canvas.height);
                const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
                const x = (canvas.width / 2) - (img.width / 2) * scale;
                const y = (canvas.height / 2) - (img.height / 2) * scale;
                context.drawImage(img, x, y, img.width * scale, img.height * scale);
            }
        };

        // Handle Scroll to update Frame
        const heroSection = document.getElementById('hero-sequence');
        const featureTexts = document.querySelectorAll('.feature-text');

        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const scrollTop = window.pageYOffset;
                    const maxScrollTop = heroSection.offsetHeight - window.innerHeight;
                    const scrollFraction = Math.max(0, Math.min(1, scrollTop / maxScrollTop));
                    
                    const frameIndex = Math.min(
                        frameCount - 1,
                        Math.floor(scrollFraction * frameCount)
                    );

                    if (sequenceState.frame !== frameIndex) {
                        sequenceState.frame = frameIndex;
                        render();
                    }

                    // Sync Feature Text
                    featureTexts.forEach(text => {
                        const start = parseFloat(text.getAttribute('data-start'));
                        const end = parseFloat(text.getAttribute('data-end'));
                        if (scrollFraction >= start && scrollFraction <= end) {
                            text.classList.add('active');
                        } else {
                            text.classList.remove('active');
                        }
                    });
                    ticking = false;
                });
                ticking = true;
            }
        });

        // Initial render
        window.addEventListener('load', () => {
            resizeCanvas();
        });

        window.addEventListener('resize', resizeCanvas);
    }

    // Parallax Effect for specified images
    const parallaxImages = document.querySelectorAll('.parallax');
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        parallaxImages.forEach(img => {
            const speed = img.getAttribute('data-speed') || 0.1;
            const yOffset = -(scrolled * speed);
            img.style.transform = `translateY(${yOffset}px)`;
        });
    });

    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
});
