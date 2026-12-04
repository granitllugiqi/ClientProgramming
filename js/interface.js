/* BEGIN Lorand Pervizaj. */
document.addEventListener("DOMContentLoaded", function () {
  const menu = document.getElementById("main-nav");
  const links = menu.querySelectorAll(".nav-link");

  function updateNavigation() {
    const target = window.location.hash || "#quote";
    links.forEach(function (link) {
      const active = link.getAttribute("href") === target;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  links.forEach(function (link) {
    link.addEventListener("click", function () {
      if (menu.classList.contains("show") && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
      }
    });
  });
  window.addEventListener("hashchange", updateNavigation);
  updateNavigation();
});
/* END Lorand Pervizaj. */
