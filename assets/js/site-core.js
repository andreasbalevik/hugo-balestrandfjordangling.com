/*
  Dropdown behaviour for the tag and activity list filters.

  The header menu behaviour moved to js/header-components.js, which carries the
  theme's own setupMobileMenu().
*/
function setupDropdowns() {
  document.querySelectorAll("[data-dropdown-toggle]").forEach(function (button) {
    button.addEventListener("click", function (e) {
      e.stopPropagation();
      const dropdown = document.getElementById(this.getAttribute("data-dropdown-toggle"));
      if (!dropdown) return;

      dropdown.classList.toggle("hidden");
      this.setAttribute("aria-expanded", String(!dropdown.classList.contains("hidden")));
    });
  });

  document.addEventListener("click", function (e) {
    document.querySelectorAll("[data-dropdown-toggle]").forEach(function (button) {
      const dropdown = document.getElementById(button.getAttribute("data-dropdown-toggle"));
      if (!dropdown || dropdown.classList.contains("hidden")) return;

      if (!button.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.add("hidden");
        button.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    document.querySelectorAll("[data-dropdown-toggle]").forEach(function (button) {
      const dropdown = document.getElementById(button.getAttribute("data-dropdown-toggle"));
      if (!dropdown || dropdown.classList.contains("hidden")) return;
      e.preventDefault();
      dropdown.classList.add("hidden");
      button.setAttribute("aria-expanded", "false");
      button.focus();
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  setupDropdowns();
});
