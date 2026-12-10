(() => {
  const canvas = document.getElementById("ambient-bg-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let elapsed = 0;
  let lastTimestamp = 0;
  let particles = [];

  function createRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildParticles() {
    const isMobile = width <= 760;
    const count = isMobile ? 16 : 34;
    const rand = createRng(481516);

    particles = Array.from({ length: count }, () => {
      // Favor outer ambient zones while still allowing subtle upper-backdrop drift
      const sideBias = rand();
      let xNorm;
      if (sideBias < 0.38) {
        xNorm = 0.04 + rand() * 0.31;
      } else if (sideBias < 0.76) {
        xNorm = 0.65 + rand() * 0.31;
      } else {
        xNorm = 0.25 + rand() * 0.5;
      }

      return {
        xNorm,
        yNorm: rand(),
        radius: (isMobile ? 0.9 : 1.0) + rand() * 1.4,
        speedY: 0.012 + rand() * 0.02,
        swayAmp: 0.008 + rand() * 0.016,
        swayFreq: 0.35 + rand() * 0.55,
        twinkleFreq: 0.6 + rand() * 1.1,
        phase: rand() * Math.PI * 2,
        baseAlpha: 0.16 + rand() * 0.34,
        warmTint: rand() > 0.35
      };
    });
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = width <= 760 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildParticles();
    render(elapsed);
  }

  function drawLightStreaks(t) {
    const streaks = [
      {
        cx: 0.22 + Math.sin(t * 0.18) * 0.04,
        cy: 0.34 + Math.cos(t * 0.14) * 0.03,
        angle: -0.46 + Math.sin(t * 0.12) * 0.03,
        len: Math.max(width, height) * 0.58,
        thickness: Math.max(width, height) * 0.11,
        alpha: 0.075 + Math.sin(t * 0.35) * 0.015
      },
      {
        cx: 0.78 + Math.cos(t * 0.16 + 1.2) * 0.04,
        cy: 0.32 + Math.sin(t * 0.13 + 0.7) * 0.035,
        angle: 0.42 + Math.cos(t * 0.11) * 0.025,
        len: Math.max(width, height) * 0.54,
        thickness: Math.max(width, height) * 0.1,
        alpha: 0.068 + Math.cos(t * 0.3 + 0.8) * 0.015
      },
      {
        cx: 0.5 + Math.sin(t * 0.11 + 2.4) * 0.08,
        cy: 0.52 + Math.cos(t * 0.15 + 1.9) * 0.02,
        angle: -0.08 + Math.sin(t * 0.09) * 0.02,
        len: width * 0.76,
        thickness: height * 0.085,
        alpha: 0.045 + Math.sin(t * 0.28 + 1.5) * 0.012
      }
    ];

    for (const s of streaks) {
      ctx.save();
      ctx.translate(s.cx * width, s.cy * height);
      ctx.rotate(s.angle);
      ctx.scale(1, s.thickness / s.len);

      const radius = s.len * 0.5;
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      grad.addColorStop(0, `rgba(255, 52, 62, ${s.alpha.toFixed(4)})`);
      grad.addColorStop(0.42, `rgba(215, 20, 28, ${(s.alpha * 0.45).toFixed(4)})`);
      grad.addColorStop(1, "rgba(230, 28, 36, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawWaveform(t) {
    const isMobile = width <= 760;
    const isStacked = width <= 860 || (width <= 1024 && width / Math.max(1, height) <= 1.02);
    const baseY = height * (isStacked ? 0.44 : 0.555);
    const maxAmp = isMobile ? 12 : Math.min(22, height * 0.026);
    const step = isMobile ? 6 : 8;

    const waves = [
      {
        freq: 2.2,
        speed: 1.35,
        ampScale: 1.0,
        phase: 0,
        stroke: "rgba(235, 30, 40, 0.34)",
        glow: "rgba(230, 28, 36, 0.14)",
        lineWidth: 1.35,
        glowWidth: 5
      },
      {
        freq: 3.6,
        speed: -1.05,
        ampScale: 0.62,
        phase: 1.4,
        stroke: "rgba(255, 74, 84, 0.22)",
        glow: null,
        lineWidth: 1.0,
        glowWidth: 0
      },
      {
        freq: 1.4,
        speed: 0.72,
        ampScale: 0.78,
        phase: 2.9,
        stroke: "rgba(180, 16, 24, 0.2)",
        glow: null,
        lineWidth: 0.9,
        glowWidth: 0
      }
    ];

    const breathe = 0.8 + 0.2 * Math.sin(t * 0.75);

    for (const w of waves) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        const u = x / width;
        const envelope = Math.pow(Math.sin(Math.PI * u), 1.35);
        const carrier = Math.sin(u * Math.PI * 2 * w.freq + t * w.speed + w.phase);
        const harmonic = 0.35 * Math.sin(u * Math.PI * 2 * (w.freq * 1.85) - t * w.speed * 0.7 + w.phase);
        const y = baseY + (carrier + harmonic) * maxAmp * w.ampScale * breathe * envelope;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      if (w.glow) {
        ctx.strokeStyle = w.glow;
        ctx.lineWidth = w.glowWidth;
        ctx.stroke();
      }

      ctx.strokeStyle = w.stroke;
      ctx.lineWidth = w.lineWidth;
      ctx.stroke();
    }
  }

  function drawParticles(t) {
    for (const p of particles) {
      // Seamless vertical wrap across [-0.04, 1.04]
      const rawY = (p.yNorm - t * p.speedY) % 1.08;
      const yNorm = (rawY < -0.04 ? rawY + 1.08 : rawY);
      const x = (p.xNorm + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * width;
      const y = yNorm * height;

      const twinkle = 0.55 + 0.45 * Math.sin(t * p.twinkleFreq + p.phase);
      const alpha = p.baseAlpha * twinkle;
      const haloRadius = p.radius * 4.5;

      const grad = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
      if (p.warmTint) {
        grad.addColorStop(0, `rgba(255, 86, 92, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(230, 28, 36, ${(alpha * 0.45).toFixed(3)})`);
      } else {
        grad.addColorStop(0, `rgba(255, 195, 195, ${(alpha * 0.85).toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(220, 32, 42, ${(alpha * 0.4).toFixed(3)})`);
      }
      grad.addColorStop(1, "rgba(230, 28, 36, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 140, 145, ${Math.min(0.85, alpha * 1.4).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, p.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function render(t) {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    drawLightStreaks(t);
    drawWaveform(t);
    drawParticles(t);
    ctx.globalCompositeOperation = "source-over";
  }

  function tick(timestamp) {
    rafId = 0;
    if (document.hidden || reducedMotionQuery.matches) {
      lastTimestamp = 0;
      return;
    }

    const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 1 / 60;
    lastTimestamp = timestamp;
    elapsed += dt;

    render(elapsed);
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (reducedMotionQuery.matches) {
      stopLoop();
      render(0);
      return;
    }
    if (!rafId && !document.hidden) {
      lastTimestamp = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTimestamp = 0;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        render(0);
      } else {
        startLoop();
      }
    });
  }

  window.addEventListener("resize", resize, { passive: true });

  resize();
  startLoop();
})();
