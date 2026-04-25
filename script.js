/* ===========================
   SCRIPT.JS — Manchester United
=========================== */

// ===== Custom Cursor =====
document.addEventListener('mousemove', (e) => {
  document.body.style.setProperty('--cx', e.clientX + 'px');
  document.body.style.setProperty('--cy', e.clientY + 'px');
});

// Scale cursor on interactive elements
const interactables = document.querySelectorAll('a, button, .card, .news-item, .features-list li, .player-card');
interactables.forEach(el => {
  el.addEventListener('mouseenter', () => {
    document.body.style.setProperty('--cursor-scale', '2.5');
    document.body.style.transform = 'scale(2.5)';
  });
  el.addEventListener('mouseleave', () => {
    document.body.style.setProperty('--cursor-scale', '1');
  });
});

// ===== Navbar Scroll Effect =====
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

// ===== Hamburger Menu =====
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');

menuToggle.addEventListener('click', () => {
  menuToggle.classList.toggle('open');
  navMenu.classList.toggle('open');
});

// Close menu on nav link click
navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menuToggle.classList.remove('open');
    navMenu.classList.remove('open');
  });
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    menuToggle.classList.remove('open');
    navMenu.classList.remove('open');
  }
});

// ===== Scroll Reveal =====
const revealEls = document.querySelectorAll(
  '.features-list li, .card, .news-item, .split-text, .player-card, .news-stack, .band-logo, .stat, .cards-header, .features-text, .features-visual, .section-eyebrow'
);

revealEls.forEach(el => {
  el.classList.add('reveal');
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, 80);
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

revealEls.forEach(el => observer.observe(el));

// ===== Staggered reveal for grouped items =====
function staggerGroup(selector, delayStep = 100) {
  const items = document.querySelectorAll(selector);
  const groupObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const siblings = entry.target.parentElement.querySelectorAll(selector.split(' ').pop());
        siblings.forEach((sib, i) => {
          setTimeout(() => sib.classList.add('visible'), i * delayStep);
        });
        groupObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  items.forEach(el => groupObserver.observe(el));
}

staggerGroup('.features-list li', 120);
staggerGroup('.card', 150);
staggerGroup('.news-item', 100);
staggerGroup('.band-logo', 80);

// ===== Animated stat counters =====
function animateCounter(el, target, duration = 1500) {
  const isK = target.toString().includes('K');
  const numTarget = isK ? parseInt(target) * 1000 : parseInt(target);
  let start = null;

  function step(timestamp) {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * numTarget);

    if (isK) {
      el.textContent = (current / 1000).toFixed(0) + 'K';
    } else {
      el.textContent = current;
    }

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = target;
    }
  }

  requestAnimationFrame(step);
}

const statNums = document.querySelectorAll('.stat-num');
let statsAnimated = false;

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !statsAnimated) {
      statsAnimated = true;
      statNums.forEach(el => {
        const target = el.textContent.trim();
        el.textContent = '0';
        animateCounter(el, target);
      });
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statObserver.observe(heroStats);

// ===== Parallax Hero Background =====
const heroSection = document.querySelector('.hero');

window.addEventListener('scroll', () => {
  const scrolled = window.scrollY;
  if (scrolled < window.innerHeight && heroSection) {
    const stripe = heroSection.querySelector('.hero-stripe');
    if (stripe) {
      stripe.style.transform = `translateY(${scrolled * 0.15}px)`;
    }
  }
}, { passive: true });

// ===== Active nav highlight on scroll =====
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('#nav-menu a[href^="#"]');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + current) {
      link.classList.add('active');
    }
  });
}, { passive: true });

// ===== Ticket card hover ripple =====
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(218,33,40,0.08) 0%, var(--black-3) 60%)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.background = '';
  });
});

// ===== Horizontal marquee for band logos on mobile =====
function initMarquee() {
  const bandLogos = document.querySelector('.band-logos');
  if (!bandLogos || window.innerWidth > 640) return;

  const items = [...bandLogos.children];
  items.forEach(item => {
    const clone = item.cloneNode(true);
    bandLogos.appendChild(clone);
  });

  let offset = 0;
  function tick() {
    offset -= 0.5;
    if (Math.abs(offset) >= bandLogos.scrollWidth / 2) {
      offset = 0;
    }
    bandLogos.style.transform = `translateX(${offset}px)`;
    requestAnimationFrame(tick);
  }

  bandLogos.style.display = 'flex';
  bandLogos.style.whiteSpace = 'nowrap';
  bandLogos.style.overflow = 'hidden';
  tick();
}

initMarquee();

// ===== Keyboard accessibility for hamburger =====
menuToggle.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    menuToggle.click();
  }
});

// ===== Console Easter Egg =====
console.log('%c Manchester United FC ', 'background: #DA2128; color: #fff; font-size: 18px; font-weight: bold; padding: 8px 16px;');
console.log('%c Theatre of Dreams ', 'color: #DA2128; font-size: 13px;');
console.log('Glory Glory Man United 🔴');