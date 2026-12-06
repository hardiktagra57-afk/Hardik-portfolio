(() => {
  // Add profile URLs here when ready (leave empty until provided).
  const SOCIAL_LINKS = {
    youtube: "",
    instagram: "",
    tiktok: "",
    hub: "",
    creator: "",
    linkedin: "",
    x: ""
  };

  const tiles = document.querySelectorAll(".hex-tile[data-platform]");
  if (!tiles.length) return;

  tiles.forEach((tile) => {
    const platform = tile.getAttribute("data-platform");
    const url = platform && SOCIAL_LINKS[platform] ? SOCIAL_LINKS[platform].trim() : "";

    if (url) {
      tile.setAttribute("href", url);
      tile.setAttribute("target", "_blank");
      tile.setAttribute("rel", "noopener noreferrer");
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
