/* site-cinema-v1 — параллакс и появление блоков.
   Правила: без зависимостей, без внешних запросов, работает при reduced-motion.
   Параллакс считается от прогресса скролла через transform — это дёшево и
   не вызывает layout, в отличие от изменения top/left. */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Only now may the reveal animation hide content: without JS everything
     stays visible. */
  document.documentElement.classList.add("js");
  var layers = Array.prototype.slice.call(document.querySelectorAll("[data-depth]"));
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  /* --- параллакс: слой сдвигается пропорционально своей глубине --------- */
  function parallax() {
    if (reduce) return;
    var vh = window.innerHeight || 1;
    for (var i = 0; i < layers.length; i++) {
      var el = layers[i];
      var scene = el.closest(".scene");
      if (!scene) continue;
      var rect = scene.getBoundingClientRect();
      /* прогресс сцены: -1 (ниже экрана) … 0 (в кадре) … 1 (уехала вверх) */
      var progress = (vh - rect.top) / (vh + rect.height);
      var depth = parseFloat(el.getAttribute("data-depth")) || 0;
      var shift = el.getAttribute("data-shift") || "0";
      var y = (progress - 0.5) * shift;
      el.style.transform = "translate3d(0," + y.toFixed(2) + "px,0)";
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      parallax();
      ticking = false;
    });
  }

  /* --- появление блоков ------------------------------------------------- */
  if (reveals.length) {
    if ("IntersectionObserver" in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  /* --- мягкая пауза анимации зерна, когда вкладка не в фокусе ----------- */
  var grain = document.querySelector(".grain");
  document.addEventListener("visibilitychange", function () {
    if (!grain) return;
    grain.style.animationPlayState = document.hidden ? "paused" : "running";
  });

  /* safety net: nothing stays hidden if the observer misses a section */
  setTimeout(function () {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }, 2500);

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  parallax();
})();
