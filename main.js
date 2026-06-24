(() => {
  const body = document.body;
  const topbar = document.getElementById("topbar");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const scrollProgress = document.getElementById("scroll-progress");
  const themeToggle = document.getElementById("theme-toggle");
  const skipLink = document.querySelector(".skip-link");
  const sessionLoader = document.getElementById("session-loader");
  const themeColorMeta = document.querySelector("meta[name='theme-color']");
  const themeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const parallaxQuery = window.matchMedia("(min-width: 700px)");

  if (sessionLoader) {
    let hasSeenLoader = false;
    let loaderClosed = false;

    try {
      hasSeenLoader = sessionStorage.getItem("portfolio-loader-seen") === "1";
    } catch (error) {
      hasSeenLoader = true;
    }

    const closeLoader = () => {
      if (loaderClosed) return;
      loaderClosed = true;

      try {
        sessionStorage.setItem("portfolio-loader-seen", "1");
      } catch (error) {
        // Storage can fail in private modes, but the page should keep moving.
      }

      document.documentElement.dataset.loader = "seen";
      sessionLoader.classList.add("is-done");
      window.setTimeout(() => sessionLoader.remove(), 380);
    };

    if (hasSeenLoader) {
      sessionLoader.remove();
    } else {
      window.setTimeout(closeLoader, 820);
      window.addEventListener("load", () => window.setTimeout(closeLoader, 120), { once: true });
    }
  }

  if (skipLink) {
    skipLink.addEventListener("focus", () => skipLink.classList.add("is-visible"));
    skipLink.addEventListener("blur", () => skipLink.classList.remove("is-visible"));
  }

  const setTheme = (theme, persist = false) => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    if (themeColorMeta) themeColorMeta.setAttribute("content", theme === "dark" ? "#111211" : "#e8e8e5");
    if (themeToggle) {
      const isDark = theme === "dark";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (persist) localStorage.setItem("portfolio-theme", theme);
  };

  const savedTheme = localStorage.getItem("portfolio-theme");
  setTheme(savedTheme || (themeQuery.matches ? "dark" : "light"));

  const finishThemeTransition = () => {
    document.documentElement.classList.remove("theme-transitioning");
  };

  const fallbackThemeTransition = (theme, persist) => {
    document.documentElement.classList.add("theme-transitioning");
    setTheme(theme, persist);
    window.setTimeout(finishThemeTransition, 520);
  };

  const animateThemeChange = (theme, persist = false, origin = null) => {
    if (reduceMotion) {
      setTheme(theme, persist);
      return;
    }

    const x = origin?.x ?? window.innerWidth - 42;
    const y = origin?.y ?? 42;

    if (!document.startViewTransition) {
      fallbackThemeTransition(theme, persist);
      return;
    }

    const transition = document.startViewTransition(() => setTheme(theme, persist));

    transition.ready
      .then(() => {
        const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        document.documentElement.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
          },
          {
            duration: 640,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
      })
      .catch(() => fallbackThemeTransition(theme, persist))
      .finally(() => transition.finished.catch(() => {}));
  };

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      const rect = themeToggle.getBoundingClientRect();
      animateThemeChange(current === "dark" ? "light" : "dark", true, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    });
  }

  themeQuery.addEventListener("change", (event) => {
    if (localStorage.getItem("portfolio-theme")) return;
    animateThemeChange(event.matches ? "dark" : "light", false, {
      x: window.innerWidth / 2,
      y: 0
    });
  });

  const closeMenu = () => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", "false");
    navMenu.classList.remove("is-open");
    body.classList.remove("menu-open");
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const nextOpen = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(nextOpen));
      navMenu.classList.toggle("is-open", nextOpen);
      body.classList.toggle("menu-open", nextOpen);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const updateScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min((scrollTop / scrollable) * 100, 100) : 0;

    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
    if (topbar) topbar.classList.toggle("is-scrolled", scrollTop > 10);
  };

  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const markVisibleRevealItems = () => {
    revealItems.forEach((item) => {
      if (item.classList.contains("is-visible")) return;
      const rect = item.getBoundingClientRect();
      const entersViewport = rect.top < window.innerHeight * 0.88 && rect.bottom > window.innerHeight * 0.08;
      if (entersViewport) item.classList.add("is-visible");
    });
  };

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  window.setTimeout(markVisibleRevealItems, 250);

  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-menu a[href^='#']"));

  const updateActiveNav = () => {
    if (!sections.length || !navLinks.length) return;
    const marker = window.innerHeight * 0.28;
    let activeSection = sections[0];

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= marker && rect.bottom > marker) activeSection = section;
    });

    const activeHref = `#${activeSection.id}`;
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === activeHref);
    });
  };

  const parallaxLayers = Array.from(document.querySelectorAll(".parallax-layer"));
  const workImages = Array.from(document.querySelectorAll(".work-image"));

  const updateParallax = () => {
    if (reduceMotion) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop;

    parallaxLayers.forEach((layer) => {
      const speed = Number(layer.dataset.parallaxSpeed || 0);
      layer.style.setProperty("--parallax-y", `${scrollTop * speed}px`);
    });

    if (!parallaxQuery.matches) {
      workImages.forEach((image) => image.style.removeProperty("--image-lift"));
      return;
    }

    const viewportCenter = window.innerHeight / 2;
    const imageLifts = workImages.map((image) => {
      const rect = image.getBoundingClientRect();
      const distance = rect.top + rect.height / 2 - viewportCenter;
      return [image, Math.max(Math.min(distance * -0.035, 18), -18)];
    });

    imageLifts.forEach(([image, lift]) => {
      image.style.setProperty("--image-lift", `${lift}px`);
    });
  };

  let scrollTicking = false;

  const updateScrollFrame = () => {
    updateScroll();
    updateActiveNav();
    updateParallax();
    markVisibleRevealItems();
    scrollTicking = false;
  };

  const requestScrollFrame = () => {
    if (scrollTicking) return;
    window.requestAnimationFrame(updateScrollFrame);
    scrollTicking = true;
  };

  window.addEventListener("scroll", requestScrollFrame, { passive: true });
  window.addEventListener("resize", requestScrollFrame);
  updateScrollFrame();
})();
