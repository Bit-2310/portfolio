/**
 * Pranava Upparlapalli Portfolio — Main JS
 * Handles: theme, nav, typing, scroll reveal, filters, form, modal, analytics
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ========== 0. HERO DNA CANVAS ANIMATION (FLAWLESS SINE-WAVE ENGINE) ==========
  class BrutalistDnaAnimation {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      
      // Bind methods
      this.resize = this.resize.bind(this);
      this.animate = this.animate.bind(this);
      
      window.addEventListener('resize', this.resize);
      this.resize();
      
      this.time = 0;
      // Beautiful Neo-Brutalist palette
      this.colors = ['#ff6b6b', '#2ec4b6', '#fbbf24', '#a3e635'];
      
      this.animate();
    }
    
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const rect = this.canvas.getBoundingClientRect();
      this.width = rect.width;
      this.height = rect.height;
      
      // Ensure crisp rendering on all displays
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.ctx.scale(dpr, dpr);
    }
    
    animate() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.time += 0.006; // Smooth, peaceful speed
      
      const isDark = document.documentElement.classList.contains('dark');
      const strokeColor = isDark ? '#ffffff' : '#1a1a2e';
      const rungColor = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(26,26,46,0.6)';
      
      // Positioning configuration
      const centerX = window.innerWidth < 1024 ? this.width / 2 : this.width * 0.75;
      const amplitude = Math.min(this.width * 0.2, 120); 
      const frequency = 0.008; // Wave tightness
      
      const numRungs = window.innerWidth < 768 ? 20 : 36;
      const spacing = this.height / numRungs;
      
      this.ctx.lineWidth = 3;
      this.ctx.strokeStyle = strokeColor;
      
      // Calculate all points for this frame
      let points = [];
      for(let i = 0; i <= numRungs; i++) {
        const y = i * spacing;
        // Strand 1
        const x1 = centerX + Math.sin(y * frequency + this.time) * amplitude;
        const z1 = Math.cos(y * frequency + this.time);
        
        // Strand 2 (Offset by PI)
        const x2 = centerX + Math.sin(y * frequency + this.time + Math.PI) * amplitude;
        const z2 = Math.cos(y * frequency + this.time + Math.PI);
        
        points.push({ y, x1, z1, x2, z2, index: i });
      }

      // Draw Rungs
      this.ctx.beginPath();
      for(let i = 0; i < points.length; i++) {
        this.ctx.moveTo(points[i].x1, points[i].y);
        this.ctx.lineTo(points[i].x2, points[i].y);
      }
      this.ctx.strokeStyle = rungColor;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      // Draw Backbones (Continuous Lines)
      this.ctx.beginPath();
      this.ctx.moveTo(points[0].x1, points[0].y);
      for(let i = 1; i < points.length; i++) this.ctx.lineTo(points[i].x1, points[i].y);
      this.ctx.strokeStyle = strokeColor;
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(points[0].x2, points[0].y);
      for(let i = 1; i < points.length; i++) this.ctx.lineTo(points[i].x2, points[i].y);
      this.ctx.strokeStyle = strokeColor;
      this.ctx.stroke();

      // Draw Square Nodes
      // We sort nodes by Z so strings crossing in front are drawn last to simulate pure mathematical depth
      let allNodes = [];
      for(let i = 0; i < points.length; i++) {
        allNodes.push({ x: points[i].x1, y: points[i].y, z: points[i].z1, color: this.colors[i % 4] });
        allNodes.push({ x: points[i].x2, y: points[i].y, z: points[i].z2, color: this.colors[(i + 2) % 4] });
      }
      allNodes.sort((a,b) => a.z - b.z);

      for(let i = 0; i < allNodes.length; i++) {
        const node = allNodes[i];
        // Flat orthographic sizing — true brutalism doesn't use fake camera perspective
        const size = 10; 
        const r = size / 2;
        
        this.ctx.fillStyle = node.color;
        this.ctx.fillRect(node.x - r, node.y - r, size, size);
        this.ctx.strokeRect(node.x - r, node.y - r, size, size);
      }
      
      requestAnimationFrame(this.animate);
    }
  }
  new BrutalistDnaAnimation('hero-canvas');


  // ========== 1. THEME TOGGLE ==========
  const themeToggle = document.getElementById('theme-toggle');
  const applyTheme = (isDark) => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  };

  themeToggle?.addEventListener('click', () => {
    applyTheme(!document.documentElement.classList.contains('dark'));
  });

  // ========== 2. MOBILE MENU ==========
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      const isActive = navLinks.classList.toggle('active');
      mobileToggle.classList.toggle('active');
      mobileToggle.setAttribute('aria-expanded', String(isActive));
      document.body.style.overflow = isActive ? 'hidden' : '';
    });

    // Close on nav link click
    navLinks.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        mobileToggle.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        mobileToggle.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // ========== 3. AUTO-HIDE NAV ON SCROLL ==========
  const nav = document.getElementById('main-nav');
  let lastScroll = 0;
  let scrollTimeout;

  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      const currentScroll = window.pageYOffset;
      if (currentScroll <= 80) {
        nav.classList.remove('hidden');
        nav.classList.remove('scrolled');
      } else if (currentScroll > lastScroll && currentScroll > 80) {
        nav.classList.add('hidden');
      } else {
        nav.classList.remove('hidden');
        nav.classList.add('scrolled');
      }
      lastScroll = currentScroll;
    }, 50);
  }, { passive: true });

  // ========== 4. (Removed dead typing effect code) ==========

  // ========== 5. SCROLL REVEAL ==========
  const scrollReveal = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed', 'is-visible');
        scrollReveal.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .reveal-on-scroll, .section-title, .section-subtitle, .section-divider').forEach(el => {
    scrollReveal.observe(el);
  });


  // ========== 6. ACTIVE NAV HIGHLIGHT ==========
  const navLinksList = document.querySelectorAll('.nav-link[href^="#"]');
  const sections = document.querySelectorAll('main section[id]');

  const navHighlightObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinksList.forEach(l => l.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
        activeLink?.classList.add('active');
      }
    });
  }, { rootMargin: '-50% 0px -50% 0px' });

  sections.forEach(section => navHighlightObserver.observe(section));

  // ========== 7. SCROLL TO TOP ==========
  const scrollTopBtn = document.getElementById('scrollTop');
  window.addEventListener('scroll', () => {
    scrollTopBtn?.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ========== 8. PROJECT FILTERS ==========
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.classList.remove('hidden');
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          void card.offsetWidth;
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.classList.add('hidden');
        }
      });

      trackEvent('project_filter', 'engagement', filter);
    });
  });

  // ========== 9. CONTACT FORM VALIDATION ==========
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const submitBtn = document.getElementById('submitBtn');
  const formMessage = document.getElementById('formMessage');

  const showError = (input, errorId, msg) => {
    input.classList.add('input-error');
    const el = document.getElementById(errorId);
    if (el) { el.textContent = msg; el.classList.add('show'); }
  };

  const clearError = (input, errorId) => {
    input.classList.remove('input-error');
    const el = document.getElementById(errorId);
    if (el) el.classList.remove('show');
  };

  const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  [nameInput, emailInput, messageInput].forEach(input => {
    input?.addEventListener('input', () => {
      clearError(input, input.id + 'Error');
      formMessage.className = 'form-message';
    });
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;
    formMessage.className = 'form-message';

    if (!nameInput.value.trim()) { showError(nameInput, 'nameError', 'Please enter your name'); valid = false; }
    else clearError(nameInput, 'nameError');

    if (!emailInput.value.trim()) { showError(emailInput, 'emailError', 'Please enter your email'); valid = false; }
    else if (!isValidEmail(emailInput.value.trim())) { showError(emailInput, 'emailError', 'Please enter a valid email'); valid = false; }
    else clearError(emailInput, 'emailError');

    if (!messageInput.value.trim()) { showError(messageInput, 'messageError', 'Please enter a message'); valid = false; }
    else if (messageInput.value.trim().length < 10) { showError(messageInput, 'messageError', 'Message must be at least 10 characters'); valid = false; }
    else clearError(messageInput, 'messageError');

    if (!valid) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        formMessage.textContent = '✓ Message sent! I\'ll get back to you soon.';
        formMessage.className = 'form-message success';
        form.reset();
        trackEvent('contact_success', 'contact');
      } else {
        throw new Error('Failed');
      }
    } catch {
      formMessage.textContent = '✗ Something went wrong. Please try again or email me directly.';
      formMessage.className = 'form-message error';
      trackEvent('contact_error', 'contact');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });

  // ========== 10. RESUME & CERT PREVIEW MODAL ==========
  const modal = document.getElementById('previewModal');
  const modalBody = document.getElementById('modalBody');
  const modalTitle = document.getElementById('modalTitle');
  const closeModalBtn = document.getElementById('closeModal');
  const previewBtn = document.getElementById('previewResume');

  const openModal = (type, src, title) => {
    modalTitle.textContent = title;
    if (type === 'pdf') {
      modalBody.innerHTML = `<iframe src="${src}" title="${title}" style="width:100%;height:70vh;border:none;border-radius:8px;"></iframe>`;
    } else {
      modalBody.innerHTML = `<img src="${src}" alt="${title}"/>`;
    }
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => { modalBody.innerHTML = ''; }, 300);
  };

  previewBtn?.addEventListener('click', () => {
    openModal('pdf', 'assets/Pranava_Upparlapalli_Bioinformatics_Analyst.pdf', 'Resume Preview');
    trackEvent('resume_preview', 'engagement');
  });

  // Certificate logo clicks
  document.querySelectorAll('.cert-logo').forEach(img => {
    img.addEventListener('click', (e) => {
      e.preventDefault();
      const title = img.getAttribute('data-cert-title') || 'Certificate';
      openModal('image', img.getAttribute('src'), title);
      trackEvent('certificate_preview', 'engagement', title);
    });
  });

  closeModalBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('active')) closeModal();
  });

  // ========== 11. ANALYTICS ==========
  const trackEvent = (name, category, label = '') => {
    if (typeof gtag === 'function') {
      gtag('event', name, { event_category: category, event_label: label });
    }
  };

  // Track resume downloads
  document.querySelectorAll('a[href$=".pdf"][download]').forEach(link => {
    link.addEventListener('click', () => trackEvent('resume_download', 'engagement'));
  });

  // Track project clicks
  document.querySelectorAll('.project-link').forEach(el => {
    el.addEventListener('click', () => {
      const name = el.closest('.project-card')?.querySelector('h3')?.textContent.trim() || '';
      trackEvent('project_click', 'engagement', name);
    });
  });

  // Track external links
  document.querySelectorAll('a[target="_blank"]').forEach(link => {
    link.addEventListener('click', () => {
      let type = 'external';
      if (link.href.includes('linkedin.com')) type = 'LinkedIn';
      else if (link.href.includes('github.com')) type = 'GitHub';
      trackEvent('external_link', 'engagement', type);
    });
  });

  // Scroll depth
  let maxScroll = 0;
  const milestones = {};
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    if (pct > maxScroll) {
      maxScroll = pct;
      [25, 50, 75, 100].forEach(m => {
        if (pct >= m && !milestones[m]) {
          milestones[m] = true;
          trackEvent('scroll_depth', 'engagement', `${m}%`);
        }
      });
    }
  }, { passive: true });

  // (Scroll reveal is handled by unified observer above in section 5)

  // ========== STAT COUNTER ANIMATION ==========
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const text = el.textContent.trim();
        const hasPlus = text.includes('+');
        const hasK = text.includes('K');
        const numStr = text.replace(/[^0-9.]/g, '');
        const target = parseFloat(numStr);
        if (isNaN(target)) return;

        const duration = 1500;
        const start = performance.now();

        const animate = (now) => {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
          const current = Math.round(eased * target);

          let display = hasK ? current + 'K' : current.toLocaleString();
          if (hasPlus) display += '+';
          el.textContent = display;

          if (progress < 1) requestAnimationFrame(animate);
        };

        el.textContent = hasK ? '0K' : '0';
        requestAnimationFrame(animate);
        statObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number').forEach(el => statObserver.observe(el));

  // ========== 12. SCROLL PROGRESS BAR ==========
  const progressBar = document.getElementById('scroll-progress-bar');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? (scrollTop / docH) * 100 : 0;
      progressBar.style.width = pct + '%';
    }, { passive: true });
  }

  // ========== 13. HERO TYPEWRITER — CYCLING SPECIALIZATIONS ==========
  const typingEl = document.getElementById('hero-typing-text');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  if (typingEl) {
    const specializations = [
      'Spatial Transcriptomics Pipeline Architect',
      'Nextflow / nf-core Engineer',
      'Single-Cell Analysis Specialist',
      'Machine Learning for Genomics',
      'HPC & Cloud Scale Data Engineering',
      'Reproducible Omics Workflow Designer',
    ];

    if (prefersReducedMotion) {
      // Static fallback for reduced-motion users
      typingEl.textContent = specializations[0];
    } else {
      let specIdx = 0;
      let charIdx = 0;
      let isDeleting = false;
      const TYPE_SPEED = 55;
      const DELETE_SPEED = 28;
      const PAUSE_FULL = 2200;
      const PAUSE_EMPTY = 400;

      function typeLoop() {
        const current = specializations[specIdx];
        if (isDeleting) {
          typingEl.textContent = current.substring(0, charIdx - 1);
          charIdx--;
          if (charIdx === 0) {
            isDeleting = false;
            specIdx = (specIdx + 1) % specializations.length;
            setTimeout(typeLoop, PAUSE_EMPTY);
            return;
          }
          setTimeout(typeLoop, DELETE_SPEED);
        } else {
          typingEl.textContent = current.substring(0, charIdx + 1);
          charIdx++;
          if (charIdx === current.length) {
            isDeleting = true;
            setTimeout(typeLoop, PAUSE_FULL);
            return;
          }
          setTimeout(typeLoop, TYPE_SPEED);
        }
      }
      setTimeout(typeLoop, 800);
    }
  }

  // ========== 14. 3D CARD TILT ON HOVER — Desktop only ==========
  if (!isTouchDevice && !prefersReducedMotion) {
    const tiltCards = document.querySelectorAll(
      '.glass-card.case-study, .glass-card.skill-card, .glass-card.compact-project, .glass-card.impact-card, .glass-card.contact-info-card'
    );

    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotateX = ((y - cy) / cy) * -6;
        const rotateY = ((x - cx) / cx) * 6;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
        card.style.transition = 'transform 0.08s linear, box-shadow 0.15s ease';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.4s ease, box-shadow 0.4s ease';
      });
    });
  }

  // ========== 15. MAGNETIC BUTTON EFFECT — Desktop only ==========
  if (!isTouchDevice && !prefersReducedMotion) {
    const magneticBtns = document.querySelectorAll('.btn-primary, .btn-outline, .contact-submit');
    const MAGNET_RADIUS = 80;
    const MAGNET_PULL = 0.35;

    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAGNET_RADIUS) {
          const tx = dx * MAGNET_PULL;
          const ty = dy * MAGNET_PULL;
          btn.style.transform = `translate(${tx}px, ${ty}px)`;
          btn.style.transition = 'transform 0.15s ease';
        }
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
        btn.style.transition = 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)';
      });
    });
  }

  // ========== 16. PERIODIC MICRO-GLITCH ON HERO NAME ==========
  const heroPosterText = document.querySelector('.hero-poster-text');
  if (heroPosterText && !prefersReducedMotion) {
    // Set data-text from the visible text content so CSS pseudo-elements can use it
    heroPosterText.setAttribute('data-text', heroPosterText.textContent.trim());
    setInterval(() => {
      heroPosterText.classList.add('glitch-active');
      setTimeout(() => heroPosterText.classList.remove('glitch-active'), 520);
    }, 9000);
  }

});
