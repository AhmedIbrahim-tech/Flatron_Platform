// Runs before first paint so the page never flashes in the wrong theme.
// It is a file, not an inline script, so the CSP needs no inline exception.
(function () {
  var saved = null;
  try {
    saved = localStorage.getItem("flatron-theme");
  } catch (error) {
    // Storage can be blocked; fall back to the system preference.
  }
  var light =
    saved === "light" ||
    (saved !== "dark" &&
      window.matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.classList.toggle("dark", !light);
})();
