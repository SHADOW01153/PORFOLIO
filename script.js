// ── Navbar scroll effect ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ── Mobile Menu ──
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');

menuToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    // Animate hamburger → X
    menuToggle.classList.toggle('active', isOpen);
});

document.querySelectorAll('.mob-link').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        menuToggle.classList.remove('active');
    });
});

// ── Custom Cursor ──
const cursor     = document.getElementById('cursor');
const follower   = document.getElementById('cursorFollower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;
let isHovering = false;

document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
});

// Hide cursor when leaving window
document.addEventListener('mouseleave', () => {
    cursor.style.opacity    = '0';
    follower.style.opacity  = '0';
});
document.addEventListener('mouseenter', () => {
    cursor.style.opacity    = '1';
    follower.style.opacity  = isHovering ? '0.5' : '1';
});

function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
}
animateFollower();

// Grow cursor on hover — extended selector list
document.querySelectorAll('a, button, .skill-chip, .stat-card, .edu-card, .project-img-wrap').forEach(el => {
    el.addEventListener('mouseenter', () => {
        isHovering = true;
        cursor.style.transform  = 'translate(-50%,-50%) scale(2.2)';
        follower.style.width    = '60px';
        follower.style.height   = '60px';
        follower.style.opacity  = '0.5';
        follower.style.borderColor = 'rgba(0,229,255,0.6)';
    });
    el.addEventListener('mouseleave', () => {
        isHovering = false;
        cursor.style.transform  = 'translate(-50%,-50%) scale(1)';
        follower.style.width    = '36px';
        follower.style.height   = '36px';
        follower.style.opacity  = '1';
        follower.style.borderColor = 'rgba(0,229,255,0.35)';
    });
});

// ── Particle Canvas ──
const canvas = document.getElementById('particleCanvas');
const ctx    = canvas.getContext('2d');
let particles = [];
let mouse = { x: null, y: null };

// Track mouse for particle repulsion
canvas.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});
canvas.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
});

function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
});

class Particle {
    constructor() {
        this.reset();
    }
    reset() {
        this.x      = Math.random() * canvas.width;
        this.y      = Math.random() * canvas.height;
        this.size   = Math.random() * 1.8 + 0.4;
        this.speedX = (Math.random() - 0.5) * 0.45;
        this.speedY = (Math.random() - 0.5) * 0.45;
        this.baseX  = this.x;
        this.baseY  = this.y;
        this.alpha  = Math.random() * 0.55 + 0.1;
        this.decay  = Math.random() * 0.002 + 0.0008;
        this.hue    = Math.random() > 0.5 ? '185, 229, 255' : '180, 160, 255';
    }
    update() {
        // Mouse repulsion
        if (mouse.x !== null) {
            const dx   = this.x - mouse.x;
            const dy   = this.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const repulseRadius = 80;
            if (dist < repulseRadius) {
                const force = (repulseRadius - dist) / repulseRadius;
                this.x += (dx / dist) * force * 1.8;
                this.y += (dy / dist) * force * 1.8;
            }
        }

        this.x     += this.speedX;
        this.y     += this.speedY;
        this.alpha -= this.decay;

        // Wrap around edges instead of resetting
        if (this.x < 0)               this.x = canvas.width;
        if (this.x > canvas.width)    this.x = 0;
        if (this.y < 0)               this.y = canvas.height;
        if (this.y > canvas.height)   this.y = 0;

        if (this.alpha <= 0) {
            this.alpha = Math.random() * 0.55 + 0.1;
            this.decay = Math.random() * 0.002 + 0.0008;
        }
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.hue}, ${this.alpha})`;
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    const count = Math.min(140, Math.floor((canvas.width * canvas.height) / 8000));
    for (let i = 0; i < count; i++) {
        const p = new Particle();
        p.alpha = Math.random();
        particles.push(p);
    }
}

// Draw connecting lines between close particles
function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx   = particles[i].x - particles[j].x;
            const dy   = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 110) {
                const alpha = (1 - dist / 110) * 0.14;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
                ctx.lineWidth   = 0.5;
                ctx.stroke();
            }
        }
    }
}

let animFrameId;
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animFrameId = requestAnimationFrame(animate);
}

// Pause animation when tab is hidden (performance)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        cancelAnimationFrame(animFrameId);
    } else {
        animate();
    }
});

initParticles();
animate();

// ── Smooth scroll for all internal links ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ── Scroll Reveal ──
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, parseInt(entry.target.dataset.delay) || 0);
            // unobserve after reveal for performance
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

reveals.forEach(el => revealObserver.observe(el));

// ── Active nav link highlight ──
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => link.classList.remove('active'));
            const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
            if (active) active.classList.add('active');
        }
    });
}, { threshold: 0.35 });

sections.forEach(s => sectionObserver.observe(s));

// ── Typing effect for hero subtitle ──
(function setupTypingEffect() {
    const el = document.querySelector('.hero-sub');
    if (!el) return;

    const phrases = [
        'BSIT Student & Aspiring Developer',
        'Front-End Enthusiast',
        'Problem Solver & Builder',
        'Open to Opportunities',
    ];

    let phraseIdx = 0;
    let charIdx   = 0;
    let deleting  = false;

    // Wait for hero animation to settle before starting
    setTimeout(() => {
        el.textContent = '';
        el.style.borderRight = '2px solid var(--primary)';
        el.style.paddingRight = '4px';
        tick();
    }, 1800);

    function tick() {
        const current = phrases[phraseIdx];

        if (!deleting) {
            charIdx++;
            el.textContent = current.slice(0, charIdx);
            if (charIdx === current.length) {
                deleting = true;
                setTimeout(tick, 2200);
                return;
            }
        } else {
            charIdx--;
            el.textContent = current.slice(0, charIdx);
            if (charIdx === 0) {
                deleting  = false;
                phraseIdx = (phraseIdx + 1) % phrases.length;
                setTimeout(tick, 400);
                return;
            }
        }

        setTimeout(tick, deleting ? 45 : 80);
    }
})();

// ── Skill chip tilt on hover ──
document.querySelectorAll('.skill-chip').forEach(chip => {
    chip.addEventListener('mousemove', e => {
        const rect  = chip.getBoundingClientRect();
        const cx    = rect.left + rect.width  / 2;
        const cy    = rect.top  + rect.height / 2;
        const dx    = (e.clientX - cx) / (rect.width  / 2);
        const dy    = (e.clientY - cy) / (rect.height / 2);
        chip.style.transform = `perspective(400px) rotateX(${-dy * 8}deg) rotateY(${dx * 8}deg) scale(1.05)`;
    });
    chip.addEventListener('mouseleave', () => {
        chip.style.transform = '';
    });
});

// ── Project card parallax on mouse move ──
document.querySelectorAll('.project-item').forEach(item => {
    const img = item.querySelector('.project-img');
    if (!img) return;

    item.addEventListener('mousemove', e => {
        const rect = item.getBoundingClientRect();
        const xRel = (e.clientX - rect.left) / rect.width  - 0.5;
        const yRel = (e.clientY - rect.top)  / rect.height - 0.5;
        img.style.transform = `scale(1.04) rotateY(${xRel * 6}deg) rotateX(${-yRel * 6}deg)`;
    });
    item.addEventListener('mouseleave', () => {
        img.style.transform = '';
    });
});

// ── Scroll progress bar ──
(function createScrollProgress() {
    const bar = document.createElement('div');
    bar.id = 'scrollProgress';
    Object.assign(bar.style, {
        position:   'fixed',
        top:        '0',
        left:       '0',
        height:     '2px',
        width:      '0%',
        background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
        zIndex:     '9998',
        transition: 'width 0.1s linear',
        pointerEvents: 'none',
    });
    document.body.prepend(bar);

    window.addEventListener('scroll', () => {
        const scrollTop  = window.scrollY;
        const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width  = (scrollTop / docHeight * 100).toFixed(1) + '%';
    });
})();

// ── "Back to top" button ──
(function createBackToTop() {
    const btn = document.createElement('button');
    btn.id = 'backToTop';
    btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    btn.setAttribute('aria-label', 'Back to top');
    Object.assign(btn.style, {
        position:       'fixed',
        bottom:         '2rem',
        right:          '2rem',
        width:          '44px',
        height:         '44px',
        borderRadius:   '50%',
        background:     'rgba(0,229,255,0.1)',
        border:         '1px solid rgba(0,229,255,0.3)',
        color:          'var(--primary)',
        fontSize:       '0.9rem',
        cursor:         'pointer',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        zIndex:         '900',
        opacity:        '0',
        transform:      'translateY(20px)',
        transition:     'opacity 0.4s, transform 0.4s, background 0.3s',
        pointerEvents:  'none',
    });
    document.body.appendChild(btn);

    window.addEventListener('scroll', () => {
        const show = window.scrollY > 400;
        btn.style.opacity      = show ? '1' : '0';
        btn.style.transform    = show ? 'translateY(0)' : 'translateY(20px)';
        btn.style.pointerEvents = show ? 'auto' : 'none';
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    btn.addEventListener('mouseenter', () => {
        btn.style.background = 'rgba(0,229,255,0.18)';
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.background = 'rgba(0,229,255,0.1)';
    });
})();

// ── Glitch effect on logo hover ──
(function logoGlitch() {
    const logo = document.querySelector('.logo');
    if (!logo) return;

    let glitchTimeout;
    logo.addEventListener('mouseenter', () => {
        logo.classList.add('glitch');
        clearTimeout(glitchTimeout);
        glitchTimeout = setTimeout(() => logo.classList.remove('glitch'), 600);
    });
})();

// ── Edu card entrance highlight ──
document.querySelectorAll('.edu-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.borderColor = 'rgba(0,229,255,0.25)';
        card.style.background  = 'rgba(0,229,255,0.04)';
    });
    card.addEventListener('mouseleave', () => {
        card.style.borderColor = '';
        card.style.background  = '';
    });
});

// ── Easter egg: Konami code ──
(function konamiCode() {
    const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    let idx = 0;
    document.addEventListener('keydown', e => {
        if (e.key === code[idx]) {
            idx++;
            if (idx === code.length) {
                idx = 0;
                document.body.style.filter = 'hue-rotate(180deg)';
                setTimeout(() => document.body.style.filter = '', 2000);
            }
        } else {
            idx = 0;
        }
    });
})();