(() => {
  const VISUAL_TEMPLATES = {
    ai: `
      <div class="cat-art cat-art--ai" aria-hidden="true">
        <div class="ai-ring ai-ring--outer"></div>
        <div class="ai-ring ai-ring--inner"></div>
        <div class="ai-core">
          <span class="ai-core__dot"></span>
        </div>
        <span class="ai-scanline"></span>
        <span class="ai-node ai-node--a"></span>
        <span class="ai-node ai-node--b"></span>
        <span class="ai-node ai-node--c"></span>
      </div>
    `,
    graphic: `
      <div class="cat-art cat-art--graphic" aria-hidden="true">
        <div class="poster-layer poster-layer--back">
          <span class="poster-line"></span>
        </div>
        <div class="poster-layer poster-layer--mid">
          <span class="poster-circle"></span>
          <span class="poster-line poster-line--short"></span>
        </div>
        <div class="poster-layer poster-layer--front">
          <span class="poster-badge">ART</span>
          <span class="poster-title-bar"></span>
          <span class="poster-sub-bar"></span>
        </div>
      </div>
    `,
    vibecode: `
      <div class="cat-art cat-art--vibecode" aria-hidden="true">
        <div class="vc-mini-window">
          <div class="vc-mini-bar">
            <span class="vc-dot vc-dot--red"></span>
            <span class="vc-dot"></span>
            <span class="vc-dot"></span>
            <span class="vc-mini-url">app://live</span>
          </div>
          <div class="vc-mini-body">
            <div class="vc-code-lines">
              <span class="vc-code-line vc-code-line--w1"></span>
              <span class="vc-code-line vc-code-line--w2 vc-code-line--red"></span>
              <span class="vc-code-line vc-code-line--w3"></span>
            </div>
            <div class="vc-mini-chip">&lt;/&gt;<span class="vc-cursor"></span></div>
          </div>
        </div>
      </div>
    `,
    editing: `
      <div class="cat-art cat-art--editing" aria-hidden="true">
        <div class="film-strip">
          <div class="film-holes">
            <span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="timeline-tracks">
            <div class="track-row">
              <span class="clip clip--red clip--a"></span>
              <span class="clip clip--b"></span>
            </div>
            <div class="track-row">
              <span class="clip clip--c"></span>
              <span class="clip clip--red clip--d"></span>
            </div>
            <span class="playhead"></span>
          </div>
          <div class="film-holes">
            <span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
        </div>
      </div>
    `,
    brand: `
      <div class="cat-art cat-art--brand" aria-hidden="true">
        <div class="brand-grid-stage">
          <span class="brand-circle brand-circle--outer"></span>
          <span class="brand-circle brand-circle--inner"></span>
          <span class="brand-axis brand-axis--x"></span>
          <span class="brand-axis brand-axis--y"></span>
          <div class="brand-monogram">
            <span>Aa</span>
          </div>
          <div class="brand-swatches">
            <span class="swatch swatch--red"></span>
            <span class="swatch swatch--white"></span>
            <span class="swatch swatch--dark"></span>
          </div>
        </div>
      </div>
    `
  };

  window.renderCategoryVisual = function renderCategoryVisual(kind) {
    return VISUAL_TEMPLATES[kind] || VISUAL_TEMPLATES.brand;
  };
})();
