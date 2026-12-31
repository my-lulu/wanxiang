(function (global) {
  const scene = {
    canvas: null,
    ctx: null,
    mode: 'land',
    paused: false,
    hidden: false,
    raf: 0,
    last: 0,
    dust: [],
    parallax: { x: 0, y: 0, tx: 0, ty: 0 },
    dpr: 1,
  };

  function ready() {
    return !!(scene.canvas && scene.ctx);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function seed() {
    if (!ready()) return;
    const n = Math.min(90, Math.round((scene.canvas.clientWidth * scene.canvas.clientHeight) / 16000));
    scene.dust = Array.from({ length: Math.max(36, n) }, () => ({
      x: rand(0, 100), y: rand(0, 100), z: rand(0.25, 1.55),
      r: rand(0.6, 2.1), a: rand(0.14, 0.42), tw: rand(0, Math.PI * 2), sp: rand(0.4, 1.1),
    }));
  }

  function resize() {
    if (!ready()) return;
    const w = scene.canvas.clientWidth || 1;
    const h = scene.canvas.clientHeight || 1;
    // Keep fine features at source resolution even on a small viewport.
    const sourceWidth = scene.mode === 'port' ? 941 : 1672;
    scene.dpr = Math.min(3, Math.max(sourceWidth / w, global.devicePixelRatio || 1), Math.sqrt(4600000 / (w * h)));
    scene.canvas.width = Math.round(w * scene.dpr);
    scene.canvas.height = Math.round(h * scene.dpr);
    scene.ctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
    scene.ctx.imageSmoothingQuality = 'high';
    if (global.RainNature) RainNature.resize();
    draw(0);
  }

  function drawDust(ctx, w, h, dt) {
    const px = scene.parallax.x;
    const py = scene.parallax.y;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    scene.dust.forEach(p => {
      if (!scene.paused) {
        p.y -= dt * 1.6 * p.sp * (0.4 + p.z);
        p.x += Math.sin(p.tw + p.y * 0.04) * dt * 1.4;
        p.tw += dt * 1.7;
        if (p.y < -2) { p.y = 102; p.x = rand(0, 100); }
      }
      const persp = 0.55 + p.z * 0.45;
      const sx = (p.x / 100) * w + px * 18 * p.z;
      const sy = (p.y / 100) * h + py * 14 * p.z;
      const rad = p.r * persp;
      const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad * 3.2);
      const alpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
      glow.addColorStop(0, `rgba(255,236,186,${alpha})`);
      glow.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, rad * 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function draw(dt) {
    if (!ready()) return;
    const ctx = scene.ctx;
    const w = scene.canvas.clientWidth;
    const h = scene.canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    const step = dt || 0;
    if (global.RainNature) {
      RainNature.setMode(scene.mode);
      RainNature.draw(ctx, w, h, 0, scene.paused ? 0 : step, scene.paused);
    }
    drawDust(ctx, w, h, scene.paused ? 0 : step);
  }

  function loop(now) {
    scene.raf = 0;
    if (!ready() || scene.hidden) return;
    const dt = Math.min(0.05, (now - scene.last) / 1000 || 0.016);
    scene.last = now;
    scene.parallax.x += (scene.parallax.tx - scene.parallax.x) * 0.08;
    scene.parallax.y += (scene.parallax.ty - scene.parallax.y) * 0.08;
    draw(scene.paused ? 0 : dt);
    if (!scene.paused) scene.raf = requestAnimationFrame(loop);
  }

  function kick() {
    if (!ready() || scene.raf || scene.hidden) return;
    scene.raf = requestAnimationFrame(loop);
  }

  global.RainScene = {
    mount(canvas, mode) {
      scene.canvas = canvas;
      scene.ctx = canvas.getContext('2d', { alpha: true });
      scene.mode = mode || scene.mode;
      scene.hidden = document.hidden;
      if (global.RainNature) RainNature.setMode(scene.mode);
      resize();
      seed();
      scene.last = performance.now();
      draw(0);
      if (!scene.paused && !scene.hidden) kick();
    },
    setMode(mode) {
      const changed = scene.mode !== mode;
      scene.mode = mode;
      if (!ready()) return;
      if (global.RainNature) RainNature.setMode(mode);
      resize();
      if (changed) seed();
      draw(0);
    },
    resize,
    setPaused(paused) {
      scene.paused = paused;
      if (!ready()) return;
      if (paused) {
        if (scene.raf) cancelAnimationFrame(scene.raf);
        scene.raf = 0;
        draw(0);
      } else if (!scene.hidden) kick();
    },
    setHidden(hidden) {
      scene.hidden = hidden;
      if (!ready()) return;
      if (hidden) {
        if (scene.raf) cancelAnimationFrame(scene.raf);
        scene.raf = 0;
      } else if (scene.paused) draw(0);
      else kick();
    },
    setParallax(x, y) {
      scene.parallax.tx = x;
      scene.parallax.ty = y;
      if (!ready()) return;
      if (scene.paused) {
        scene.parallax.x = x;
        scene.parallax.y = y;
        draw(0);
      }
    },
    destroy() {
      if (scene.raf) cancelAnimationFrame(scene.raf);
      scene.raf = 0;
      if (global.RainNature) RainNature.destroy();
    },
  };
})(window);
