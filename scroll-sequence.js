(() => {
  const FRAME_COUNT = 238;
  const FRAME_DIR = "Subject_transforms_between_refer_48c92f97_1080p-ezgif-split";
  const PRELOAD_CONCURRENCY = 8;
  const SMOOTHING_SPEED = 14;
  const WARM_WINDOW = 16;

  const container = document.getElementById("scroll-sequence");
  const canvas = document.getElementById("sequence-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const images = new Array(FRAME_COUNT);
  const loaded = new Uint8Array(FRAME_COUNT);
  const decoding = new Set();
  const stage = canvas.parentElement;

  let canvasWidth = 0;
  let canvasHeight = 0;
  let dpr = 1;
  let lastMaskKey = "";

  let targetFrame = 0;
  let currentFrame = 0;
  let lastDrawnKey = "";
  let rafId = 0;
  let lastTimestamp = 0;

  function frameSrc(index) {
    const num = String(index + 1).padStart(3, "0");
    return `${FRAME_DIR}/ezgif-frame-${num}.png`;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function resizeCanvas() {
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    dpr = canvasWidth <= 760
      ? Math.min(window.devicePixelRatio || 1, 1.5)
      : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvasWidth * dpr);
    canvas.height = Math.round(canvasHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    lastDrawnKey = "";
    lastMaskKey = "";
    updateTargetFromScroll();
    scheduleRender();
  }

  function updateTargetFromScroll() {
    const rect = container.getBoundingClientRect();
    const scrollable = container.offsetHeight - window.innerHeight;
    if (scrollable <= 0) {
      targetFrame = 0;
      return;
    }
    const progress = clamp(-rect.top / scrollable, 0, 1);
    targetFrame = progress * (FRAME_COUNT - 1);
    if (reducedMotionQuery.matches) {
      currentFrame = targetFrame;
    }
  }

  function findNearestLoaded(index) {
    if (loaded[index]) return index;
    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      const right = index + offset;
      if (right < FRAME_COUNT && loaded[right]) return right;
      const left = index - offset;
      if (left >= 0 && loaded[left]) return left;
    }
    return -1;
  }

  function getPortraitZone() {
    const topbar = document.querySelector(".hero-topbar");
    const heroLeft = document.querySelector(".hero-left");
    const socialCard = document.querySelector(".social-hex-card");
    const topH = topbar ? topbar.getBoundingClientRect().height : 48;
    const leftH = heroLeft ? heroLeft.getBoundingClientRect().height : 150;
    const cardH = socialCard ? socialCard.getBoundingClientRect().height : 140;
    return {
      topReserve: topH + 14,
      bottomReserve: leftH + cardH + 26
    };
  }

  function syncSilhouetteMask(rect) {
    if (!stage || !canvasWidth || !canvasHeight) return;
    const key = `${rect.dx.toFixed(1)}:${rect.dy.toFixed(1)}:${rect.dw.toFixed(1)}:${rect.dh.toFixed(1)}`;
    if (key === lastMaskKey) return;
    lastMaskKey = key;

    const headCx = ((rect.dx + rect.dw * 0.495) / canvasWidth) * 100;
    const headCy = ((rect.dy + rect.dh * 0.225) / canvasHeight) * 100;
    const headRx = ((rect.dw * 0.098) / canvasWidth) * 100;
    const headRy = ((rect.dh * 0.21) / canvasHeight) * 100;

    const bodyCx = ((rect.dx + rect.dw * 0.5) / canvasWidth) * 100;
    const bodyCy = ((rect.dy + rect.dh * 0.67) / canvasHeight) * 100;
    const bodyRx = ((rect.dw * 0.195) / canvasWidth) * 100;
    const bodyRy = ((rect.dh * 0.35) / canvasHeight) * 100;

    stage.style.setProperty("--head-cx", `${headCx.toFixed(2)}%`);
    stage.style.setProperty("--head-cy", `${headCy.toFixed(2)}%`);
    stage.style.setProperty("--head-rx", `${headRx.toFixed(2)}%`);
    stage.style.setProperty("--head-ry", `${headRy.toFixed(2)}%`);
    stage.style.setProperty("--body-cx", `${bodyCx.toFixed(2)}%`);
    stage.style.setProperty("--body-cy", `${bodyCy.toFixed(2)}%`);
    stage.style.setProperty("--body-rx", `${bodyRx.toFixed(2)}%`);
    stage.style.setProperty("--body-ry", `${bodyRy.toFixed(2)}%`);
  }

  function getDrawRect(img) {
    const iw = img.naturalWidth || 1920;
    const ih = img.naturalHeight || 1080;
    const aspect = canvasWidth / Math.max(1, canvasHeight);
    const isStackedLayout = canvasWidth <= 860 || (canvasWidth <= 1024 && aspect <= 1.02);

    if (isStackedLayout) {
      const { topReserve, bottomReserve } = getPortraitZone();
      const availBottom = Math.max(topReserve + 150, canvasHeight - bottomReserve + 32);
      const availH = Math.max(160, availBottom - topReserve);
      const maxSubjectW = canvasWidth * (canvasWidth <= 520 ? 1.44 : 1.24);
      const scale = Math.min(maxSubjectW / iw, availH / (ih * 0.86));
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (canvasWidth - dw) * 0.5;
      const dy = clamp(availBottom - dh, topReserve * 0.65, canvasHeight - dh);
      return { dx, dy, dw, dh, isStacked: true };
    }

    const scale = Math.min(canvasWidth / iw, canvasHeight / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (canvasWidth - dw) * 0.5;
    const dy = aspect < iw / ih
      ? Math.max(0, canvasHeight - dh)
      : (canvasHeight - dh) * 0.5;
    return { dx, dy, dw, dh, isStacked: false };
  }

  function drawFrameImage(img, alpha, rect) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, rect.dx, rect.dy, rect.dw, rect.dh);
  }

  function renderFrame() {
    const low = Math.floor(currentFrame);
    const high = Math.min(FRAME_COUNT - 1, Math.ceil(currentFrame));
    const blend = currentFrame - low;

    const lowIdx = findNearestLoaded(low);
    if (lowIdx === -1) return;

    const highIdx = high !== low ? findNearestLoaded(high) : lowIdx;
    const useBlend = highIdx !== lowIdx && blend > 0.01 && blend < 0.99;

    const drawKey = useBlend
      ? `${lowIdx}:${highIdx}:${blend.toFixed(3)}:${canvasWidth}x${canvasHeight}`
      : `${blend >= 0.99 ? highIdx : lowIdx}:${canvasWidth}x${canvasHeight}`;

    if (drawKey === lastDrawnKey) return;
    lastDrawnKey = drawKey;

    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const baseIdx = !useBlend && blend >= 0.99 ? highIdx : lowIdx;
    const baseImg = images[baseIdx];
    const rect = getDrawRect(baseImg);
    syncSilhouetteMask(rect);

    drawFrameImage(baseImg, 1, rect);

    if (useBlend) {
      drawFrameImage(images[highIdx], blend, rect);
    }

    ctx.globalAlpha = 1;

    // Mask baked-in frame corner watermark cleanly without modifying the 238 source PNG files
    const wmCx = rect.dx + rect.dw * 0.906;
    const wmCy = rect.dy + rect.dh * 0.833;
    const wmRadius = Math.max(rect.dw * 0.042, rect.dh * 0.068);
    const wmGrad = ctx.createRadialGradient(wmCx, wmCy, wmRadius * 0.45, wmCx, wmCy, wmRadius);
    wmGrad.addColorStop(0, "rgba(0, 0, 0, 1)");
    wmGrad.addColorStop(0.65, "rgba(0, 0, 0, 0.96)");
    wmGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = wmGrad;
    ctx.beginPath();
    ctx.arc(wmCx, wmCy, wmRadius, 0, Math.PI * 2);
    ctx.fill();

    if (rect.dy > 1) {
      const feather = Math.min(32, rect.dh * 0.08);
      const grad = ctx.createLinearGradient(0, rect.dy, 0, rect.dy + feather);
      grad.addColorStop(0, "#000000");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(rect.dx, rect.dy, rect.dw, feather);
    }

    if (rect.isStacked && rect.dy + rect.dh < canvasHeight - 1) {
      const botFeather = Math.min(54, rect.dh * 0.18);
      const botY = rect.dy + rect.dh - botFeather;
      const bGrad = ctx.createLinearGradient(0, botY, 0, rect.dy + rect.dh);
      bGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      bGrad.addColorStop(1, "#000000");
      ctx.fillStyle = bGrad;
      ctx.fillRect(Math.max(0, rect.dx), botY, Math.min(canvasWidth, rect.dw), botFeather);
    }
  }

  function warmNearbyFrames(center) {
    const start = Math.max(0, Math.round(center) - 4);
    const end = Math.min(FRAME_COUNT - 1, Math.round(center) + WARM_WINDOW);
    for (let i = start; i <= end; i++) {
      const img = images[i];
      if (loaded[i] && img && typeof img.decode === "function" && !decoding.has(i)) {
        decoding.add(i);
        img.decode().catch(() => {}).finally(() => {
          decoding.delete(i);
        });
      }
    }
  }

  function tick(timestamp) {
    rafId = 0;
    const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 1 / 60;
    lastTimestamp = timestamp;

    const diff = targetFrame - currentFrame;
    if (Math.abs(diff) < 0.002 || reducedMotionQuery.matches) {
      currentFrame = targetFrame;
    } else {
      const factor = 1 - Math.exp(-SMOOTHING_SPEED * dt);
      currentFrame += diff * factor;
    }

    renderFrame();
    warmNearbyFrames(currentFrame);

    if (currentFrame !== targetFrame) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastTimestamp = 0;
    }
  }

  function scheduleRender() {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function buildStrideOrder(count) {
    const order = [];
    const seen = new Uint8Array(count);
    const strides = [16, 8, 4, 2, 1];
    for (const stride of strides) {
      for (let i = 0; i < count; i += stride) {
        if (!seen[i]) {
          seen[i] = 1;
          order.push(i);
        }
      }
    }
    return order;
  }

  function loadFrame(index) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.src = frameSrc(index);
      images[index] = img;

      const finish = () => {
        loaded[index] = 1;
        if (index === 0 || Math.abs(index - currentFrame) <= 2) {
          lastDrawnKey = "";
          scheduleRender();
        }
        resolve();
      };

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
      };

      img.onerror = () => resolve();
    });
  }

  function getPreloadConcurrency() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || /^(slow-2g|2g|3g)$/i.test(conn.effectiveType || ""))) {
      return 2;
    }
    return window.innerWidth <= 760 ? 4 : PRELOAD_CONCURRENCY;
  }

  async function preloadAll() {
    await loadFrame(0);
    const queue = buildStrideOrder(FRAME_COUNT).filter((i) => i !== 0);
    let cursor = 0;

    async function worker() {
      while (cursor < queue.length) {
        const index = queue[cursor++];
        await loadFrame(index);
      }
    }

    const workers = Array.from({ length: getPreloadConcurrency() }, worker);
    await Promise.all(workers);
  }

  window.addEventListener(
    "scroll",
    () => {
      updateTargetFromScroll();
      scheduleRender();
    },
    { passive: true }
  );

  window.addEventListener("resize", resizeCanvas, { passive: true });

  resizeCanvas();
  preloadAll();
})();
