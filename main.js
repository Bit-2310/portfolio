/**
 * Pranava Upparlapalli Portfolio — Main JS
 * Handles: theme, nav, typing, scroll reveal, filters, form, modal, analytics
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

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
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .section-title, .section-subtitle, .section-divider').forEach(el => {
    revealObserver.observe(el);
  });

  // ========== 5b. DRAG-SCROLL FOR SKILLS STRIP ==========
  const skillsGrid = document.querySelector('.skills-grid');
  if (skillsGrid) {
    let isDown = false;
    let startX;
    let scrollLeft;

    skillsGrid.addEventListener('mousedown', (e) => {
      isDown = true;
      skillsGrid.style.cursor = 'grabbing';
      startX = e.pageX - skillsGrid.offsetLeft;
      scrollLeft = skillsGrid.scrollLeft;
    });

    skillsGrid.addEventListener('mouseleave', () => { isDown = false; skillsGrid.style.cursor = 'grab'; });
    skillsGrid.addEventListener('mouseup', () => { isDown = false; skillsGrid.style.cursor = 'grab'; });
    skillsGrid.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - skillsGrid.offsetLeft;
      const walk = (x - startX) * 1.5;
      skillsGrid.scrollLeft = scrollLeft - walk;
    });
  }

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
});
