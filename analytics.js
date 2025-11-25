/**
 * Streamlined Analytics - Key Metrics Only
 */

(function() {
  'use strict';

  const trackEvent = (eventName, category, label = '', value = null) => {
    if (typeof gtag === 'function') {
      const eventData = {
        'event_category': category,
        'event_label': label
      };
      if (value !== null) eventData.value = value;
      gtag('event', eventName, eventData);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnalytics);
  } else {
    initAnalytics();
  }

  function initAnalytics() {
    // 1. SCROLL DEPTH
    let maxScroll = 0;
    const scrollMilestones = {};
    window.addEventListener('scroll', () => {
      const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
      if (scrollPercent > maxScroll) {
        maxScroll = scrollPercent;
        [25, 50, 75, 100].forEach(milestone => {
          if (scrollPercent >= milestone && !scrollMilestones[milestone]) {
            scrollMilestones[milestone] = true;
            trackEvent('scroll_depth', 'engagement', `${milestone}%`, milestone);
          }
        });
      }
    }, { passive: true });

    // 2. TIME ON SITE
    const startTime = Date.now();
    window.addEventListener('beforeunload', () => {
      const timeOnSite = Math.round((Date.now() - startTime) / 1000);
      if (timeOnSite > 5) {
        trackEvent('time_on_site', 'engagement', `${Math.floor(timeOnSite / 60)}m ${timeOnSite % 60}s`, timeOnSite);
      }
    });

    // 3. EXTERNAL LINKS
    document.querySelectorAll('a[href^="http"], a[href^="mailto:"]').forEach(link => {
      link.addEventListener('click', () => {
        let linkType = 'external';
        if (link.href.includes('linkedin.com')) linkType = 'LinkedIn';
        else if (link.href.includes('github.com')) linkType = 'GitHub';
        else if (link.href.startsWith('mailto:')) linkType = 'Email';
        trackEvent('external_link_click', 'engagement', `${linkType}: ${link.href}`);
      });
    });

    // 4. PROJECT CLICKS
    document.querySelectorAll('.project-card .project-link').forEach(link => {
      link.addEventListener('click', () => {
        const projectTitle = link.closest('.project-card').querySelector('h3')?.textContent.trim() || 'Unknown';
        trackEvent('project_click', 'engagement', projectTitle);
      });
    });

    // 5. CONTACT FORM
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
      let formStarted = false;
      contactForm.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('focus', () => {
          if (!formStarted) {
            formStarted = true;
            trackEvent('form_start', 'contact', 'user_began_filling');
          }
        }, { once: true });
      });
      
      contactForm.addEventListener('submit', () => {
        trackEvent('form_submit_attempt', 'contact', 'form_submitted');
      });
    }

    // 6. THEME TOGGLE
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        setTimeout(() => {
          const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
          trackEvent('theme_toggle', 'ui_interaction', theme);
        }, 100);
      });
    }

    console.log('Analytics initialized');
  }
})();