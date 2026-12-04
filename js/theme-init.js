/* BEGIN Lorand Pervizaj. */
try {
  const savedTheme = localStorage.getItem("group-b-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.setAttribute("data-bs-theme", savedTheme);
  }
} catch {
  document.documentElement.setAttribute("data-bs-theme", "light");
}
/* END Lorand Pervizaj. */
