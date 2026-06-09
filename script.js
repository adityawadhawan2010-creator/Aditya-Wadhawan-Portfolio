document.addEventListener('DOMContentLoaded', () => {
  // --- Theme Toggler ---
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const body = document.body;

  // Check stored theme
  const savedTheme = localStorage.getItem('theme') || 'dark-theme';
  body.className = savedTheme;

  themeToggleBtn.addEventListener('click', () => {
    if (body.classList.contains('dark-theme')) {
      body.classList.remove('dark-theme');
      body.classList.add('light-theme');
      localStorage.setItem('theme', 'light-theme');
    } else {
      body.classList.remove('light-theme');
      body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark-theme');
    }
  });

  // --- Scroll Effects & Animations ---
  const header = document.getElementById('header');
  const reveals = document.querySelectorAll('.reveal');
  const navLinks = document.querySelectorAll('.nav-links a');

  // Shrink header on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Reveal elements on scroll & Update Active Nav Link
  const revealOnScroll = () => {
    const windowHeight = window.innerHeight;
    const revealPoint = 150;

    reveals.forEach(reveal => {
      const revealTop = reveal.getBoundingClientRect().top;
      if (revealTop < windowHeight - revealPoint) {
        reveal.classList.add('active');
      }
    });

    // Active link highlighting
    let current = '';
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop - varScrollPadding()) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  };

  const varScrollPadding = () => {
    return header.classList.contains('scrolled') ? 70 : 80;
  };

  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll(); // Trigger once on load

  // --- Stats Counter Animation ---
  const statsSection = document.querySelector('.stats-section');
  const statNumbers = document.querySelectorAll('.stat-number');
  let animated = false;

  const animateCounters = () => {
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'), 10);
      const suffix = stat.querySelector('.stat-suffix') ? stat.querySelector('.stat-suffix').outerHTML : '';
      let count = 0;
      const duration = 2000; // 2 seconds
      const speed = duration / target;
      
      const updateCount = () => {
        if (target <= 5) {
          // Slow increment for small numbers
          const step = () => {
            if (count < target) {
              count++;
              stat.innerHTML = count + suffix;
              setTimeout(step, 300);
            }
          }
          step();
        } else {
          // Standard animation for larger numbers
          const increment = Math.ceil(target / 50);
          const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
              clearInterval(timer);
              stat.innerHTML = target + suffix;
            } else {
              stat.innerHTML = count + suffix;
            }
          }, 30);
        }
      };
      
      updateCount();
    });
  };

  // Intersection Observer for Stats
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animateCounters();
          animated = true;
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    statsObserver.observe(statsSection);
  }

  // --- PDF Viewer Modal Logic ---
  const pdfModal = document.getElementById('pdfModal');
  const pdfFrame = document.getElementById('pdfFrame');
  const modalTitle = document.getElementById('modalTitle');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const pdfTriggers = document.querySelectorAll('.pdf-trigger');

  pdfTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const pdfFile = trigger.getAttribute('data-pdf');
      
      // Extract clean title from data-pdf
      let cleanTitle = pdfFile
        .replace('.pdf', '')
        .replace(/%20/g, ' ')
        .replace(/-/g, ' ')
        .replace(/_/g, ' ');
      
      modalTitle.textContent = cleanTitle;
      pdfFrame.src = encodeURI(pdfFile);
      pdfModal.classList.add('active');
      document.body.style.overflow = 'hidden'; // Lock background scroll
    });
  });

  const closeModal = () => {
    pdfModal.classList.remove('active');
    pdfFrame.src = '';
    document.body.style.overflow = ''; // Restore scroll
  };

  modalCloseBtn.addEventListener('click', closeModal);
  pdfModal.addEventListener('click', (e) => {
    if (e.target === pdfModal) {
      closeModal();
    }
  });

  // Close modal on ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pdfModal.classList.contains('active')) {
      closeModal();
    }
  });

  // --- Mobile Navigation Menu Toggle ---
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinksContainer = document.querySelector('.nav-links');

  if (mobileMenuBtn && navLinksContainer) {
    // Show button on mobile (handled by CSS, but ensure functionality is here)
    mobileMenuBtn.addEventListener('click', () => {
      const isExpanded = navLinksContainer.classList.toggle('mobile-active');
      if (isExpanded) {
        navLinksContainer.style.display = 'flex';
        navLinksContainer.style.flexDirection = 'column';
        navLinksContainer.style.position = 'absolute';
        navLinksContainer.style.top = varScrollPadding() + 'px';
        navLinksContainer.style.left = '0';
        navLinksContainer.style.width = '100%';
        navLinksContainer.style.background = 'var(--bg-secondary-solid)';
        navLinksContainer.style.padding = '20px';
        navLinksContainer.style.borderBottom = '1px solid var(--border-color)';
        navLinksContainer.style.boxShadow = '0 10px 20px rgba(0,0,0,0.15)';
      } else {
        navLinksContainer.style.display = '';
      }
    });

    // Close mobile menu on nav link click
    navLinksContainer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (navLinksContainer.classList.contains('mobile-active')) {
          navLinksContainer.classList.remove('mobile-active');
          navLinksContainer.style.display = '';
        }
      });
    });
  }

  // --- Interactive Canvas Background ---
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const particleCount = 80;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse coordinates
    let mouse = {
      x: null,
      y: null,
      radius: 120
    };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      init();
    });

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
        this.color = Math.random() > 0.5 ? 'rgba(59, 130, 246, 0.4)' : 'rgba(226, 183, 110, 0.4)';
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Bounce boundaries
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // Mouse interaction
        if (mouse.x !== null && mouse.y !== null) {
          const dx = this.x - mouse.x;
          const dy = this.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.x += (dx / dist) * force * 0.8;
            this.y += (dy / dist) * force * 0.8;
          }
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    function init() {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      const isLightTheme = document.body.classList.contains('light-theme');
      const lineColor = isLightTheme ? 'rgba(37, 99, 235, 0.04)' : 'rgba(59, 130, 246, 0.08)';

      particles.forEach((p, idx) => {
        p.update();
        
        // Links between particles
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = (110 - dist) / 110 * 0.8;
            ctx.stroke();
          }
        }

        // Connect near mouse
        if (mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = isLightTheme ? 'rgba(37, 99, 235, 0.06)' : 'rgba(226, 183, 110, 0.12)';
            ctx.lineWidth = (mouse.radius - dist) / mouse.radius * 0.8;
            ctx.stroke();
          }
        }

        p.draw();
      });

      requestAnimationFrame(animate);
    }

    init();
    animate();
  }

  // --- Antigravity Easter Egg: Press G to activate ---
  (function () {
    let active = false;
    let elements = [];
    let animFrame;

    document.addEventListener('keydown', function (e) {
      if (e.key.toLowerCase() === 'g' && !active) {
        active = true;
        launchAntigravity();
      }
    });

    function launchAntigravity() {
      // Grab all major visible elements
      document.querySelectorAll('*').forEach(el => {
        const style = window.getComputedStyle(el);
        if (
          el.offsetParent !== null &&
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          el.children.length === 0 &&
          el.getBoundingClientRect().height > 0
        ) {
          const rect = el.getBoundingClientRect();
          el.style.position = 'fixed';
          el.style.left = rect.left + 'px';
          el.style.top = rect.top + 'px';
          el.style.width = rect.width + 'px';
          el.style.margin = '0';
          el.style.zIndex = '9999';
          el.style.transition = 'none';
          elements.push({
            el,
            x: rect.left,
            y: rect.top,
            vx: (Math.random() - 0.5) * 6,
            vy: -(Math.random() * 10 + 5),
            rotate: 0,
            rotateV: (Math.random() - 0.5) * 8,
            gravity: 0.35
          });
        }
      });

      // Show hint
      const hint = document.createElement('div');
      hint.innerText = '🌀 Antigravity Mode — Press R to reset';
      hint.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.75);color:#fff;padding:10px 20px;border-radius:999px;font-family:sans-serif;font-size:14px;z-index:99999;pointer-events:none;';
      hint.id = 'ag-hint';
      document.body.appendChild(hint);

      document.addEventListener('keydown', function reset(e) {
        if (e.key.toLowerCase() === 'r') {
          cancelAnimationFrame(animFrame);
          elements.forEach(obj => {
            obj.el.style.position = '';
            obj.el.style.left = '';
            obj.el.style.top = '';
            obj.el.style.width = '';
            obj.el.style.transform = '';
            obj.el.style.margin = '';
            obj.el.style.zIndex = '';
          });
          elements = [];
          active = false;
          const h = document.getElementById('ag-hint');
          if (h) h.remove();
          document.removeEventListener('keydown', reset);
        }
      });

      animate();
    }

    function animate() {
      elements.forEach(obj => {
        obj.vy += obj.gravity;
        obj.x += obj.vx;
        obj.y += obj.vy;
        obj.rotate += obj.rotateV;

        // Bounce off sides
        if (obj.x < 0 || obj.x + obj.el.offsetWidth > window.innerWidth) {
          obj.vx *= -0.7;
          obj.x = Math.max(0, Math.min(obj.x, window.innerWidth - obj.el.offsetWidth));
        }
        // Bounce off bottom
        if (obj.y + obj.el.offsetHeight > window.innerHeight) {
          obj.vy *= -0.6;
          obj.y = window.innerHeight - obj.el.offsetHeight;
          obj.rotateV *= 0.8;
        }

        obj.el.style.left = obj.x + 'px';
        obj.el.style.top = obj.y + 'px';
        obj.el.style.transform = `rotate(${obj.rotate}deg)`;
      });
      animFrame = requestAnimationFrame(animate);
    }
  })();
});
