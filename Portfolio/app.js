/* app.js — Harshwebz Portfolio | Full Interactive Logic */

document.addEventListener('DOMContentLoaded', () => {

    // ================================================================
    // 1. CUSTOM CURSOR TRAIL
    // ================================================================
    const cursorDot  = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    let cx = 0, cy = 0, rx = 0, ry = 0;

    document.addEventListener('mousemove', e => {
        cx = e.clientX; cy = e.clientY;
        if (cursorDot)  { cursorDot.style.left  = cx + 'px'; cursorDot.style.top  = cy + 'px'; }
    });
    // Ring follows with smooth lag
    const followRing = () => {
        rx += (cx - rx) * 0.12;
        ry += (cy - ry) * 0.12;
        if (cursorRing) { cursorRing.style.left = rx + 'px'; cursorRing.style.top = ry + 'px'; }
        requestAnimationFrame(followRing);
    };
    followRing();

    // ================================================================
    // 2. FLOATING PARTICLES in hero
    // ================================================================
    const particlesContainer = document.getElementById('particles');
    if (particlesContainer) {
        const count = 22;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 5 + 2;
            p.style.cssText = `
                width:${size}px; height:${size}px;
                left:${Math.random() * 100}%;
                animation-duration:${8 + Math.random() * 14}s;
                animation-delay:${Math.random() * 12}s;
                opacity:${0.15 + Math.random() * 0.45};
            `;
            particlesContainer.appendChild(p);
        }
    }

    // ================================================================
    // 3. AUDIO SYSTEM — AUTO-PLAY (no click required)
    // ================================================================
    const introAudio  = document.getElementById('intro-audio');
    const bgAudio     = document.getElementById('bg-audio');
    const soundToggle = document.getElementById('sound-toggle');
    const soundOnEl   = document.querySelector('.sound-on');
    const soundOffEl  = document.querySelector('.sound-off');
    const soundLblEl  = document.querySelector('.stxt');

    let soundEnabled = true;
    let preloaderFinished = false;
    let audioUnlocked = false;

    if (introAudio) introAudio.volume = 0.80;
    if (bgAudio)    bgAudio.volume    = 0; // Starts at 0 for fade in

    const updateSoundUI = () => {
        if (!soundToggle) return;
        if (soundEnabled) {
            soundToggle.classList.remove('muted');
            if (soundOnEl)  soundOnEl.style.display  = '';
            if (soundOffEl) soundOffEl.style.display = 'none';
            if (soundLblEl) soundLblEl.textContent   = 'Sound';
            if (audioUnlocked) {
                if (!preloaderFinished && introAudio) introAudio.play().catch(()=>{});
                if (preloaderFinished && bgAudio) bgAudio.play().catch(()=>{});
            }
        } else {
            soundToggle.classList.add('muted');
            if (soundOnEl)  soundOnEl.style.display  = 'none';
            if (soundOffEl) soundOffEl.style.display = '';
            if (soundLblEl) soundLblEl.textContent   = 'Muted';
            if (introAudio) introAudio.pause();
            if (bgAudio)    bgAudio.pause();
        }
    };

    if (soundToggle) {
        soundToggle.addEventListener('click', (e) => {
            soundEnabled = !soundEnabled;
            // audio gets unlocked by the click event automatically
            updateSoundUI();
        });
    }

    // Listen for any interaction to unlock audio globally
    const unlockAudio = () => {
        if (audioUnlocked) return;
        audioUnlocked = true;
        if (soundEnabled) {
            if (!preloaderFinished && introAudio) {
                introAudio.play().catch(()=>{});
            } else if (preloaderFinished && bgAudio) {
                bgAudio.play().catch(()=>{});
            }
        }
        // Clean up listeners once unlocked
        ['click', 'touchstart', 'scroll', 'keydown'].forEach(evt => {
            document.removeEventListener(evt, unlockAudio);
        });
    };
    ['click', 'touchstart', 'scroll', 'keydown'].forEach(evt => {
        document.addEventListener(evt, unlockAudio, { passive: true });
    });

    // Attempt autoplay immediately (works in some browsers if MEI is high)
    if (introAudio) introAudio.play().then(() => { audioUnlocked = true; }).catch(() => {});

    // ================================================================
    // 4. PRELOADER — auto fade after 6 seconds
    // ================================================================
    const preloader = document.getElementById('preloader');
    const PRELOADER_DURATION = 6000;

    setTimeout(() => {
        preloaderFinished = true;
        if (preloader) preloader.classList.add('hidden');

        // Fade intro out smoothly if it was playing
        if (introAudio && !introAudio.paused) {
            let vol = introAudio.volume;
            const fadeIntro = setInterval(() => {
                vol = Math.max(0, vol - 0.06);
                introAudio.volume = vol;
                if (vol <= 0) {
                    introAudio.pause();
                    introAudio.currentTime = 0;
                    clearInterval(fadeIntro);
                }
            }, 80);
        }

        // Start background music loop after preloader fades
        setTimeout(() => {
            if (soundEnabled && audioUnlocked && bgAudio) {
                bgAudio.play().catch(() => {});
            }
            // Fade bg in gently
            let bVol = 0;
            const fadeIn = setInterval(() => {
                bVol = Math.min(0.28, bVol + 0.02);
                if (bgAudio) bgAudio.volume = bVol;
                if (bVol >= 0.28) clearInterval(fadeIn);
            }, 120);
            updateSoundUI();
        }, 700);
    }, PRELOADER_DURATION);

    // ================================================================
    // 5. TYPING EFFECT (Hero Section)
    // ========================================================================
    const typingEl = document.getElementById('typing-text');
    const words    = ['Web Designer.', 'Brand Strategist.', 'Entrepreneur.', 'Wish Mobilez Founder.', 'Google Local Guide.'];
    let wIdx = 0, cIdx = 0, deleting = false, tSpeed = 100;

    const typeLoop = () => {
        if (!typingEl) return;
        const word = words[wIdx];
        if (deleting) {
            typingEl.textContent = word.substring(0, --cIdx);
            tSpeed = 45;
        } else {
            typingEl.textContent = word.substring(0, ++cIdx);
            tSpeed = 90;
        }
        if (!deleting && cIdx === word.length) { deleting = true; tSpeed = 2200; }
        else if (deleting && cIdx === 0)       { deleting = false; wIdx = (wIdx + 1) % words.length; tSpeed = 400; }
        setTimeout(typeLoop, tSpeed);
    };
    setTimeout(typeLoop, 700);

    // ================================================================
    // 7. STICKY NAVBAR + ACTIVE LINK
    // ================================================================
    const navbar   = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    const updateNav = () => {
        if (!navbar) return;
        navbar.classList.toggle('scrolled', window.scrollY > 60);
        let current = '';
        document.querySelectorAll('section[id]').forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
        });
        navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
    };
    window.addEventListener('scroll', updateNav, { passive: true });
    updateNav();

    // ================================================================
    // 8. MOBILE MENU TOGGLE
    // ================================================================
    const toggler = document.getElementById('nav-toggler');
    const menu    = document.getElementById('nav-menu');
    if (toggler && menu) {
        toggler.addEventListener('click', () => { toggler.classList.toggle('open'); menu.classList.toggle('open'); });
        menu.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => { toggler.classList.remove('open'); menu.classList.remove('open'); }));
    }

    // ================================================================
    // 9. HORIZONTAL SCROLL CAROUSEL — drag + button + dots
    // ================================================================
    const track    = document.getElementById('works-track');
    const prevBtn  = document.getElementById('wn-prev');
    const nextBtn  = document.getElementById('wn-next');
    const dotsEl   = document.querySelectorAll('.wd');

    if (track) {
        // Entry animation: stagger cards on first appearance
        const cards = track.querySelectorAll('.work-card');
        cards.forEach((c, i) => {
            c.classList.add('wc-hidden');
        });

        const cardObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const idx = Array.from(cards).indexOf(entry.target);
                    setTimeout(() => {
                        entry.target.classList.remove('wc-hidden');
                        entry.target.classList.add('wc-visible');
                    }, idx * 150);
                    cardObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        cards.forEach(c => cardObserver.observe(c));

        // Dot update
        const updateDots = () => {
            const cardW    = cards[0] ? cards[0].offsetWidth + 28 : 508;
            const scrolled = track.scrollLeft;
            const idx      = Math.round(scrolled / cardW);
            dotsEl.forEach((d, i) => d.classList.toggle('active', i === idx));
        };
        track.addEventListener('scroll', updateDots, { passive: true });

        // Button navigation
        const scrollTo = (dir) => {
            const cardW = cards[0] ? cards[0].offsetWidth + 28 : 508;
            track.scrollBy({ left: dir * cardW, behavior: 'smooth' });
        };
        if (prevBtn) prevBtn.addEventListener('click', () => scrollTo(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => scrollTo(1));

        // Dot click
        dotsEl.forEach(dot => {
            dot.addEventListener('click', () => {
                const cardW = cards[0] ? cards[0].offsetWidth + 28 : 508;
                const idx   = parseInt(dot.dataset.idx || 0);
                track.scrollTo({ left: idx * cardW, behavior: 'smooth' });
            });
        });

        // Drag-to-scroll (mouse)
        let isDragging = false, startX = 0, startSL = 0;
        track.addEventListener('mousedown', e => {
            isDragging = true; startX = e.pageX; startSL = track.scrollLeft;
            track.style.cursor = 'grabbing';
        });
        window.addEventListener('mousemove', e => {
            if (!isDragging) return;
            const delta = e.pageX - startX;
            track.scrollLeft = startSL - delta;
        });
        window.addEventListener('mouseup', () => {
            isDragging = false;
            track.style.cursor = 'grab';
        });

        // Touch drag
        let touchStartX = 0, touchStartSL = 0;
        track.addEventListener('touchstart', e => {
            touchStartX  = e.touches[0].clientX;
            touchStartSL = track.scrollLeft;
        }, { passive: true });
        track.addEventListener('touchmove', e => {
            const delta = touchStartX - e.touches[0].clientX;
            track.scrollLeft = touchStartSL + delta;
        }, { passive: true });

        // Auto scroll
        let autoScrollTimer = null;
        const startAutoScroll = () => {
            if (autoScrollTimer) clearInterval(autoScrollTimer);
            autoScrollTimer = setInterval(() => {
                const cardW = cards[0] ? cards[0].offsetWidth + 28 : 508;
                if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
                    track.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    track.scrollBy({ left: cardW, behavior: 'smooth' });
                }
            }, 3000);
        };
        const stopAutoScroll = () => {
            if (autoScrollTimer) clearInterval(autoScrollTimer);
        };

        startAutoScroll();
        track.addEventListener('mouseenter', stopAutoScroll);
        track.addEventListener('mouseleave', startAutoScroll);
        track.addEventListener('touchstart', stopAutoScroll, { passive: true });
        track.addEventListener('touchend', startAutoScroll, { passive: true });
    }

    // ================================================================
    // 10. 3D BUTTERFLY — slow sinusoidal scroll path with lerp smoothing
    // ================================================================
    const butterfly = document.getElementById('scroll-butterfly');
    let bTargetLeft = 50, bTargetTop = 20;
    let bCurLeft    = 50, bCurTop    = 20;
    let lastSecIdx  = -1;
    let lastPct     = 0;

    // Lerp helper
    const lerp = (a, b, t) => a + (b - a) * t;

    // Calculate target from scroll
    const calcBflyTarget = () => {
        const scrolled  = window.scrollY;
        const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
        const pct       = scrolled / maxScroll;
        // Very slow sinusoidal path — only 3 full swings across all 6 sections
        bTargetLeft = 50 + Math.sin(pct * Math.PI * 3) * 38;
        bTargetTop  = 10 + pct * 80;
        // Removed sparkle
        lastSecIdx = secIdx;
        lastPct    = pct;
    };

    // RAF loop for smooth lerp movement
    const animateBfly = () => {
        if (butterfly) {
            // Lerp factor 0.025 = very slow, smooth trailing movement
            bCurLeft = lerp(bCurLeft, bTargetLeft, 0.025);
            bCurTop  = lerp(bCurTop,  bTargetTop,  0.025);

            const dx     = bTargetLeft - bCurLeft;
            const scaleX = dx < -0.05 ? -1 : 1;
            // Slight tilt based on direction
            const tiltZ  = Math.max(-18, Math.min(18, dx * 1.2));

            butterfly.style.left      = `${bCurLeft}%`;
            butterfly.style.top       = `${bCurTop}vh`;
            // Don't override the CSS transition with inline transform —
            // let only the scale/tilt be inline
            butterfly.style.transform = `translate(-50%,-50%) scaleX(${scaleX}) rotate(${tiltZ}deg)`;

            // Wing flap speed: slow when barely moving, fast when traveling
            const speed  = Math.abs(dx);
            const flapMs = Math.round(Math.max(160, 420 - speed * 120));
            const wL = butterfly.querySelector('.wing-group-l');
            const wR = butterfly.querySelector('.wing-group-r');
            if (wL) wL.style.animationDuration = `${flapMs}ms`;
            if (wR) wR.style.animationDuration = `${flapMs}ms`;
        }
        requestAnimationFrame(animateBfly);
    };

    window.addEventListener('scroll', calcBflyTarget, { passive: true });
    calcBflyTarget();
    animateBfly(); // start the RAF loop

    // ================================================================
    // 11. SCROLL REVEAL
    // ================================================================
    const revEls = document.querySelectorAll('.service-card,.work-card,.stat-item,.pillar,.about-grid,.contact-grid,.section-heading,.meta-table,.interests-duo,.philosophy-quote');
    revEls.forEach((el, i) => {
        el.classList.add('reveal');
        el.style.transitionDelay = `${(i % 4) * 75}ms`;
    });
    const revObs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revObs.unobserve(e.target); } });
    }, { threshold: 0.10, rootMargin:'0px 0px -40px 0px' });
    revEls.forEach(el => revObs.observe(el));

    // ================================================================
    // 12. COUNTER ANIMATION
    // ================================================================
    const counters = document.querySelectorAll('.counter');
    const animCounter = (el) => {
        const target = parseInt(el.dataset.target, 10);
        const start  = performance.now();
        const tick   = (now) => {
            const t = Math.min((now - start) / 1800, 1);
            el.textContent = Math.floor((1 - Math.pow(1 - t, 3)) * target);
            if (t < 1) requestAnimationFrame(tick);
            else el.textContent = target;
        };
        requestAnimationFrame(tick);
    };
    const statObs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { animCounter(e.target); statObs.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(c => statObs.observe(c));

    // ================================================================
    // 13. CONTACT FORM
    // ================================================================
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const n = document.getElementById('cf-name');
            const em = document.getElementById('cf-email');
            const m  = document.getElementById('cf-message');
            const btn = document.getElementById('btn-send');
            const invalid = [n, em, m].filter(f => !f.value.trim());
            if (invalid.length) {
                invalid.forEach(f => { f.style.borderColor = '#e53935'; setTimeout(() => f.style.borderColor = '', 2000); });
                return;
            }
            btn.textContent = 'Sending…'; btn.disabled = true;
            playTick();
            setTimeout(() => {
                btn.textContent = 'Message Sent ✓';
                btn.style.background = '#28c840';
                btn.style.borderColor = '#28c840';
                playSparkle(); form.reset();
                setTimeout(() => { btn.textContent = 'Send Message'; btn.style.background = ''; btn.style.borderColor = ''; btn.disabled = false; }, 3200);
            }, 1200);
        });
    }

    // ================================================================
    // 14. SMOOTH SCROLL for anchor links
    // ================================================================
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const t = document.querySelector(a.getAttribute('href'));
            if (t) { e.preventDefault(); window.scrollTo({ top: t.offsetTop - (navbar ? navbar.offsetHeight : 70), behavior: 'smooth' }); }
        });
    });

    // ================================================================
    // 15. 3D MOUSE TILT — service cards, pillars, work cards
    // ================================================================
    const applyTilt = (selector, maxX, maxY, zDepth) => {
        document.querySelectorAll(selector).forEach(card => {
            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width  - 0.5) * maxX * 2;
                const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -maxY * 2;
                card.style.transform = `perspective(800px) rotateX(${y}deg) rotateY(${x}deg) translateZ(${zDepth}px) scale(1.02)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    };

    applyTilt('.service-card', 6,  5,  12);   // services: gentle tilt
    applyTilt('.pillar',       8,  6,  14);   // philosophy pillars
    applyTilt('.work-card',    10, 7,  18);   // project cards: more dramatic
    applyTilt('.stat-item',    4,  3,  6);    // stat boxes: subtle

});
