(function () {
  "use strict";

  var measurementMeta = document.querySelector('meta[name="ga4-measurement-id"]');
  var measurementId = measurementMeta ? measurementMeta.getAttribute("content").trim() : "";
  var isLocalPreview = ["localhost", "127.0.0.1", "[::1]", ""].includes(window.location.hostname);
  var validMeasurementId = /^G-[A-Z0-9]+$/i.test(measurementId) && !isLocalPreview;

  function loadScript(src, onload) {
    var script = document.createElement("script");
    script.async = true;
    script.src = src;
    script.onload = onload;
    document.head.appendChild(script);
  }

  function initAnalytics() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };

    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      send_page_view: false,
      page_title: document.title,
      page_location: window.location.href,
      page_path: window.location.pathname + window.location.search
    });

    track("page_view", {
      page_title: document.title,
      page_location: window.location.href,
      page_path: window.location.pathname + window.location.search
    });
  }

  function track(name, params) {
    if (!validMeasurementId || typeof window.gtag !== "function") return;
    window.gtag("event", name, Object.assign({
      portfolio_section: "portfolio"
    }, params || {}));
  }

  function linkLabel(link) {
    return link.dataset.analyticsLabel ||
      link.getAttribute("aria-label") ||
      link.textContent.trim().replace(/\s+/g, " ").slice(0, 80) ||
      link.href;
  }

  function classifyLink(link) {
    var href = link.getAttribute("href") || "";
    if (link.dataset.analyticsEvent) return link.dataset.analyticsEvent;
    if (link.hasAttribute("download") && /\.pdf$/i.test(href)) return "download_resume";
    if (link.hasAttribute("download") || /\.(pdf|docx?|zip)$/i.test(href)) return "download";
    if (href.indexOf("mailto:") === 0) return "email_click";
    if (link.hostname && link.hostname !== window.location.hostname) return "outbound_click";
    if (href.indexOf("#") === 0) return "internal_navigation";
    return "link_click";
  }

  function bindLinkTracking() {
    document.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a[href]") : null;
      if (!link) return;

      track(classifyLink(link), {
        link_url: link.href,
        link_text: linkLabel(link)
      });
    });
  }

  function bindSectionTracking() {
    if (!("IntersectionObserver" in window)) return;
    var seen = new Set();
    var sections = document.querySelectorAll("main section[id]");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || seen.has(entry.target.id)) return;
        seen.add(entry.target.id);
        track("portfolio_section_view", {
          section_id: entry.target.id
        });
      });
    }, { threshold: 0.45 });

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  window.portfolioAnalytics = {
    enabled: validMeasurementId,
    measurementId: validMeasurementId ? measurementId : null,
    track: track
  };

  bindLinkTracking();
  bindSectionTracking();

  if (validMeasurementId) {
    loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId), initAnalytics);
  }
})();
