/* BEGIN Lorand Pervizaj. */
document.addEventListener("DOMContentLoaded", function () {
  const navigationMenu = document.getElementById("main-nav");
  const navigationLinks = navigationMenu.querySelectorAll(".nav-link");

  function updateNavigation() {
    const targetSectionIdentifier = window.location.hash || "#quote";
    navigationLinks.forEach(function (navigationLink) {
      const isActiveNavigationLink =
        navigationLink.getAttribute("href") === targetSectionIdentifier;
      navigationLink.classList.toggle("active", isActiveNavigationLink);
      if (isActiveNavigationLink) {
        navigationLink.setAttribute("aria-current", "location");
      } else {
        navigationLink.removeAttribute("aria-current");
      }
    });
  }

  navigationLinks.forEach(function (navigationLink) {
    navigationLink.addEventListener("click", function () {
      if (navigationMenu.classList.contains("show") && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(navigationMenu, {
          toggle: false,
        }).hide();
      }
    });
  });
  window.addEventListener("hashchange", updateNavigation);
  updateNavigation();
});
/* END Lorand Pervizaj. */
