(() => {
  "use strict";
  document.documentElement.classList.add("js");
  // Theme: system preference until the visitor chooses; a saved choice wins after that.
  const root = document.documentElement;
  const themeToggle = document.querySelector(".theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  function savedTheme() {try {return localStorage.getItem("theme");} catch {return null;}}
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const dark = theme === "dark";
    themeMeta?.setAttribute("content", dark ? "#141718" : "#f3f8f9");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      themeToggle.querySelector(".theme-toggle-label").textContent = dark ? "Light" : "Dark";
    }
  }
  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
  if (themeToggle) {
    themeToggle.hidden = false;
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try {localStorage.setItem("theme", next);} catch {}
      applyTheme(next);
    });
  }
  // Phones: once the hero has scrolled away, the helix becomes a dimmed, centred backdrop behind the reading cards.
  const hero = document.querySelector("#research-intro .hero-profile");
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      const past = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      root.classList.toggle("stage-backdrop", past);
    }, {threshold: 0}).observe(hero);
  }
  systemDark.addEventListener("change", event => {
    const saved = savedTheme();
    if (saved !== "light" && saved !== "dark") applyTheme(event.matches ? "dark" : "light");
  });
  const button = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#navigation");
  function closeMenu() {
    button?.setAttribute("aria-expanded", "false");
    nav?.classList.remove("is-open");
  }
  if (button && nav) {
    button.hidden = false;
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        closeMenu();
        button.focus();
      }
    });
    window.matchMedia("(min-width: 761px)").addEventListener("change", closeMenu);
  }
  const controls = document.querySelector(".lens-controls");
  const list = document.querySelector(".project-list");
  const status = document.querySelector(".lens-status");
  const projects = list ? [...list.children] : [];
  if (controls && list && status) {
    controls.hidden = false;
    controls.addEventListener("click", event => {
      const selected = event.target.closest("button[data-lens]");
      if (!selected) return;
      const lens = selected.dataset.lens;
      for (const item of controls.querySelectorAll("button")) {
        const active = item === selected;
        item.setAttribute("aria-pressed", String(active));
        item.classList.toggle("is-active", active);
      }
      const ordered = lens === "all" ? projects : [
        ...projects.filter(project => project.dataset.discipline === lens),
        ...projects.filter(project => project.dataset.discipline !== lens)
      ];
      for (const project of ordered) list.append(project);
      if (event.detail !== 0 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        ordered.slice(0, 2).forEach((project, index) => project.animate(
          [{opacity: .55, transform: "translateY(12px)"}, {opacity: 1, transform: "translateY(0)"}],
          {duration: 240, delay: index * 50, easing: "cubic-bezier(.23,1,.32,1)"}
        ));
      }
      status.textContent = lens === "all"
        ? "Engineering and research, side by side."
        : `${lens === "engineering" ? "Engineering" : "Research"} projects first. All four projects remain available.`;
      window.portfolioAnalytics?.track("project_lens", { lens });
    });
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-entering");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    document.querySelectorAll(".spatial-artifact,.hic-artifact").forEach(element => observer.observe(element));
    const path = document.querySelector(".interest-path");
    if (path) new IntersectionObserver((entries, pathObserver) => {
      if (!entries[0].isIntersecting) return;
      path.classList.add("is-revealed");
      pathObserver.disconnect();
    }, {threshold: .35}).observe(path);
  }
  const pairControls = document.querySelector(".comparison-controls");
  const pairStatus = document.querySelector(".comparison-status");
  const comparisons = [
    "6 vs 7: BC_01 0.695; BC_02 0.804.",
    "6 vs 8: BC_01 0.660; BC_02 0.630.",
    "7 vs 8: BC_01 0.911; BC_02 0.694."
  ];
  if (pairControls && pairStatus) {
    pairControls.hidden = false;
    pairControls.addEventListener("click", event => {
      const button = event.target.closest("[data-pair]");
      if (!button) return;
      const pair = button.dataset.pair;
      pairControls.closest(".spatial-artifact").classList.toggle("has-comparison", pair !== "all");
      pairControls.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      document.querySelectorAll("[data-comparison-row]").forEach(row => row.classList.toggle("comparison-muted", pair !== "all" && row.dataset.comparisonRow !== pair));
      pairStatus.textContent = pair === "all" ? "Compare the recorded agreement across settings." : comparisons[Number(pair)];
    });
  }
  const progress = document.querySelector(".reading-progress");
  let progressPending = false;
  function updateProgress() {
    progressPending = false;
    if (progress) {
      const distance = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0})`;
    }
  }
  addEventListener("scroll", () => {
    if (!progressPending) {progressPending = true; requestAnimationFrame(updateProgress);}
  }, {passive: true});
  addEventListener("resize", updateProgress);
  updateProgress();
  document.querySelectorAll("details").forEach(detail => detail.addEventListener("toggle", () => {
    updateProgress();
  }));
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const heading = entry.target;
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
          const horizontal = heading.closest(".experience-section");
          heading.animate([
            {clipPath: horizontal ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)", transform: horizontal ? "translateX(-8px)" : "translateY(10px)"},
            {clipPath: "inset(0)", transform: "translate(0)"}
          ], {duration: 600, easing: "cubic-bezier(.23,1,.32,1)"});
        }
        reveal.unobserve(heading);
      }
    }, {threshold: .15});
    document.querySelectorAll(".section-intro h2,.about-heading h2,.contact-top h2").forEach(heading => reveal.observe(heading));
  }
})();
