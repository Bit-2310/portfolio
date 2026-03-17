/**
 * Pranava Upparlapalli Portfolio — Main JS
 * Handles: theme, nav, typing, scroll reveal, filters, form, modal, analytics
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ========== 0. HERO DNA CANVAS ANIMATION ==========
  class DnaAnimation {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      
      window.addEventListener('resize', () => this.resize());
      this.resize();
      
      this.phase = 0;
      this.numNodes = 30; // Number of base pairs
      this.color1 = '#ff6b6b'; // coral
      this.color2 = '#4ecdc4'; // teal
      
      this.animate();
    }
    
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const rect = this.canvas.getBoundingClientRect();
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.ctx.scale(dpr, dpr);
      this.spacing = this.height / this.numNodes;
    }
    
    animate() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.phase += 0.012; // Modulate spin speed
      
      const centerX = this.width / 2;
      const amplitude = this.width * 0.35;
      const isDark = document.documentElement.classList.contains('dark');
      // Adaptive line colors
      const lineColor = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(10, 10, 26, 0.1)';
      
      for (let i = 0; i < this.numNodes; i++) {
          const y = (i * this.spacing) + (this.spacing / 2);
          const offset = i * 0.25; 
          
          const x1 = centerX + Math.sin(this.phase + offset) * amplitude;
          const x2 = centerX + Math.sin(this.phase + offset + Math.PI) * amplitude;
          
          // Z-depth illusion scale
          const scale1 = (Math.cos(this.phase + offset) + 1.5) * 2.5;
          const scale2 = (Math.cos(this.phase + offset + Math.PI) + 1.5) * 2.5;
          
          this.ctx.beginPath();
          this.ctx.moveTo(x1, y);
          this.ctx.lineTo(x2, y);
          this.ctx.strokeStyle = lineColor;
          this.ctx.lineWidth = 1.5;
          this.ctx.stroke();
          
          this.ctx.beginPath();
          this.ctx.arc(x1, y, scale1, 0, Math.PI * 2);
          this.ctx.fillStyle = this.color1;
          this.ctx.fill();
          
          this.ctx.beginPath();
          this.ctx.arc(x2, y, scale2, 0, Math.PI * 2);
          this.ctx.fillStyle = this.color2;
          this.ctx.fill();
      }
      requestAnimationFrame(() => this.animate());
    }
  }
  new DnaAnimation('hero-canvas');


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

  // ========== 4. TYPING EFFECT (Pure JS) ==========
  const typedOutput = document.getElementById('typed-output');
  if (typedOutput) {
    const strings = [
      'Building robust sequencing pipelines',
      'Spatial transcriptomics & single-cell analysis',
      'Linking genetics to expression and traits',
      'Automating workflows for reproducible research',
      'Writing clean code in Python and R',
      'Translating data into biological insight'
    ];
    let stringIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 60;

    function type() {
      const current = strings[stringIndex];
      if (isDeleting) {
        typedOutput.textContent = current.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 30;
      } else {
        typedOutput.textContent = current.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 60;
      }

      if (!isDeleting && charIndex === current.length) {
        typingSpeed = 2500;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        stringIndex = (stringIndex + 1) % strings.length;
        typingSpeed = 400;
      }

      setTimeout(type, typingSpeed);
    }

    setTimeout(type, 800);
  }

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

});
