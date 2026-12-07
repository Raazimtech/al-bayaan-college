(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var topbar = document.getElementById("siteTop");
  var heroImage = document.querySelector(".home-hero-image");
  var featured = document.getElementById("homeFeaturedCourses");
  var revealObserver = null;

  function reveal(node) {
    if (!node || !node.matches || !node.matches("[data-reveal]")) return;
    if (reduced || !("IntersectionObserver" in window)) {
      node.classList.add("is-visible");
      return;
    }
    if (revealObserver) revealObserver.observe(node);
  }

  function start() {
    if (!document.body.classList.contains("home-page")) return;
    document.documentElement.classList.add("has-motion");

    if (reduced || !("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal]").forEach(function (node) {
        node.classList.add("is-visible");
      });
    } else {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -7% 0px", threshold: 0.12 });
      document.querySelectorAll("[data-reveal]").forEach(reveal);
    }

    if (featured && "MutationObserver" in window && revealObserver) {
      var cardsObserver = new MutationObserver(function () {
        featured.querySelectorAll(".course").forEach(function (card, index) {
          card.setAttribute("data-reveal", "");
          card.style.transitionDelay = Math.min(index * 90, 180) + "ms";
          reveal(card);
        });
      });
      cardsObserver.observe(featured, { childList: true, subtree: true });
      featured.querySelectorAll(".course").forEach(function (card, index) {
        card.setAttribute("data-reveal", "");
        card.style.transitionDelay = Math.min(index * 90, 180) + "ms";
        reveal(card);
      });
    }

    var scheduled = false;
    function updateScrollState() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY || 0;
        if (topbar) topbar.classList.toggle("is-scrolled", y > 28);
        if (!reduced && heroImage && y < window.innerHeight) {
          var offset = Math.min(46, y * 0.105);
          heroImage.style.transform = "translate3d(0," + offset + "px,0) scale(1.045)";
        }
        scheduled = false;
      });
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();