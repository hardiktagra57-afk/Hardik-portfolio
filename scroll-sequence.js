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

  let canvasWidth = 0;
  let canvasHeight = 0;
  let dpr = 1;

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
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    canvas.width = Math.round(canvasWidth * dpr);
    canvas.height = Math.round(canvasHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    lastDrawnKey = "";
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

  function getDrawRect(img) {
    const iw = img.naturalWidth || 1920;
    const ih = img.naturalHeight || 1080;
    const scale = Math.min(canvasWidth / iw, canvasHeight / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (canvasWidth - dw) * 0.5;
    const dy = canvasWidth / canvasHeight < iw / ih
      ? canvasHeight - dh
      : (canvasHeight - dh) * 0.5;
    return { dx, dy, dw, dh };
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

    drawFrameImage(baseImg, 1, rect);

    if (useBlend) {
      drawFrameImage(images[highIdx], blend, rect);
    }

    ctx.globalAlpha = 1;

    if (rect.dy > 1) {
      const feather = Math.min(32, rect.dh * 0.08);
      const grad = ctx.createLinearGradient(0, rect.dy, 0, rect.dy + feather);
      grad.addColorStop(0, "#000000");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(rect.dx, rect.dy, rect.dw, feather);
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

    const workers = Array.from({ length: PRELOAD_CONCURRENCY }, worker);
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

  function updateAmsterdamTime() {
    const el = document.getElementById("local-time");
    if (!el) return;
    try {
      const now = new Date();
      const timeStr = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Amsterdam",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(now);
      const tzPart = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Amsterdam",
        timeZoneName: "shortOffset"
      })
        .formatToParts(now)
        .find((p) => p.type === "timeZoneName");
      const offset = tzPart ? tzPart.value : "GMT+2";
      el.textContent = `${timeStr} ${offset} · Local time`;
    } catch {
      el.textContent = "15:40 GMT+2 · Local time";
    }
  }

  resizeCanvas();
  preloadAll();
  updateAmsterdamTime();
  setInterval(updateAmsterdamTime, 30000);
})();
