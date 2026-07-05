'use strict';

/* =====================================================
   1. Particle Animation (Canvas)
   ===================================================== */
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouseX = 0;
let mouseY = 0;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createParticle() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 2.5 + 0.5,
    speedX: (Math.random() - 0.5) * 0.6,
    speedY: (Math.random() - 0.5) * 0.6,
    opacity: Math.random() * 0.4 + 0.1,
    pulse: Math.random() * Math.PI * 2,
  };
}

function initParticles() {
  const count = Math.min(Math.floor((canvas.width * canvas.height) / 10000), 100);
  particles = Array.from({ length: count }, createParticle);
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    p.pulse += 0.02;
    p.x += p.speedX;
    p.y += p.speedY;

    // Wrap around edges
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;

    // Mouse interaction
    const dx = mouseX - p.x;
    const dy = mouseY - p.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 150) {
      p.x -= dx * 0.005;
      p.y -= dy * 0.005;
    }

    const opacity = p.opacity + Math.sin(p.pulse) * 0.1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(108, 99, 255, ${Math.max(0, opacity)})`;
    ctx.fill();
  });

  // Draw connections
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(108, 99, 255, ${0.06 * (1 - dist / 120)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(drawParticles);
}

function animateParticles() {
  resizeCanvas();
  initParticles();
  drawParticles();
}

// Track mouse for particle interaction
document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

window.addEventListener('resize', resizeCanvas);

/* =====================================================
   2. Typewriter Effect
   ===================================================== */
const typewriterEl = document.getElementById('typewriter');
const words = ['Web Apps', 'APIs', 'User Experiences', 'Startups'];

function typeWriter() {
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let isPaused = false;

  function tick() {
    if (isPaused) {
      isPaused = false;
      setTimeout(tick, 2000);
      return;
    }

    const currentWord = words[wordIndex];

    if (isDeleting) {
      typewriterEl.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typewriterEl.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    if (!isDeleting && charIndex === currentWord.length) {
      isPaused = true;
      isDeleting = true;
      setTimeout(tick, 2500);
      return;
    }

    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
    }

    const speed = isDeleting ? 40 : 80;
    setTimeout(tick, speed);
  }

  // Initial delay then start
  setTimeout(tick, 500);
}

/* =====================================================
   3. Intersection Observer (Scroll Reveal)
   ===================================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');

          // If this is a skill bar, animate it
          const progress = entry.target.querySelector('.skill-progress');
          if (progress) {
            animateSkillBar(progress);
          }

          // If this is a stat, animate it
          const statNumbers = entry.target.querySelectorAll('.stat-number');
          statNumbers.forEach(animateCounter);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* =====================================================
   4. Skill Bar Animation
   ===================================================== */
function animateSkillBar(bar) {
  const target = parseInt(bar.dataset.progress, 10);
  bar.style.width = target + '%';
}

/* =====================================================
   5. Counter Animation
   ===================================================== */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  if (el.dataset.animated) return;
  el.dataset.animated = true;

  let current = 0;
  const increment = Math.ceil(target / 60);
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current + (target > 10 ? '+' : '');
  }, 25);
}

/* =====================================================
   6. Project Filtering
   ===================================================== */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      projectCards.forEach((card, index) => {
        const category = card.dataset.category;

        if (filter === 'all' || filter === category) {
          card.classList.remove('hidden');
          // Stagger animation
          card.style.animation = 'none';
          card.offsetHeight; // trigger reflow
          card.style.animation = `cardIn 0.5s ease ${index * 0.08}s forwards`;
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* =====================================================
   7. Navigation
   ===================================================== */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const backToTop = document.getElementById('backToTop');

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
  });

  // Close menu on link click
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Scroll events
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // Navbar shadow
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Back to top visibility
    if (scrollY > 500) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }

    // Active nav link based on scroll position
    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      const sectionBottom = sectionTop + section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionBottom) {
        navLinks.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });

    lastScroll = scrollY;
  });

  // Back to top click
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* =====================================================
   8. Contact Form
   ===================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.innerHTML;

    submitBtn.innerHTML = '<span>Sending...</span><i class="fas fa-spinner fa-spin"></i>';
    submitBtn.disabled = true;

    // Simulate sending
    setTimeout(() => {
      submitBtn.innerHTML = '<span>Message Sent!</span><i class="fas fa-check"></i>';
      submitBtn.style.background = 'linear-gradient(135deg, #00d4aa, #6c63ff)';

      setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        submitBtn.style.background = '';
        form.reset();
      }, 3000);
    }, 1500);
  });
}

/* =====================================================
   Initialize Everything on DOM Ready
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  animateParticles();
  typeWriter();
  initNavigation();
  initScrollReveal();
  initProjectFilters();
  initContactForm();
});
