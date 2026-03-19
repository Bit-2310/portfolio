/**
 * Pranava Upparlapalli Portfolio — Main JS
 * Handles: theme, nav, typing, scroll reveal, filters, form, modal, analytics
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ========== 0. HERO DNA CANVAS ANIMATION (NEO-BRUTALIST ENGINE) ==========
  class BrutalistDnaAnimation {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      
      window.addEventListener('resize', () => this.resize());
      this.resize();
      
      this.phase = 0;
      this.numRungs = window.innerWidth < 768 ? 15 : 24; // Less nodes on mobile
      
      // Neo-brutalist colors
      this.colors = ['#ff6b6b', '#2ec4b6', '#fbbf24', '#a3e635'];
      
      // Pre-calculate random colors per rung so they are consistent
      this.rungColors = Array.from({ length: this.numRungs }, () => [
        this.colors[Math.floor(Math.random() * this.colors.length)],
        this.colors[Math.floor(Math.random() * this.colors.length)]
      ]);
      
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
      this.spacing = this.height / this.numRungs;
    }
    
    animate() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.phase += 0.015; // Animation speed
      
      // Shift DNA to the right on desktop to avoid cluttering the name
      const centerX = window.innerWidth < 1024 ? this.width / 2 : this.width * 0.75;
      const amplitude = Math.min(this.width * 0.25, 200); // 3D cylinder radius
      const isDark = document.documentElement.classList.contains('dark');
      
      // Brutalist strokes
      const strokeColor = isDark ? '#ffffff' : '#1a1a2e';
      const shadowColor = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(26,26,46,0.3)';
      const connectorColor = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(26,26,46,0.5)';
      
      // Sort rungs by Z depth so front nodes draw over back nodes
      let rungs = [];
      for (let i = 0; i < this.numRungs; i++) {
        const y = (i * this.spacing) + (this.spacing / 2);
        // Twist offset
        const theta = this.phase + (i * 0.4);
        
        // 3D projection
        const z1 = Math.cos(theta);
        const z2 = Math.cos(theta + Math.PI);
        const x1 = centerX + Math.sin(theta) * amplitude;
        const x2 = centerX + Math.sin(theta + Math.PI) * amplitude;
        
        rungs.push({ i, y, z1, z2, x1, x2 });
      }
      
      // Draw Connections (Rungs)
      rungs.forEach(rung => {
        // Draw thick connecting line
        this.ctx.beginPath();
        this.ctx.moveTo(rung.x1, rung.y);
        this.ctx.lineTo(rung.x2, rung.y);
        this.ctx.strokeStyle = connectorColor;
        this.ctx.lineWidth = 4;
        this.ctx.stroke();
      });
      
      // Flatten all nodes and sort by Z index to draw back-to-front
      let nodes = [];
      rungs.forEach(rung => {
        // Node 1
        nodes.push({
          x: rung.x1, y: rung.y, z: rung.z1, 
          color: this.rungColors[rung.i][0],
          size: (rung.z1 + 2) * 6 // Scales from 6px to 18px based on depth
        });
        // Node 2
        nodes.push({
          x: rung.x2, y: rung.y, z: rung.z2, 
          color: this.rungColors[rung.i][1],
          size: (rung.z2 + 2) * 6
        });
      });
      
      nodes.sort((a, b) => a.z - b.z); // Ascending Z (back to front)

      // Apply harsh drop shadow to context
      this.ctx.shadowOffsetX = 4;
      this.ctx.shadowOffsetY = 4;
      this.ctx.shadowColor = shadowColor;
      
      nodes.forEach(node => {
        // Draw Brutalist square node
        this.ctx.fillStyle = node.color;
        this.ctx.strokeStyle = strokeColor;
        this.ctx.lineWidth = 3;
        
        // Offset perfectly to center the square
        const r = node.size;
        this.ctx.fillRect(node.x - r, node.y - r, r*2, r*2);
        
        // Disable shadow temporarily to draw the crisp outline
        const tempOffsetX = this.ctx.shadowOffsetX;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.strokeRect(node.x - r, node.y - r, r*2, r*2);
        this.ctx.shadowOffsetX = tempOffsetX;
        this.ctx.shadowOffsetY = tempOffsetX;
      });
      
      // Reset shadow for next frame clearance
      this.ctx.shadowOffsetX = 0;
      this.ctx.shadowOffsetY = 0;
      this.ctx.shadowColor = "transparent";

      requestAnimationFrame(() => this.animate());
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

});
