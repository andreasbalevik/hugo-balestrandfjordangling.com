function setupMobileMenu() {
  const button = document.querySelector('[data-collapse-toggle="navbar-sticky"]');
  const menu = document.getElementById("navbar-sticky");
  if (!button || !menu) return;
  const headerNav = button.closest("nav");
  if (!headerNav) return;

  const focusableSelector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const isMobileViewport = () => window.innerWidth < 1024;
  const isOpen = () => !menu.classList.contains("hidden");

  function setMenu(open) {
    if (open) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      menu.classList.remove("hidden");
      headerNav.setAttribute("role", "dialog");
      headerNav.setAttribute("aria-modal", "true");
      headerNav.setAttribute("aria-label", "Navigation menu");
      menu.setAttribute("role", "navigation");
      menu.setAttribute("aria-label", "Main navigation");
      button.setAttribute("aria-expanded", "true");
      button.setAttribute("aria-label", "Close navigation menu");
      button.querySelector(".closed-icon")?.classList.add("hidden");
      button.querySelector(".open-icon")?.classList.remove("hidden");
    } else {
      menu.classList.add("hidden");
      headerNav.removeAttribute("role");
      headerNav.removeAttribute("aria-modal");
      headerNav.removeAttribute("aria-label");
      menu.removeAttribute("role");
      menu.removeAttribute("aria-label");
      document.body.style.overflow = previousOverflow || "";
      previousOverflow = "";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Open navigation menu");
      button.querySelector(".closed-icon")?.classList.remove("hidden");
      button.querySelector(".open-icon")?.classList.add("hidden");
    }
  }

  let locked = false;
  let previousOverflow = "";

  button.addEventListener("click", function () {
    if (locked) return;
    setMenu(!isOpen());
  });

  menu.querySelectorAll('a[href]').forEach(function (link) {
    link.addEventListener("click", function () {
      if (isMobileViewport()) {
        setMenu(false);
        locked = true;
        setTimeout(function () { locked = false; }, 400);
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen() || !isMobileViewport()) return;

    if (e.key === "Escape") {
      e.preventDefault();
      locked = false;
      setMenu(false);
      button.focus();
      return;
    }

    if (e.key !== "Tab") return;

    // The toggle sits before the menu in the DOM, so forward Tab from it
    // enters the menu first. While the overlay is open, keep focus cycling
    // through the toggle and the menu instead of reaching the page behind it.
    const focusables = Array.from(headerNav.querySelectorAll(focusableSelector));
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (active !== button && !menu.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }

    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (!isMobileViewport() && isOpen()) {
      locked = false;
      setMenu(false);
    }
  });
}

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
  setupMobileMenu();
  setupDropdowns();
});
