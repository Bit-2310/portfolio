(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const button = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#navigation");
  if (!button || !nav) return;
  button.hidden = false;
  function closeMenu() {
    button.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      button.getAttribute("aria-expanded") === "true"
    ) {
      closeMenu();
      button.focus();
    }
  });
  window.matchMedia("(min-width: 761px)").addEventListener("change", closeMenu);
})();
