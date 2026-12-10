/**
 * Renderer and interactive demo behaviors for HARDIK's 4 social profile pages:
 * youtube.html, instagram.html, linkedin.html, and x.html.
 */
(() => {
  "use strict";

  const root = document.getElementById("social-profile-root");
  const modal = document.getElementById("social-preview-modal");
  const modalTag = document.getElementById("modal-preview-tag");
  const modalTitle = document.getElementById("modal-preview-title");
  const modalStage = document.getElementById("modal-preview-stage");
  const modalDesc = document.getElementById("modal-preview-desc");
  const modalClose = document.getElementById("modal-preview-close");

  if (!root || !window.SOCIAL_PROFILES) {
    return;
  }

  const profileKey = document.body.dataset.profile;
  const profile = window.SOCIAL_PROFILES[profileKey];
  if (!profile) {
    return;
  }

  if (profile.pageTitle) {
    document.title = profile.pageTitle;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderAvatar(avatarUrl, monogram, extraClass, showHint = true) {
    if (avatarUrl) {
      return `
        <div class="s-avatar ${extraClass}">
          <img src="${escapeHtml(avatarUrl)}" alt="HARDIK (Musician Boy) profile portrait" loading="lazy" decoding="async" />
        </div>
      `;
    }
    return `
      <div class="s-avatar ${extraClass}" aria-label="Profile image placeholder">
        <span class="s-avatar__monogram">${escapeHtml(monogram || "H")}</span>
        ${showHint ? '<span class="s-avatar__hint">Photo</span>' : ""}
      </div>
    `;
  }

  function renderBanner(bannerUrl, label, extraClass) {
    if (bannerUrl) {
      return `
        <div class="s-banner ${extraClass}">
          <img src="${escapeHtml(bannerUrl)}" alt="HARDIK ${escapeHtml(profileKey)} showcase banner" loading="lazy" decoding="async" />
        </div>
      `;
    }
    return `
      <div class="s-banner ${extraClass}">
        <span class="s-banner__label">${escapeHtml(label)}</span>
      </div>
    `;
  }

  function playTriangleSvg() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12 8 5.2Z"/></svg>`;
  }

  function renderDemoFooterNote(fileHint) {
    return `
      <aside class="s-demo-note" aria-label="Demo profile placeholder note">
        <span><strong>Demo Profile Layout:</strong> All profile visuals, metrics, bios, and media cards are editable placeholders ready for your assets.</span>
        <code>${escapeHtml(fileHint || "social-profiles-data.js")}</code>
      </aside>
    `;
  }

  let lastTriggerEl = null;

  function openPreviewModal({ tag, title, meta, description }, triggerEl) {
    if (!modal) return;
    lastTriggerEl = triggerEl || document.activeElement;
    modalTag.textContent = tag || "DEMO PREVIEW";
    modalTitle.textContent = title || "Placeholder Slot";
    modalStage.innerHTML = `
      <div>
        <span class="s-badge" style="margin-bottom:10px;">${escapeHtml(tag || "PLACEHOLDER")}</span>
        <p style="margin:0;color:var(--text-white);font-weight:600;font-size:15px;">${escapeHtml(meta || "Replace this demo slot with an embed, image, or video file.")}</p>
      </div>
    `;
    modalDesc.textContent = description || "";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modalClose?.focus();
  }

  function closePreviewModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  }

  if (modal) {
    modalClose?.addEventListener("click", closePreviewModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closePreviewModal();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closePreviewModal();
      }
    });
  }

  function bindToggleButton(button, defaultText, activeText) {
    if (!button) return;
    button.addEventListener("click", () => {
      const isActive = button.getAttribute("aria-pressed") === "true";
      const next = !isActive;
      button.setAttribute("aria-pressed", String(next));
      button.classList.toggle("s-btn--active", next);
      button.classList.toggle("s-btn--primary", !next);
      button.textContent = next ? activeText : defaultText;
    });
  }

  function renderYouTube(data) {
    const featured = data.featured;
    const videoCardsHtml = data.videos
      .map(
        (video) => `
          <article class="s-card yt-video-card" data-preview-id="${escapeHtml(video.id)}" tabindex="0" role="button" aria-label="Preview ${escapeHtml(video.title)}">
            <div class="yt-thumb">
              ${video.thumbnailUrl ? `<img src="${escapeHtml(video.thumbnailUrl)}" alt="${escapeHtml(video.title)}" />` : `<div class="yt-play-btn">${playTriangleSvg()}</div>`}
              <span class="yt-thumb-tag">${escapeHtml(video.tag)}</span>
              <span class="yt-duration">${escapeHtml(video.duration)}</span>
            </div>
            <div>
              <h3 class="yt-video-title">${escapeHtml(video.title)}</h3>
              <div class="yt-video-meta">${escapeHtml(video.meta)}</div>
            </div>
          </article>
        `
      )
      .join("");

    root.innerHTML = `
      <section class="profile-reveal yt-page" aria-label="YouTube channel profile">
        ${renderBanner(data.bannerUrl, data.bannerLabel, "yt-banner")}

        <header class="yt-header">
          <div class="yt-identity">
            ${renderAvatar(data.avatarUrl, data.avatarMonogram, "yt-avatar")}
            <div style="min-width:0;">
              <span class="s-badge">${escapeHtml(data.platformLabel)}</span>
              <h1 class="yt-title">${escapeHtml(data.channelName)}</h1>
              <div class="yt-meta-row">
                <span class="yt-meta-handle">${escapeHtml(data.handle)}</span>
                ${data.stats.map((s) => `<span>· ${escapeHtml(s.value)}</span>`).join("")}
              </div>
              <p class="yt-bio">${escapeHtml(data.bio)}</p>
            </div>
          </div>

          <div class="yt-actions">
            <button type="button" id="yt-subscribe-btn" class="s-btn s-btn--primary" aria-pressed="false">Subscribe (Demo)</button>
            <a href="freelance-projects.html" class="s-btn">View Projects</a>
          </div>
        </header>

        <section class="s-card yt-featured" aria-label="Featured video">
          <div class="yt-thumb" data-preview-id="${escapeHtml(featured.id)}" tabindex="0" role="button" aria-label="Preview featured video ${escapeHtml(featured.title)}">
            ${featured.thumbnailUrl ? `<img src="${escapeHtml(featured.thumbnailUrl)}" alt="${escapeHtml(featured.title)}" />` : `<div class="yt-play-btn">${playTriangleSvg()}</div>`}
            <span class="yt-thumb-tag">FEATURED TRAILER</span>
            <span class="yt-duration">${escapeHtml(featured.duration)}</span>
          </div>
          <div>
            <span class="s-badge" style="margin-bottom:12px;">${escapeHtml(featured.badge)}</span>
            <h2 class="s-section-title" style="margin-bottom:10px;">${escapeHtml(featured.title)}</h2>
            <p class="s-subtle" style="margin:0 0 14px;">${escapeHtml(featured.description)}</p>
            <p class="yt-video-meta" style="margin:0 0 18px;">${escapeHtml(featured.meta)}</p>
            <button type="button" class="s-btn s-btn--primary" data-preview-id="${escapeHtml(featured.id)}">Open Preview Slot</button>
          </div>
        </section>

        <section class="yt-grid-wrap" aria-label="Uploaded videos placeholder grid">
          <div class="s-section-head">
            <h2 class="s-section-title">Channel Videos</h2>
            <span class="s-subtle">Click any video card to inspect its placeholder slot</span>
          </div>
          <div class="yt-video-grid">${videoCardsHtml}</div>
        </section>

        ${renderDemoFooterNote("social-profiles-data.js → youtube")}
      </section>
    `;

    bindToggleButton(
      document.getElementById("yt-subscribe-btn"),
      "Subscribe (Demo)",
      "Subscribed (Demo)"
    );

    const lookup = new Map([[featured.id, featured], ...data.videos.map((v) => [v.id, v])]);
    root.querySelectorAll("[data-preview-id]").forEach((el) => {
      const openItem = () => {
        const item = lookup.get(el.getAttribute("data-preview-id"));
        if (!item) return;
        openPreviewModal({
          tag: item.tag || "FEATURED VIDEO",
          title: item.title,
          meta: `${item.duration} · ${item.meta}`,
          description: item.description
        }, el);
      };
      el.addEventListener("click", openItem);
      if (el.getAttribute("role") === "button") {
        el.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openItem();
          }
        });
      }
    });
  }

  function renderInstagram(data) {
    let activeTab = "all";

    const postsMarkup = (filter) =>
      data.posts
        .filter((post) => filter === "all" || post.type === filter)
        .map(
          (post) => `
            <button type="button" class="ig-post" data-ig-id="${escapeHtml(post.id)}" aria-label="Open ${escapeHtml(post.title)}">
              ${post.imageUrl ? `<img src="${escapeHtml(post.imageUrl)}" alt="${escapeHtml(post.title)}" />` : ""}
              <span class="ig-post__tag">${escapeHtml(post.tag)}</span>
              <span class="ig-post__title">${escapeHtml(post.title)}</span>
            </button>
          `
        )
        .join("");

    root.innerHTML = `
      <section class="profile-reveal ig-wrap" aria-label="Instagram profile">
        <header class="s-card ig-header">
          <div class="ig-ring">
            ${renderAvatar(data.avatarUrl, data.avatarMonogram, "ig-avatar")}
          </div>

          <div style="min-width:0;">
            <div class="ig-top-row">
              <h1 class="ig-username">@${escapeHtml(data.username)}</h1>
              <span class="s-badge">DEMO PROFILE</span>
            </div>

            <div class="yt-actions" style="margin-top:12px;">
              <button type="button" id="ig-follow-btn" class="s-btn s-btn--primary" aria-pressed="false">Follow (Demo)</button>
              <a href="freelance-projects.html" class="s-btn">Portfolio Work</a>
            </div>

            <div class="ig-stats">
              ${data.stats
                .map(
                  (stat) => `
                    <div class="ig-stat">
                      <strong>${escapeHtml(stat.value)}</strong>
                      <span>${escapeHtml(stat.label)}</span>
                    </div>
                  `
                )
                .join("")}
            </div>

            <h2 class="ig-bio-name">${escapeHtml(data.displayName)}</h2>
            <p class="ig-bio-category">${escapeHtml(data.categoryTag)}</p>
            <ul class="ig-bio-lines">
              ${data.bioLines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
            </ul>
          </div>
        </header>

        <div class="ig-highlights" aria-label="Story highlights placeholders">
          ${data.highlights
            .map(
              (hl) => `
                <div class="ig-highlight">
                  <div class="ig-highlight__circle">${escapeHtml(hl.code)}</div>
                  <span class="ig-highlight__label">${escapeHtml(hl.label)}</span>
                </div>
              `
            )
            .join("")}
        </div>

        <div class="ig-tabs" role="tablist" aria-label="Instagram grid filter">
          <button type="button" class="ig-tab-btn ig-tab-btn--active" data-ig-tab="all" role="tab" aria-selected="true">All Posts</button>
          <button type="button" class="ig-tab-btn" data-ig-tab="reels" role="tab" aria-selected="false">Reels</button>
        </div>

        <div id="ig-grid-container" class="ig-grid">
          ${postsMarkup(activeTab)}
        </div>

        ${renderDemoFooterNote("social-profiles-data.js → instagram")}
      </section>
    `;

    bindToggleButton(
      document.getElementById("ig-follow-btn"),
      "Follow (Demo)",
      "Following (Demo)"
    );

    const gridContainer = document.getElementById("ig-grid-container");
    const postMap = new Map(data.posts.map((p) => [p.id, p]));

    const bindPostClicks = () => {
      gridContainer.querySelectorAll("[data-ig-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = postMap.get(btn.getAttribute("data-ig-id"));
          if (!item) return;
          openPreviewModal({
            tag: item.tag,
            title: item.title,
            meta: `Instagram ${item.type === "reels" ? "Reel" : "Post"} Placeholder (${item.aspect})`,
            description: item.caption
          }, btn);
        });
      });
    };

    bindPostClicks();

    root.querySelectorAll("[data-ig-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        activeTab = tabBtn.getAttribute("data-ig-tab");
        root.querySelectorAll("[data-ig-tab]").forEach((b) => {
          const isMatch = b === tabBtn;
          b.classList.toggle("ig-tab-btn--active", isMatch);
          b.setAttribute("aria-selected", String(isMatch));
        });
        gridContainer.innerHTML = postsMarkup(activeTab);
        bindPostClicks();
      });
    });
  }

  function renderLinkedIn(data) {
    root.innerHTML = `
      <section class="profile-reveal li-layout" aria-label="LinkedIn professional profile">
        <div class="li-stack">
          <article class="s-card li-hero-card">
            ${renderBanner(data.bannerUrl, data.bannerLabel, "li-banner")}
            <div class="li-hero-body">
              <div class="li-avatar-row">
                ${renderAvatar(data.avatarUrl, data.avatarMonogram, "li-avatar")}
                <span class="s-badge">${escapeHtml(data.availability)}</span>
              </div>

              <h1 class="li-name">${escapeHtml(data.name)}</h1>
              <p class="li-headline">${escapeHtml(data.headline)}</p>
              <p class="li-location">${escapeHtml(data.location)}</p>

              <div class="yt-actions">
                <button type="button" id="li-connect-btn" class="s-btn s-btn--primary" aria-pressed="false">Connect (Demo)</button>
                <a href="freelance-projects.html" class="s-btn">Explore Freelance Work</a>
              </div>
            </div>
          </article>

          <article class="s-card li-card-pad">
            <div class="s-section-head">
              <h2 class="s-section-title">About</h2>
              <span class="s-badge">EDITABLE BIO</span>
            </div>
            <p class="s-subtle" style="margin:0;">${escapeHtml(data.about)}</p>
          </article>

          <article class="s-card li-card-pad">
            <div class="s-section-head">
              <h2 class="s-section-title">Featured Portfolio</h2>
              <a href="freelance-projects.html" class="s-subtle" style="color:#ff9ca0;text-decoration:none;font-weight:600;">Open All →</a>
            </div>
            <div class="li-featured-grid">
              ${data.featuredProjects
                .map(
                  (proj) => `
                    <a class="li-project-card" href="${escapeHtml(proj.href)}">
                      <span class="s-badge" style="align-self:flex-start;">${escapeHtml(proj.category)}</span>
                      <strong style="font-size:15px;color:var(--text-white);line-height:1.35;">${escapeHtml(proj.title)}</strong>
                      <span class="s-subtle" style="font-size:12.5px;">${escapeHtml(proj.summary)}</span>
                    </a>
                  `
                )
                .join("")}
            </div>
          </article>

          <article class="s-card li-card-pad">
            <div class="s-section-head">
              <h2 class="s-section-title">Experience</h2>
              <span class="s-subtle">Editable placeholder entries</span>
            </div>
            <div class="li-exp-list">
              ${data.experience
                .map(
                  (exp) => `
                    <div class="li-exp-item">
                      <h3 class="li-exp-role">${escapeHtml(exp.role)}</h3>
                      <div class="li-exp-org">${escapeHtml(exp.org)} · ${escapeHtml(exp.period)}</div>
                      <p class="s-subtle" style="margin:0;font-size:13px;">${escapeHtml(exp.summary)}</p>
                    </div>
                  `
                )
                .join("")}
            </div>
          </article>
        </div>

        <aside class="li-stack" aria-label="Profile overview and skills">
          <section class="s-card li-card-pad">
            <h2 class="s-section-title" style="font-size:22px;margin-bottom:10px;">Profile Snapshot</h2>
            ${data.stats
              .map(
                (stat) => `
                  <div class="li-stat-box">
                    <span style="color:var(--text-muted);">${escapeHtml(stat.label)}</span>
                    <strong style="color:var(--text-white);">${escapeHtml(stat.value)}</strong>
                  </div>
                `
              )
              .join("")}
          </section>

          <section class="s-card li-card-pad">
            <h2 class="s-section-title" style="font-size:22px;margin-bottom:14px;">Core Capabilities</h2>
            <div class="li-skills-wrap">
              ${data.skills.map((skill) => `<span class="li-skill-chip">${escapeHtml(skill)}</span>`).join("")}
            </div>
          </section>

          ${renderDemoFooterNote("social-profiles-data.js → linkedin")}
        </aside>
      </section>
    `;

    bindToggleButton(
      document.getElementById("li-connect-btn"),
      "Connect (Demo)",
      "Pending (Demo)"
    );
  }

  function renderX(data) {
    let activeTab = "posts";

    const filterPosts = (tab) => {
      if (tab === "media") return data.posts.filter((p) => p.hasMedia);
      if (tab === "likes") return data.posts.filter((p) => p.tab === "likes");
      return data.posts.filter((p) => p.tab !== "likes");
    };

    const postsMarkup = (tab) =>
      filterPosts(tab)
        .map(
          (post) => `
            <article class="s-card x-post ${post.pinned ? "x-post--pinned" : ""}">
              <div class="x-post__head">
                <div class="x-post__author">
                  ${renderAvatar(data.avatarUrl, data.avatarMonogram, "x-post__mini-avatar", false)}
                  <div>
                    <div style="font-weight:700;font-size:14px;color:var(--text-white);">${escapeHtml(data.name)}</div>
                    <div style="font-size:12px;color:var(--text-dim);">${escapeHtml(data.handle)} · ${escapeHtml(post.timestamp)}</div>
                  </div>
                </div>
                <span class="s-badge">${escapeHtml(post.pinned ? "PINNED POST" : post.tag)}</span>
              </div>

              <p class="x-post__body">${escapeHtml(post.body)}</p>

              ${
                post.hasMedia
                  ? `<div class="x-post__media" data-x-media="${escapeHtml(post.id)}" tabindex="0" role="button" aria-label="Preview media for ${escapeHtml(post.tag)}">${escapeHtml(post.mediaTitle || "Media Attachment Placeholder")}</div>`
                  : ""
              }

              <div class="x-post__actions">
                <button type="button" class="x-action-chip" data-x-like="${escapeHtml(post.id)}" aria-pressed="false">
                  ♥ <span data-like-count>${escapeHtml(post.likes)}</span> Likes (Demo)
                </button>
                <a href="freelance-projects.html" class="x-action-chip" style="text-decoration:none;">↗ Portfolio</a>
              </div>
            </article>
          `
        )
        .join("");

    root.innerHTML = `
      <section class="profile-reveal x-wrap" aria-label="X profile">
        <article class="s-card x-profile-card">
          ${renderBanner(data.bannerUrl, data.bannerLabel, "x-banner")}

          <div class="x-profile-body">
            <div class="x-avatar-row">
              ${renderAvatar(data.avatarUrl, data.avatarMonogram, "x-avatar")}
              <div class="yt-actions">
                <button type="button" id="x-follow-btn" class="s-btn s-btn--primary" aria-pressed="false">Follow (Demo)</button>
              </div>
            </div>

            <h1 class="x-name">${escapeHtml(data.name)}</h1>
            <div class="x-handle">${escapeHtml(data.handle)} · ${escapeHtml(data.platformLabel)}</div>
            <p class="s-subtle" style="margin:0;color:var(--text-white);">${escapeHtml(data.bio)}</p>

            <div class="x-meta-list">
              ${data.meta.map((item) => `<span>${escapeHtml(item.label)}: <strong style="color:var(--text-muted);font-weight:600;">${escapeHtml(item.value)}</strong></span>`).join("")}
            </div>

            <div class="x-counts">
              ${data.stats.map((stat) => `<span><strong>${escapeHtml(stat.value)}</strong> ${escapeHtml(stat.label)}</span>`).join("")}
            </div>
          </div>

          <div class="x-tabs" role="tablist" aria-label="X profile timeline tabs">
            <button type="button" class="x-tab-btn x-tab-btn--active" data-x-tab="posts" role="tab" aria-selected="true">Posts</button>
            <button type="button" class="x-tab-btn" data-x-tab="media" role="tab" aria-selected="false">Media</button>
            <button type="button" class="x-tab-btn" data-x-tab="likes" role="tab" aria-selected="false">Saved</button>
          </div>
        </article>

        <div id="x-feed-container" class="x-feed">
          ${postsMarkup(activeTab)}
        </div>

        ${renderDemoFooterNote("social-profiles-data.js → x")}
      </section>
    `;

    bindToggleButton(
      document.getElementById("x-follow-btn"),
      "Follow (Demo)",
      "Following (Demo)"
    );

    const feedContainer = document.getElementById("x-feed-container");
    const postMap = new Map(data.posts.map((p) => [p.id, p]));

    const bindFeedEvents = () => {
      feedContainer.querySelectorAll("[data-x-like]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const liked = btn.getAttribute("aria-pressed") === "true";
          const next = !liked;
          btn.setAttribute("aria-pressed", String(next));
          btn.classList.toggle("x-action-chip--active", next);
          const countEl = btn.querySelector("[data-like-count]");
          if (countEl) {
            countEl.textContent = next ? "1" : "0";
          }
        });
      });

      feedContainer.querySelectorAll("[data-x-media]").forEach((mediaBox) => {
        const openItem = () => {
          const post = postMap.get(mediaBox.getAttribute("data-x-media"));
          if (!post) return;
          openPreviewModal({
            tag: post.tag,
            title: post.mediaTitle || post.tag,
            meta: `X Media Placeholder · ${post.timestamp}`,
            description: post.body
          }, mediaBox);
        };
        mediaBox.addEventListener("click", openItem);
        mediaBox.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openItem();
          }
        });
      });
    };

    bindFeedEvents();

    root.querySelectorAll("[data-x-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        activeTab = tabBtn.getAttribute("data-x-tab");
        root.querySelectorAll("[data-x-tab]").forEach((b) => {
          const isMatch = b === tabBtn;
          b.classList.toggle("x-tab-btn--active", isMatch);
          b.setAttribute("aria-selected", String(isMatch));
        });
        feedContainer.innerHTML = postsMarkup(activeTab);
        bindFeedEvents();
      });
    });
  }

  const renderers = {
    youtube: renderYouTube,
    instagram: renderInstagram,
    linkedin: renderLinkedIn,
    x: renderX
  };

  renderers[profileKey]?.(profile);
})();
