(function () {
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const header = document.querySelector(".header");
  const yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Mobile navigation */
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });
  }

  /* Header scroll state */
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Intersection Observer — reveal animations */
  const animated = document.querySelectorAll("[data-animate]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealIfInView(el) {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.top < vh * 0.92 && r.bottom > 0) {
      el.classList.add("is-visible");
      return true;
    }
    return false;
  }

  if (!reduceMotion && animated.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    animated.forEach((el) => {
      if (!revealIfInView(el)) io.observe(el);
    });
  } else {
    animated.forEach((el) => el.classList.add("is-visible"));
  }

  /* Hero stats — count up when visible */
  const stats = document.querySelectorAll(".hero__stats [data-count]");
  if (stats.length && !reduceMotion) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute("data-count"), 10);
          const suffix = el.getAttribute("data-suffix") || "";
          const duration = 1400;
          const start = performance.now();

          function tick(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(eased * target);
            el.textContent = p >= 1 ? String(target) + suffix : String(val);
            if (p < 1) requestAnimationFrame(tick);
          }

          requestAnimationFrame(tick);
          statObserver.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );

    stats.forEach((s) => statObserver.observe(s));
  } else if (stats.length) {
    stats.forEach((el) => {
      const n = el.getAttribute("data-count");
      const suffix = el.getAttribute("data-suffix") || "";
      el.textContent = n + suffix;
    });
  }
})();
