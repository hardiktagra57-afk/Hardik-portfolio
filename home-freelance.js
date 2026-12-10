(() => {
  const section = document.getElementById("freelance-showcase");
  const grid = document.getElementById("home-categories-grid");
  const parallaxBg = document.getElementById("home-freelance-backdrop");
  if (!section || !grid) return;

  const categories = Array.isArray(window.FREELANCE_CATEGORIES)
    ? window.FREELANCE_CATEGORIES
    : [];
  const renderVisual =
    typeof window.renderCategoryVisual === "function"
      ? window.renderCategoryVisual
      : () => "";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  categories.forEach((cat, index) => {
    const link = document.createElement("a");
    link.href = `freelance-projects.html#${cat.id}`;
    link.className = `home-cat-card home-cat-card--${cat.visualKind || "default"}`;
    if (cat.id === "vibe-coding-projects") {
      link.classList.add("home-cat-card--featured");
    }
    link.setAttribute("data-reveal", "");
    link.style.setProperty("--reveal-delay", `${index * 80}ms`);

    link.innerHTML = `
      <div class="home-cat-card__top">
        <span class="home-cat-card__num">${cat.number}</span>
        <span class="home-cat-card__eyebrow">${cat.eyebrow}</span>
      </div>
      <div class="home-cat-card__visual">
        ${renderVisual(cat.visualKind)}
      </div>
      <div class="home-cat-card__bottom">
        <h3 class="home-cat-card__title">${cat.title}</h3>
        <p class="home-cat-card__desc">${cat.description}</p>
        <div class="home-cat-card__cta">
          <span>OPEN COLLECTION</span>
          <span class="home-cat-card__arrow" aria-hidden="true">&#8594;</span>
        </div>
      </div>
    `;

    link.addEventListener("pointermove", (event) => {
      const rect = link.getBoundingClientRect();
      const mx = ((event.clientX - rect.left) / rect.width) * 100;
      const my = ((event.clientY - rect.top) / rect.height) * 100;
      link.style.setProperty("--mx", `${mx.toFixed(1)}%`);
      link.style.setProperty("--my", `${my.toFixed(1)}%`);
    });

    grid.appendChild(link);
  });

  // Scroll-triggered reveal animations
  const revealTargets = section.querySelectorAll("[data-reveal]");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // Subtle parallax for the oversized FREELANCE backdrop wordmark
  if (parallaxBg && !reducedMotion.matches) {
    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (rect.bottom < 0 || rect.top > vh) return;
      const centerDelta = (rect.top - vh * 0.5) / vh;
      const offset = Math.max(-40, Math.min(40, centerDelta * -36));
      parallaxBg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!rafId) rafId = requestAnimationFrame(updateParallax);
      },
      { passive: true }
    );
    updateParallax();
  }
})();
