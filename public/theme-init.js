(function () {
  var saved;
  try {
    saved = localStorage.getItem("flatron-theme");
  } catch (error) {
    saved = null;
  }
  var light =
    saved === "light" ||
    (saved !== "dark" &&
      window.matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.classList.toggle("dark", !light);
})();
