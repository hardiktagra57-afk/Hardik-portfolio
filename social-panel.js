(() => {
  // Default routes point to the dedicated social profile pages.
  // Replace any value with an external https:// URL when ready to link out directly.
  const SOCIAL_LINKS = {
    youtube: "youtube.html",
    instagram: "instagram.html",
    linkedin: "linkedin.html",
    x: "x.html"
  };

  const tiles = document.querySelectorAll(".hex-tile[data-platform]");
  if (!tiles.length) return;

  tiles.forEach((tile) => {
    const platform = tile.getAttribute("data-platform");
    const url = platform && SOCIAL_LINKS[platform] ? SOCIAL_LINKS[platform].trim() : "";

    if (url) {
      tile.setAttribute("href", url);
      if (/^https?:\/\//i.test(url)) {
        tile.setAttribute("target", "_blank");
        tile.setAttribute("rel", "noopener noreferrer");
      } else {
        tile.removeAttribute("target");
        tile.removeAttribute("rel");
      }
      tile.dataset.ready = "true";
    } else {
      tile.setAttribute("href", "#");
      tile.dataset.ready = "false";
    }

    tile.addEventListener("click", (event) => {
      if (tile.dataset.ready !== "true") {
        event.preventDefault();
      }
      tile.classList.remove("is-clicked");
      void tile.offsetWidth;
      tile.classList.add("is-clicked");
      window.setTimeout(() => tile.classList.remove("is-clicked"), 320);
    });
  });
})();
