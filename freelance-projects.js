(() => {
  const categories = Array.isArray(window.FREELANCE_CATEGORIES)
    ? window.FREELANCE_CATEGORIES
    : [];
  const renderVisual =
    typeof window.renderCategoryVisual === "function"
      ? window.renderCategoryVisual
      : () => "";

  const categoriesView = document.getElementById("categories-view");
  const categoriesGrid = document.getElementById("categories-grid");
  const collectionView = document.getElementById("collection-view");
  const collectionIndex = document.getElementById("collection-index");
  const collectionEyebrow = document.getElementById("collection-eyebrow");
  const collectionTitle = document.getElementById("collection-title");
  const collectionDesc = document.getElementById("collection-desc");
  const collectionFilters = document.getElementById("collection-filters");
  const categoryTabs = document.getElementById("category-tabs");
  const collectionGrid = document.getElementById("collection-grid");
  const collectionEmpty = document.getElementById("collection-empty");
  const emptyCopy = document.getElementById("empty-copy");
  const backBtn = document.getElementById("back-to-categories");
  const emptyBackBtn = document.getElementById("empty-back-btn");

  const videoModal = document.getElementById("video-modal");
  const videoPlayerStage = document.getElementById("video-player-stage");
  const videoModalTitle = document.getElementById("video-modal-title");
  const videoModalTag = document.getElementById("video-modal-tag");
  const videoModalClose = document.getElementById("video-modal-close");

  const lightbox = document.getElementById("image-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxClose = document.getElementById("lightbox-close");

  if (!categoriesGrid || !collectionView) return;

  let activeCategoryId = null;
  let activeFilter = "all";
  let activeImageList = [];
  let activeImageIndex = 0;
  let lastTriggerEl = null;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setupScrollReveal() {
    const items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  function extractDriveFileId(project) {
    if (project.driveFileId) return project.driveFileId.trim();
    const raw = (project.driveUrl || project.videoUrl || "").trim();
    const match = raw.match(/\/d\/([a-zA-Z0-9_-]+)|[?&]id=([a-zA-Z0-9_-]+)/);
    return match ? match[1] || match[2] : "";
  }

  function normalizeSafeUrl(raw) {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
      return trimmed;
    }
    return "";
  }

  function formatDisplayUrl(url) {
    try {
      const parsed = new URL(url, window.location.origin);
      return parsed.host + (parsed.pathname === "/" ? "" : parsed.pathname);
    } catch {
      return url;
    }
  }

  function buildCategoryCards() {
    categoriesGrid.innerHTML = "";

    categories.forEach((cat, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "category-card";
      card.dataset.categoryId = cat.id;
      card.setAttribute("data-reveal", "");
      card.style.setProperty("--reveal-delay", `${idx * 70}ms`);

      const count = Array.isArray(cat.projects) ? cat.projects.length : 0;
      const countLabel = count === 1 ? "1 PROJECT" : `${count} PROJECTS`;

      card.innerHTML = `
        <div class="category-card__top">
          <span class="category-card__num">${cat.number}</span>
          <span class="category-card__count">${countLabel}</span>
        </div>
        <div class="category-card__visual">
          ${renderVisual(cat.visualKind)}
        </div>
        <div class="category-card__body">
          <span class="category-card__eyebrow">${cat.eyebrow}</span>
          <h2 class="category-card__title">${cat.title}</h2>
          <p class="category-card__desc">${cat.description}</p>
        </div>
        <div class="category-card__footer">
          <span>OPEN COLLECTION</span>
          <span class="category-card__arrow" aria-hidden="true">&#8594;</span>
        </div>
      `;

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const mx = ((event.clientX - rect.left) / rect.width) * 100;
        const my = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${mx.toFixed(1)}%`);
        card.style.setProperty("--my", `${my.toFixed(1)}%`);
      });

      card.addEventListener("click", () => openCategory(cat.id, true));
      categoriesGrid.appendChild(card);
    });

    setupScrollReveal();
  }

  function buildCategoryTabs() {
    categoryTabs.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isCurrent = cat.id === activeCategoryId;
      btn.className = `category-tab${isCurrent ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(isCurrent));
      btn.textContent = `${cat.number} · ${cat.title}`;
      btn.addEventListener("click", () => openCategory(cat.id, true));
      categoryTabs.appendChild(btn);
    });
  }

  function buildFilters(cat) {
    collectionFilters.innerHTML = "";

    if (cat.layoutMode === "vibecode") {
      const vibeOptions = [
        { key: "all", label: "ALL" },
        { key: "WEBSITE", label: "WEBSITE" },
        { key: "WEB APP", label: "WEB APP" },
        { key: "AI TOOL", label: "AI TOOL" },
        { key: "APPLICATION", label: "APPLICATION" }
      ];
      vibeOptions.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isSelected = activeFilter === opt.key;
        btn.className = `filter-btn${isSelected ? " is-active" : ""}`;
        btn.setAttribute("aria-pressed", String(isSelected));
        btn.textContent = opt.label;
        btn.addEventListener("click", () => {
          activeFilter = opt.key;
          renderCollectionItems(cat);
          buildFilters(cat);
        });
        collectionFilters.appendChild(btn);
      });
      return;
    }

    const types = Array.isArray(cat.supportedTypes) ? cat.supportedTypes : [];
    if (types.length <= 1) {
      activeFilter = "all";
      return;
    }

    const filterOptions = [
      { key: "all", label: "ALL" },
      { key: "video", label: "VIDEOS" },
      { key: "image", label: "GRAPHICS" }
    ];

    filterOptions.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = activeFilter === opt.key;
      btn.className = `filter-btn${isSelected ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(isSelected));
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        activeFilter = opt.key;
        renderCollectionItems(cat);
        buildFilters(cat);
      });
      collectionFilters.appendChild(btn);
    });
  }

  function renderVibeCodingItems(items) {
    collectionGrid.classList.add("collection-grid--vibecode");

    items.forEach((project) => {
      const card = document.createElement("article");
      card.className = "vibecode-card";

      const projectName = project.name || project.title || "Untitled Build";
      const projectDesc = project.description || "";
      const projectType = (project.projectType || project.type || "WEBSITE").toUpperCase();
      const previewSrc = normalizeSafeUrl(project.previewImage || project.thumbnailUrl || "");
      const liveUrl = normalizeSafeUrl(project.liveUrl || project.url || "");
      const detailsUrl = normalizeSafeUrl(project.detailsUrl || "");

      const chrome = document.createElement("div");
      chrome.className = "vibecode-chrome";

      const dots = document.createElement("div");
      dots.className = "vibecode-dots";
      dots.setAttribute("aria-hidden", "true");
      dots.innerHTML = "<span></span><span></span><span></span>";

      const address = document.createElement("span");
      address.className = "vibecode-address";
      address.textContent = liveUrl ? formatDisplayUrl(liveUrl) : "vibe-coding://build";

      const badge = document.createElement("span");
      badge.className = "vibecode-type-badge";
      badge.textContent = projectType;

      chrome.appendChild(dots);
      chrome.appendChild(address);
      chrome.appendChild(badge);

      const viewport = document.createElement("div");
      viewport.className = "vibecode-viewport";
      if (previewSrc) {
        const img = document.createElement("img");
        img.className = "vibecode-preview-img";
        img.src = previewSrc;
        img.alt = project.previewAlt || project.alt || `${projectName} preview`;
        img.loading = "lazy";
        img.decoding = "async";
        viewport.appendChild(img);
      } else {
        const fallback = document.createElement("div");
        fallback.className = "vibecode-preview-fallback";
        fallback.textContent = `</> ${projectType}`;
        viewport.appendChild(fallback);
      }

      const body = document.createElement("div");
      body.className = "vibecode-body";

      const textWrap = document.createElement("div");
      const titleEl = document.createElement("h3");
      titleEl.className = "vibecode-title";
      titleEl.textContent = projectName;
      textWrap.appendChild(titleEl);

      if (projectDesc) {
        const descEl = document.createElement("p");
        descEl.className = "vibecode-desc";
        descEl.textContent = projectDesc;
        textWrap.appendChild(descEl);
      }

      const footer = document.createElement("div");
      footer.className = "vibecode-footer";

      const codeTag = document.createElement("span");
      codeTag.className = "vibecode-code-tag";
      codeTag.textContent = `// ${projectType}`;

      const actions = document.createElement("div");
      actions.className = "vibecode-actions";

      if (liveUrl) {
        const liveBtn = document.createElement("a");
        liveBtn.className = "vibecode-btn vibecode-btn--live";
        liveBtn.href = liveUrl;
        liveBtn.target = "_blank";
        liveBtn.rel = "noopener noreferrer";
        liveBtn.innerHTML = `<span>VISIT LIVE PROJECT</span><span aria-hidden="true">&#8599;</span>`;
        actions.appendChild(liveBtn);
      }

      if (detailsUrl) {
        const detailsBtn = document.createElement("a");
        detailsBtn.className = "vibecode-btn vibecode-btn--details";
        detailsBtn.href = detailsUrl;
        detailsBtn.target = "_blank";
        detailsBtn.rel = "noopener noreferrer";
        detailsBtn.textContent = "VIEW DETAILS";
        actions.appendChild(detailsBtn);
      }

      footer.appendChild(codeTag);
      footer.appendChild(actions);

      body.appendChild(textWrap);
      body.appendChild(footer);

      card.appendChild(chrome);
      card.appendChild(viewport);
      card.appendChild(body);
      collectionGrid.appendChild(card);
    });
  }

  function renderStandardItems(items) {
    collectionGrid.classList.remove("collection-grid--vibecode");
    const graphicItems = items.filter((item) => item.type === "image");

    items.forEach((project) => {
      const card = document.createElement("article");
      card.className = "project-card";

      const isVideo = project.type === "video";
      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = "project-thumb-btn";
      if (project.aspect) {
        thumbBtn.dataset.aspect = project.aspect;
      }
      thumbBtn.setAttribute(
        "aria-label",
        isVideo ? `Play video: ${project.title}` : `View artwork: ${project.title}`
      );

      const img = document.createElement("img");
      img.className = "project-thumb-img";
      img.src = project.thumbnailUrl;
      img.alt = project.thumbnailAlt || project.alt || `${project.title} preview`;
      img.loading = "lazy";
      img.decoding = "async";
      thumbBtn.appendChild(img);

      const pill = document.createElement("span");
      pill.className = "project-type-pill";
      pill.textContent = isVideo ? "VIDEO" : "GRAPHIC";
      thumbBtn.appendChild(pill);

      if (isVideo) {
        const play = document.createElement("span");
        play.className = "project-play-badge";
        play.setAttribute("aria-hidden", "true");
        play.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>`;
        thumbBtn.appendChild(play);
        thumbBtn.addEventListener("click", () => openVideoPlayer(project, thumbBtn));
      } else {
        const imgIdx = graphicItems.indexOf(project);
        thumbBtn.addEventListener("click", () =>
          openLightbox(graphicItems, Math.max(0, imgIdx), thumbBtn)
        );
      }

      const body = document.createElement("div");
      body.className = "project-card__body";

      const title = document.createElement("h3");
      title.className = "project-card__title";
      title.textContent = project.title;

      const meta = document.createElement("p");
      meta.className = "project-card__meta";
      meta.textContent = [project.client, project.year].filter(Boolean).join(" · ");

      body.appendChild(title);
      if (meta.textContent) body.appendChild(meta);

      card.appendChild(thumbBtn);
      card.appendChild(body);
      collectionGrid.appendChild(card);
    });
  }

  function renderCollectionItems(cat) {
    const allItems = Array.isArray(cat.projects) ? cat.projects : [];
    const isVibe = cat.layoutMode === "vibecode";

    const filtered =
      activeFilter === "all"
        ? allItems
        : allItems.filter((item) => {
            if (isVibe) {
              return (item.projectType || item.type || "").toUpperCase() === activeFilter;
            }
            return item.type === activeFilter;
          });

    collectionGrid.innerHTML = "";
    collectionGrid.classList.toggle("collection-grid--vibecode", isVibe);

    if (!filtered.length) {
      collectionEmpty.hidden = false;
      if (allItems.length === 0) {
        emptyCopy.textContent = isVibe
          ? "No websites, AI tools, or vibe-coded applications have been added yet."
          : `No published projects have been added to ${cat.title} yet.`;
      } else {
        emptyCopy.textContent = `No projects match the selected filter in ${cat.title}.`;
      }
      return;
    }

    collectionEmpty.hidden = true;

    if (isVibe) {
      renderVibeCodingItems(filtered);
    } else {
      renderStandardItems(filtered);
    }
  }

  function openCategory(id, pushHash) {
    const cat = categories.find((c) => c.id === id);
    if (!cat) {
      closeCategory(pushHash);
      return;
    }

    activeCategoryId = cat.id;
    activeFilter = "all";

    collectionIndex.textContent = cat.number;
    collectionEyebrow.textContent = cat.eyebrow;
    collectionTitle.textContent = cat.title;
    collectionDesc.textContent = cat.description;

    buildFilters(cat);
    buildCategoryTabs();
    renderCollectionItems(cat);

    categoriesView.hidden = true;
    collectionView.hidden = false;

    collectionView.style.animation = "none";
    void collectionView.offsetWidth;
    collectionView.style.animation = "";

    if (pushHash && window.location.hash !== `#${cat.id}`) {
      history.pushState(null, "", `#${cat.id}`);
    }

    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  function closeCategory(pushHash) {
    activeCategoryId = null;
    collectionView.hidden = true;
    categoriesView.hidden = false;

    if (pushHash && window.location.hash) {
      history.pushState(null, "", window.location.pathname + window.location.search);
    }
  }

  /* Click-to-Load Video Modal (unloads source & DOM node on close) */
  function openVideoPlayer(project, triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    videoPlayerStage.innerHTML = "";
    videoModalTitle.textContent = project.title || "Video Project";
    videoModalTag.textContent =
      [project.client, project.year].filter(Boolean).join(" · ") || "VIDEO";

    const driveId = extractDriveFileId(project);
    const directMp4 = (project.videoUrl || "").trim();

    if (directMp4 && !/drive\.google\.com/i.test(directMp4)) {
      const video = document.createElement("video");
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = directMp4;
      videoPlayerStage.appendChild(video);
    } else if (driveId) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview`;
      iframe.allow = "autoplay; fullscreen";
      iframe.allowFullscreen = true;
      iframe.title = project.title || "Google Drive Video Player";
      videoPlayerStage.appendChild(iframe);
    }

    videoModal.hidden = false;
    document.body.classList.add("modal-open");
    videoModalClose.focus();
  }

  function closeVideoPlayer() {
    if (videoModal.hidden) return;
    const video = videoPlayerStage.querySelector("video");
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    videoPlayerStage.innerHTML = "";
    videoModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  /* Full-Screen Graphic Lightbox */
  function renderLightboxSlide() {
    const item = activeImageList[activeImageIndex];
    if (!item) return;

    lightboxImg.src = item.fullUrl || item.thumbnailUrl;
    lightboxImg.alt = item.alt || item.thumbnailAlt || item.title || "Graphic design preview";
    lightboxTitle.textContent = item.title || "Graphic Design";
    lightboxCaption.textContent = [item.client, item.year].filter(Boolean).join(" · ");
    lightboxCounter.textContent = `${activeImageIndex + 1} / ${activeImageList.length}`;

    const hasMultiple = activeImageList.length > 1;
    lightboxPrev.hidden = !hasMultiple;
    lightboxNext.hidden = !hasMultiple;
  }

  function openLightbox(items, startIndex, triggerEl) {
    if (!items.length) return;
    lastTriggerEl = triggerEl || document.activeElement;
    activeImageList = items;
    activeImageIndex = startIndex;
    renderLightboxSlide();
    lightbox.hidden = false;
    document.body.classList.add("modal-open");
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightboxImg.removeAttribute("src");
    lightboxImg.alt = "";
    lightbox.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function stepLightbox(delta) {
    if (activeImageList.length <= 1) return;
    activeImageIndex =
      (activeImageIndex + delta + activeImageList.length) % activeImageList.length;
    renderLightboxSlide();
  }

  backBtn.addEventListener("click", () => closeCategory(true));
  emptyBackBtn.addEventListener("click", () => closeCategory(true));

  videoModalClose.addEventListener("click", closeVideoPlayer);
  videoModal.querySelector("[data-close-video]").addEventListener("click", closeVideoPlayer);

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.querySelector("[data-close-lightbox]").addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  lightboxNext.addEventListener("click", () => stepLightbox(1));

  const lightboxStage = lightbox.querySelector(".lightbox-stage");
  if (lightboxStage) {
    let touchStartX = 0;
    let touchStartY = 0;
    lightboxStage.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length === 1) {
          touchStartX = event.touches[0].clientX;
          touchStartY = event.touches[0].clientY;
        }
      },
      { passive: true }
    );
    lightboxStage.addEventListener(
      "touchend",
      (event) => {
        if (lightbox.hidden || event.changedTouches.length !== 1) return;
        const dx = event.changedTouches[0].clientX - touchStartX;
        const dy = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeVideoPlayer();
      closeLightbox();
    } else if (!lightbox.hidden && event.key === "ArrowLeft") {
      stepLightbox(-1);
    } else if (!lightbox.hidden && event.key === "ArrowRight") {
      stepLightbox(1);
    }
  });

  window.addEventListener("hashchange", () => {
    const hashId = window.location.hash.replace(/^#/, "");
    if (hashId) {
      openCategory(hashId, false);
    } else {
      closeCategory(false);
    }
  });

  buildCategoryCards();

  const initialHash = window.location.hash.replace(/^#/, "");
  if (initialHash) {
    openCategory(initialHash, false);
  }
})();
