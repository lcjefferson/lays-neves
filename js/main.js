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

  if (nav && toggle) {
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !nav.classList.contains("is-open")) return;
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    });
  }

  // Marca no menu a seção que está na tela
  if (menu && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = menu.querySelector('a[href="#' + entry.target.id + '"]');
        if (!link) return;
        if (entry.isIntersecting) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-45% 0px -54% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (section) {
      spy.observe(section);
    });
  }

  var onScroll = function () {
    if (!nav) return;
    nav.classList.toggle("is-stuck", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Só esconde o que ainda está abaixo da tela; sem JS, tudo fica visível
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var appear = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        appear.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(
      ".about__intro, .about__photos, .treat__head, .treat__list li, .cases__head, .shot, .videos__head, .video, .method__head, .method__list li, .visit__lead, .card, .close .shell"
    ).forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("reveal");
      appear.observe(el);
    });
  }

  // Um vídeo de cada vez
  var videos = document.querySelectorAll("video");
  videos.forEach(function (video) {
    video.addEventListener("play", function () {
      videos.forEach(function (other) { if (other !== video) other.pause(); });
    });
  });

  function setPos(el, value) {
    var v = Math.min(92, Math.max(8, value));
    el.style.setProperty("--pos", v + "%");
    el.setAttribute("aria-valuenow", String(Math.round(v)));
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".cmp").forEach(function (el, index) {
    var vertical = el.getAttribute("data-orient") === "v";
    var drag = false;
    var touched = false;

    function fromEvent(event) {
      var rect = el.getBoundingClientRect();
      var ratio = vertical
        ? (event.clientY - rect.top) / rect.height
        : (event.clientX - rect.left) / rect.width;
      setPos(el, ratio * 100);
    }

    var startX = 0;
    var startY = 0;

    // No toque, um gesto na foto pode ser só rolagem da página: a linha
    // só muda ao arrastar ou tocar, e nas fotos verticais, pelo puxador.
    el.addEventListener("pointerdown", function (event) {
      touched = true;
      var touch = event.pointerType === "touch";
      var onGrip = event.target.classList.contains("cmp__grip");
      startX = event.clientX;
      startY = event.clientY;
      drag = !touch || !vertical || onGrip;
      if (!drag) return;
      el.setPointerCapture(event.pointerId);
      if (!touch) fromEvent(event);
    });
    el.addEventListener("pointermove", function (event) {
      if (!drag) return;
      fromEvent(event);
    });
    el.addEventListener("pointerup", function (event) {
      if (Math.abs(event.clientX - startX) < 8 && Math.abs(event.clientY - startY) < 8) {
        fromEvent(event);
      }
      drag = false;
    });
    el.addEventListener("pointercancel", function () { drag = false; });

    el.addEventListener("keydown", function (event) {
      touched = true;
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

    if (index === 0 && !reduced && "IntersectionObserver" in window) {
      var hint = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        hint.disconnect();
        var start = performance.now();
        function nudge(now) {
          if (touched) return;
          var p = Math.min(1, Math.max(0, (now - start) / 1500));
          setPos(el, 30 + Math.sin(p * Math.PI * 2) * 14);
          if (p < 1) requestAnimationFrame(nudge);
        }
        requestAnimationFrame(nudge);
      }, { threshold: 0.5 });
      hint.observe(el);
    }
  });
})();
