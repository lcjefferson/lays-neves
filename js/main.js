(function () {
  var nav = document.querySelector("[data-nav]");
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("menu");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  if (menu && nav && toggle) {
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var onScroll = function () {
    if (!nav) return;
    nav.classList.toggle("is-stuck", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setPos(el, value) {
    var v = Math.min(92, Math.max(8, value));
    el.style.setProperty("--pos", v + "%");
    el.setAttribute("aria-valuenow", String(Math.round(v)));
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".cmp").forEach(function (el, index) {
    var vertical = el.getAttribute("data-orient") === "v";
    var drag = false;

    function fromEvent(event) {
      var rect = el.getBoundingClientRect();
      var ratio = vertical
        ? (event.clientY - rect.top) / rect.height
        : (event.clientX - rect.left) / rect.width;
      setPos(el, ratio * 100);
    }

    el.addEventListener("pointerdown", function (event) {
      drag = true;
      el.setPointerCapture(event.pointerId);
      fromEvent(event);
    });
    el.addEventListener("pointermove", function (event) {
      if (!drag) return;
      fromEvent(event);
    });
    el.addEventListener("pointerup", function () { drag = false; });
    el.addEventListener("pointercancel", function () { drag = false; });

    el.addEventListener("keydown", function (event) {
      var current = parseFloat(el.style.getPropertyValue("--pos")) || 30;
      var step = event.shiftKey ? 12 : 5;
      var next = current;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = current - step;
      else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = current + step;
      else if (event.key === "Home") next = 8;
      else if (event.key === "End") next = 92;
      else return;
      event.preventDefault();
      setPos(el, next);
    });

    if (index === 0 && !reduced) {
      var start = performance.now();
      function nudge(now) {
        if (drag) return;
        var p = Math.min(1, (now - start) / 1500);
        setPos(el, 24 + Math.sin(p * Math.PI) * 14);
        if (p < 1) requestAnimationFrame(nudge);
      }
      requestAnimationFrame(nudge);
    }
  });
})();
