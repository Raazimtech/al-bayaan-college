/* Appearance preference only. This script does not touch authentication or application data. */
(function () {
  "use strict";
  var storageKey = "albayaan-appearance";
  var saved = null;
  try { saved = window.localStorage.getItem(storageKey); } catch (error) {}
  var systemDark = false;
  try { systemDark = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches); } catch (error) {}
  var initial = saved === "dark" || saved === "light" ? saved : (systemDark ? "dark" : "light");
  function syncControls(theme) {
    var button = document.getElementById("themeToggle");
    if (!button) return;
    var next = theme === "dark" ? "light" : "dark";
    button.setAttribute("aria-label", "Switch to " + next + " mode");
    button.setAttribute("title", "Switch to " + next + " mode");
    button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  }
  function applyTheme(theme, persist) {
    var selected = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", selected);
    document.documentElement.style.colorScheme = selected;
    syncControls(selected);
    if (persist) {
      try { window.localStorage.setItem(storageKey, selected); } catch (error) {}
    }
  }
  applyTheme(initial, false);
  window.ALBAYAAN_SET_THEME = applyTheme;
  document.addEventListener("click", function (event) {
    var button = event.target && event.target.closest ? event.target.closest("#themeToggle") : null;
    if (!button) return;
    var current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark", true);
  });
  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") || initial, false);
    var currentPath = window.location.pathname.split("/").pop() || "index.html";
    var currentPage = currentPath;
    if (currentPage === "course-details.html") currentPage = "courses.html";
    if (currentPage === "package-details.html") currentPage = "packages.html";
    if (currentPage === "learning.html" || currentPage === "checkout.html") currentPage = "dashboard.html";
    document.querySelectorAll("#links a").forEach(function (link) {
      var target = (link.getAttribute("href") || "").split("#")[0];
      if (target === currentPage && target !== "login.html") link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  });
})();