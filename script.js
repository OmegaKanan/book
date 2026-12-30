(() => {
  const canvas = document.getElementById("heart");
  const ctx = canvas.getContext("2d", { alpha: true });
  const coverView = document.getElementById("coverView");
  const bookView = document.getElementById("bookView");
  const openBookButton = document.getElementById("openBookButton");
  const closeBookButton = document.getElementById("closeBookButton");
  const introPageButton = document.getElementById("openIntroPage");
  const chapterTwoPageButton = document.getElementById("openChapterTwoPage");
  const chapterTwoView = document.getElementById("chapterTwoView");
  const chapterTwoTitle = document.getElementById("chapterTwoTitle");
  function updateNewYearCountdown() {
    const now = new Date();
    const newYearDay = now.getMonth() === 0 && now.getDate() === 1;
    window.newYearScene.setCountdownFinished(newYearDay);
    document.querySelectorAll("[data-new-year-menu-title]").forEach(node => {
      node.textContent = newYearDay ? "С Новым годом!" : "До Нового года";
    });
    const midnight = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
    const remaining = newYearDay ? 0 : Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 1000));
    const values = {
      days: Math.floor(remaining / 86400),
      hours: Math.floor(remaining / 3600) % 24,
      minutes: Math.floor(remaining / 60) % 60,
      seconds: remaining % 60
    };
    document.querySelectorAll("[data-count]").forEach(node => {
      const value = values[node.dataset.count];
      if (value !== undefined) node.textContent = String(value).padStart(2, "0");
    });
    document.querySelector("[data-new-year-days]").textContent = String(values.days);
    const lastTwo = values.days % 100;
    const last = values.days % 10;
    document.querySelector("[data-new-year-day-label]").textContent =
      lastTwo >= 11 && lastTwo <= 14 ? "дней" :
      last === 1 ? "день" : last >= 2 && last <= 4 ? "дня" : "дней";
    document.querySelector("[data-new-year-clock]").textContent =
      [values.hours, values.minutes, values.seconds].map(value => String(value).padStart(2, "0")).join(":");
  }
  updateNewYearCountdown();
  window.setInterval(updateNewYearCountdown, 1000);
  document.addEventListener("visibilitychange", updateNewYearCountdown);
  const introView = document.getElementById("giftChapter");
  const returnFromIntroButton = document.getElementById("returnFromIntro");
  const returnFromChapterTwoButton = document.getElementById("returnFromChapterTwo");
  const swipeSurface = document.querySelector(".book-spread");
  const spreadFront = document.getElementById("spreadFront");
  const spreadBack = document.getElementById("spreadBack");
  const turningLeaf = document.createElement("div");
  turningLeaf.className = "turning-leaf";
  turningLeaf.setAttribute("aria-hidden", "true");
  turningLeaf.inert = true;
  for (const [source, side] of [
    [spreadFront.querySelector(".book-right-page"), "leaf-front"],
    [spreadBack.querySelector(".third-page"), "leaf-back"]
  ]) {
    const face = document.createElement("div");
    face.className = "leaf-face " + side;
    const copy = source.cloneNode(true);
    copy.removeAttribute("id");
    copy.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
    face.append(copy);
    turningLeaf.append(face);
  }
  swipeSurface.append(turningLeaf);
  let spreadProgress = 0;
  let turnFrame = 0;
  const thirdPageTitle = document.getElementById("thirdPageTitle");
  const pageStatus = document.getElementById("pageStatus");
  const previousPageButton = document.getElementById("previousPage");
  const nextPageButton = document.getElementById("nextPage");
  let currentSpread = 1;
  let pageTurning = false;
  let turnFallbackId = 0;
  let turnEndHandler = null;
  let swipeStart = null;
  let suppressChapterClickUntil = 0;
  const loveButton = document.getElementById("loveButton");
  const easterEggs = document.querySelectorAll(".easter-egg");
  const roseOverlay = document.getElementById("roseOverlay");
  const roseCanvas = document.getElementById("roseCanvas");
  const roseCtx = roseCanvas.getContext("2d", { alpha: false });
  const roseClose = document.getElementById("roseClose");
  const eyeOverlay = document.getElementById("eyeOverlay");
  const eyeFrame = document.getElementById("eyeFrame");
  const eyeCaption = document.getElementById("eyeCaption");
  const eyeClose = document.getElementById("eyeClose");
  const lycorisOverlay = document.getElementById("lycorisOverlay");
  const lycorisCanvas = document.getElementById("lycorisCanvas");
  const lycorisCtx = lycorisCanvas.getContext("2d", { alpha: false });
  const lycorisClose = document.getElementById("lycorisClose");
  const misellusButton = document.getElementById("misellusButton");
  const misellusMessage = document.getElementById("misellusMessage");
  const misellusClose = document.getElementById("misellusClose");
  const ratingHeart = document.getElementById("ratingHeart");
  const ratingDialog = document.getElementById("ratingDialog");
  const ratingClose = document.getElementById("ratingClose");
  const ratingFeedback = document.getElementById("ratingFeedback");
  const ratingOptions = document.querySelector(".rating-options");
  const words = ["love", "I love you", "люблю", "♡", "always", "my heart"];
  const colors = ["#ff9ab0", "#f56f91", "#d94b70", "#ffc1cd", "#bd3b60"];
  const roseGlyphs = ".,:;irsXA253hMHGS#9B&@%";
  const TAU = Math.PI * 2;
  const lycorisImage = new Image();
  lycorisImage.addEventListener("error", () => {
    console.error("Could not load lycoris.png");
  });
  lycorisImage.src = "lycoris.png";

  let width = 0;
  let height = 0;
  let dpr = 1;
  let scale = 1;
  let particles = [];
  let frameId = 0;
  let lastFrame = 0;
  let startTime = 0;
  let letterStarted = false;
  let roseFrameId = 0;
  let roseLastFrame = 0;
  let roseStartedAt = 0;
  let roseWidth = 0;
  let roseHeight = 0;
  let roseDpr = 1;
  let roseCells = [];
  let roseStars = [];
  let lycorisFrameId = 0;
  let lycorisStartedAt = 0;
  let lycorisWidth = 0;
  let lycorisHeight = 0;
  let lycorisDpr = 1;

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function isCompactDevice() {
    return window.matchMedia("(max-width: 700px), (pointer: coarse)").matches ||
      (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
  }

  function resize() {
    if (introView.hidden) return;
    const sceneBounds = canvas.getBoundingClientRect();
    const nextWidth = sceneBounds.width || window.innerWidth;
    const nextHeight = sceneBounds.height || window.innerHeight;
    if (width === nextWidth && height === nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    dpr = Math.min(window.devicePixelRatio || 1, isCompactDevice() ? 1 : 1.25);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width * 0.43, height * 0.43, 370);
    createParticles();
  }

  function createLetterMask() {
    const mask = document.createElement("canvas");
    mask.width = 600;
    mask.height = 700;
    const maskCtx = mask.getContext("2d", { willReadFrequently: true });

    maskCtx.clearRect(0, 0, mask.width, mask.height);
    maskCtx.fillStyle = "#fff";
    maskCtx.textAlign = "left";
    maskCtx.textBaseline = "alphabetic";
    maskCtx.font = '900 620px Georgia, "Times New Roman", serif';

    const measured = maskCtx.measureText("D");
    const x = (mask.width - measured.width) / 2;
    const y = (mask.height + 620 * 0.72) / 2;
    maskCtx.fillText("D", x, y);

    return {
      canvas: mask,
      context: maskCtx,
      imageData: maskCtx.getImageData(0, 0, mask.width, mask.height),
      width: mask.width,
      height: mask.height
    };
  }

  function isMaskPixel(mask, x, y) {
    if (x < 0 || y < 0 || x >= mask.width || y >= mask.height) return false;
    return mask.imageData.data[(y * mask.width + x) * 4 + 3] > 100;
  }

  function createParticles() {
    particles = [];
    const areaCount = Math.max(170, Math.min(280, Math.round(width * height / 2600)));
    const contourCount = Math.round(areaCount * 0.42);
    const mask = createLetterMask();
    const borderPoints = [];
    const fillPoints = [];

    for (let y = 0; y < mask.height; y += 5) {
      for (let x = 0; x < mask.width; x += 5) {
        if (!isMaskPixel(mask, x, y)) continue;

        const neighbor =
          isMaskPixel(mask, x - 5, y) &&
          isMaskPixel(mask, x + 5, y) &&
          isMaskPixel(mask, x, y - 5) &&
          isMaskPixel(mask, x, y + 5);

        const px = (x - mask.width / 2) / 300;
        const py = (mask.height / 2 - y) / 350;
        if (!neighbor) borderPoints.push({ x: px, y: py });
        if (x % 10 === 0 && y % 10 === 0) fillPoints.push({ x: px, y: py });
      }
    }

    for (let i = 0; i < contourCount; i++) {
      const point = borderPoints[(Math.random() * borderPoints.length) | 0];
      if (!point) continue;
      const reveal = i / contourCount;
      particles.push(makeParticle(point.x, point.y, reveal, reveal, true));
    }

    const fillCount = areaCount - particles.length;
    for (let i = 0; i < fillCount; i++) {
      let point = fillPoints[(Math.random() * fillPoints.length) | 0];
      if (!point) {
        point = { x: random(-.75, .75), y: random(-.85, .85) };
      }
      const reveal = random(0, 1);
      particles.push(makeParticle(point.x, point.y, reveal, reveal, false));
    }
  }

  function makeParticle(x, y, reveal, trace, outline) {
    return {
      x,
      y,
      entranceX: random(-.12, .12),
      word: words[(Math.random() * words.length) | 0],
      color: colors[(Math.random() * colors.length) | 0],
      size: outline
        ? random(7.5, 10.5) * Math.min(1, width / 390)
        : random(6.2, 9.2) * Math.min(1, width / 390),
      alpha: outline ? random(.78, 1) : random(.48, .84),
      phase: random(0, TAU),
      speed: random(.55, 1.05),
      reveal: Math.max(0, reveal),
      delay: random(0, .55),
      drift: random(.8, 2.1),
      trace,
      outline
    };
  }

  function draw(now) {
    if (introView.hidden || document.hidden) return;
    frameId = requestAnimationFrame(draw);
    if (now - lastFrame < (isCompactDevice() ? 42 : 30)) return;
    lastFrame = now;

    const elapsed = (now - startTime) / 1000;
    const beat = 1 + .025 * Math.sin(elapsed * TAU * .8);
    const cx = width / 2;
    const cy = height * .515;
    ctx.clearRect(0, 0, width, height);

    const halo = ctx.createRadialGradient(cx, cy, 5, cx, cy, scale * 1.55);
    halo.addColorStop(0, "rgba(255, 24, 91, .16)");
    halo.addColorStop(.55, "rgba(170, 0, 55, .08)");
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    const revealProgress = Math.min(1, elapsed / 4.2);
    if (!letterStarted) return;

    for (const p of particles) {
      const localReveal = p.outline
        ? p.reveal * .72 + p.trace * .28
        : p.trace * .72 + p.reveal * .28;
      const appear = Math.max(0, Math.min(1, (revealProgress - localReveal * .68 - p.delay * .018) / .18));
      if (appear <= 0) continue;

      const ease = 1 - Math.pow(1 - appear, 3);
      const floatX = Math.cos(elapsed * .75 + p.phase) * p.drift;
      const floatY = Math.sin(elapsed * .9 + p.phase) * p.drift;
      const entranceX = cx + p.entranceX * scale;
      const entranceY = cy + scale * .55;
      const targetX = cx + p.x * scale * beat + floatX;
      const targetY = cy + p.y * scale * beat + floatY;
      const x = entranceX + (targetX - entranceX) * ease;
      const y = entranceY + (targetY - entranceY) * ease;
      const pulseAlpha = .82 + .18 * Math.sin(elapsed * 2.2 + p.phase);

      ctx.save();
      ctx.globalAlpha = p.alpha * ease * pulseAlpha;
      ctx.font = `${p.size}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = p.color;
      ctx.shadowColor = "#f51d58";
      ctx.shadowBlur = p.outline ? 7 : 3;
      ctx.fillText(p.word, x, y);
      ctx.restore();
    }
  }

  function start() {
    cancelAnimationFrame(frameId);
    if (introView.hidden || document.hidden) return;
    startTime = performance.now();
    lastFrame = 0;
    frameId = requestAnimationFrame(draw);
  }

  function startLetter() {
    if (letterStarted) return;
    letterStarted = true;
    start();
  }

  function hash(x, y) {
    const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return value - Math.floor(value);
  }

  function pointInLeaf(x, y, leaf) {
    const dx = x - leaf.x;
    const dy = y - leaf.y;
    const along = dx * Math.cos(leaf.angle) + dy * Math.sin(leaf.angle);
    const across = -dx * Math.sin(leaf.angle) + dy * Math.cos(leaf.angle);
    const u = along / leaf.rx;
    const v = across / leaf.ry;
    return Math.abs(u) < 1 && v * v < (1 - u * u) * .68;
  }

  function buildRose() {
    roseWidth = window.innerWidth;
    roseHeight = window.innerHeight;
    roseDpr = Math.min(window.devicePixelRatio || 1, isCompactDevice() ? 1 : 1.25);
    roseCanvas.width = Math.round(roseWidth * roseDpr);
    roseCanvas.height = Math.round(roseHeight * roseDpr);
    roseCtx.setTransform(roseDpr, 0, 0, roseDpr, 0, 0);

    const cellW = roseWidth < 500 ? 8 : 10;
    const cellH = roseWidth < 500 ? 12 : 14;
    const centerX = roseWidth / 2;
    const centerY = roseHeight * .36;
    const radiusX = Math.min(roseWidth * .19, 112);
    const radiusY = radiusX * .84;
    const stemStart = centerY + radiusY * .78;
    const stemEnd = roseHeight * .68;
    const stemLength = Math.max(1, stemEnd - stemStart);
    const stemXAt = y => centerX + Math.sin(((y - stemStart) / stemLength) * Math.PI) * radiusX * .12;
    const leaves = [
      { x: stemXAt(stemStart + stemLength * .32), y: stemStart + stemLength * .32, angle: -.54, rx: radiusX * .5, ry: radiusX * .2 },
      { x: stemXAt(stemStart + stemLength * .56), y: stemStart + stemLength * .56, angle: Math.PI + .54, rx: radiusX * .47, ry: radiusX * .19 }
    ];

    roseCells = [];
    for (let y = Math.max(0, Math.floor(centerY - radiusY - cellH)); y < roseHeight; y += cellH) {
      for (let x = Math.max(0, Math.floor(centerX - radiusX - cellW)); x < Math.min(roseWidth, centerX + radiusX + cellW); x += cellW) {
        const px = x + cellW / 2;
        const py = y + cellH / 2;
        const u = (px - centerX) / radiusX;
        const v = (py - centerY) / radiusY;
        const angle = Math.atan2(v, u);
        const radius = Math.hypot(u, v);
        const edge = .9 + .07 * Math.sin(angle * 5 + .4) + .045 * Math.sin(angle * 9 - .8);

        if (radius < edge && py < stemStart + cellH) {
          const revealDelay = Math.min(3.2, radius * 2.8 + hash(x, y) * .45);
          const shade = .5 + .5 * Math.sin(angle * 4 + radius * 13);
          const color = shade > .76 ? "#ff8c9b" : shade > .48 ? "#ed455a" : "#b92138";
          roseCells.push({
            x: px, y: py,
            glyph: roseGlyphs[Math.floor(hash(x + 11, y + 7) * roseGlyphs.length)],
            color, delay: revealDelay, font: cellH
          });
          continue;
        }

        const leafIndex = leaves.findIndex(leaf => pointInLeaf(px, py, leaf));
        if (leafIndex >= 0) {
          roseCells.push({
            x: px, y: py,
            glyph: roseGlyphs[Math.floor(hash(x + 37, y + 13) * roseGlyphs.length)],
            color: hash(x, y) > .5 ? "#438c59" : "#275d3d",
            delay: 3.3 + (py - stemStart) / stemLength * 1.2 + hash(x, y) * .4,
            font: cellH
          });
          continue;
        }

        const stemX = stemXAt(py);
        if (py >= stemStart && py <= stemEnd && Math.abs(px - stemX) < cellW * .65) {
          roseCells.push({
            x: px, y: py,
            glyph: roseGlyphs[Math.floor(hash(x + 53, y + 5) * roseGlyphs.length)],
            color: hash(x, y) > .5 ? "#4c9960" : "#316e49",
            delay: 3.1 + (py - stemStart) / stemLength * 1.9 + hash(x, y) * .3,
            font: cellH
          });
        }
      }
    }

    const leafBranches = [
      { y: stemStart + stemLength * .32, dx: radiusX * .68, dy: -radiusY * .38 },
      { y: stemStart + stemLength * .58, dx: -radiusX * .62, dy: -radiusY * .34 }
    ];
    for (const [branchIndex, branch] of leafBranches.entries()) {
      const baseX = stemXAt(branch.y);
      const length = Math.hypot(branch.dx, branch.dy);
      const normalX = -branch.dy / length;
      const normalY = branch.dx / length;
      for (let step = 0; step <= 7; step++) {
        const progress = step / 7;
        const x = baseX + branch.dx * progress;
        const y = branch.y + branch.dy * progress;
        const glyph = roseGlyphs[Math.floor(hash(branchIndex * 19 + step, 71) * roseGlyphs.length)];
        roseCells.push({
          x, y, glyph,
          color: "#438c59",
          delay: 3.4 + progress * .25,
          font: cellH
        });

        if (step > 0 && step < 7) {
          const spread = Math.sin(progress * Math.PI) * radiusX * .15;
          for (const side of [-1, 1]) {
            roseCells.push({
              x: x + normalX * spread * side,
              y: y + normalY * spread * side,
              glyph: roseGlyphs[Math.floor(hash(branchIndex * 23 + step, side + 83) * roseGlyphs.length)],
              color: "#316e49",
              delay: 3.5 + progress * .25,
              font: cellH
            });
          }
        }
      }
    }

    roseStars = Array.from({ length: Math.round(roseWidth * roseHeight / 11000) }, (_, i) => ({
      x: hash(i, 2) * roseWidth,
      y: hash(i, 5) * roseHeight,
      alpha: .12 + hash(i, 9) * .42,
      phase: hash(i, 14) * TAU
    }));
  }

  function drawRose(now) {
    roseFrameId = requestAnimationFrame(drawRose);
    if (now - roseLastFrame < (isCompactDevice() ? 50 : 33)) return;
    roseLastFrame = now;
    const elapsed = (now - roseStartedAt) / 1000;
    roseCtx.clearRect(0, 0, roseWidth, roseHeight);
    roseCtx.fillStyle = "#020304";
    roseCtx.fillRect(0, 0, roseWidth, roseHeight);

    roseCtx.save();
    roseCtx.font = `${Math.max(1, Math.round(roseWidth / 470))}px monospace`;
    roseCtx.textAlign = "center";
    roseCtx.textBaseline = "middle";
    for (const star of roseStars) {
      roseCtx.globalAlpha = star.alpha * (.65 + .35 * Math.sin(elapsed * 1.3 + star.phase));
      roseCtx.fillStyle = "#dce6ef";
      roseCtx.fillText(".", star.x, star.y);
    }
    roseCtx.restore();

    roseCtx.save();
    roseCtx.textAlign = "center";
    roseCtx.textBaseline = "middle";
    roseCtx.shadowBlur = 7;
    for (const cell of roseCells) {
      if (elapsed < cell.delay) continue;
      const fade = Math.min(1, (elapsed - cell.delay) / .22);
      roseCtx.globalAlpha = fade;
      roseCtx.font = `${cell.font}px monospace`;
      roseCtx.fillStyle = cell.color;
      roseCtx.shadowColor = cell.color;
      roseCtx.fillText(cell.glyph, cell.x, cell.y);
    }

    const messageProgress = Math.max(0, Math.min(1, (elapsed - 5.7) / 1.4));
    if (messageProgress > 0) {
      roseCtx.globalAlpha = messageProgress;
      roseCtx.font = `italic 600 ${Math.min(54, Math.max(38, roseWidth * .12))}px Georgia, "Times New Roman", serif`;
      roseCtx.fillStyle = "#ff5570";
      roseCtx.shadowColor = "#ff3e68";
      roseCtx.shadowBlur = 18;
      roseCtx.fillText("For You", roseWidth / 2, roseHeight * .82);
      roseCtx.globalAlpha = messageProgress * (.45 + .55 * Math.sin(elapsed * 2.2) ** 2);
      roseCtx.fillStyle = "#fff4f6";
      roseCtx.shadowColor = "#fff";
      roseCtx.shadowBlur = 12;
      roseCtx.fillText("For You", roseWidth / 2, roseHeight * .82);
    }
    roseCtx.restore();
  }

  function openRose() {
    roseOverlay.hidden = false;
    buildRose();
    roseStartedAt = performance.now();
    roseLastFrame = 0;
    cancelAnimationFrame(roseFrameId);
    roseFrameId = requestAnimationFrame(drawRose);
    roseClose.focus({ preventScroll: true });
  }

  function closeRose() {
    roseOverlay.hidden = true;
    cancelAnimationFrame(roseFrameId);
    easterEggs[0].focus({ preventScroll: true });
  }

  function buildLycoris() {
    lycorisWidth = window.innerWidth;
    lycorisHeight = window.innerHeight;
    lycorisDpr = Math.min(window.devicePixelRatio || 1, isCompactDevice() ? 1 : 1.25);
    lycorisCanvas.width = Math.round(lycorisWidth * lycorisDpr);
    lycorisCanvas.height = Math.round(lycorisHeight * lycorisDpr);
    lycorisCtx.setTransform(lycorisDpr, 0, 0, lycorisDpr, 0, 0);
    lycorisCtx.imageSmoothingEnabled = true;
  }

  function drawLycoris(now) {
    if (!lycorisImage.complete || !lycorisImage.naturalWidth) {
      lycorisFrameId = requestAnimationFrame(drawLycoris);
      return;
    }

    const elapsed = (now - lycorisStartedAt) / 1000;
    const progress = Math.min(1, elapsed / 2.4);
    const eased = 1 - Math.pow(1 - progress, 3);
    const maxWidth = Math.min(lycorisWidth * .98, 900);
    const maxHeight = lycorisHeight * .68;
    const scale = Math.min(maxWidth / lycorisImage.naturalWidth, maxHeight / lycorisImage.naturalHeight);
    const imageWidth = lycorisImage.naturalWidth * scale;
    const imageHeight = lycorisImage.naturalHeight * scale;
    const imageScale = .96 + eased * .04;
    const drawWidth = imageWidth * imageScale;
    const drawHeight = imageHeight * imageScale;
    const x = (lycorisWidth - drawWidth) / 2;
    const y = lycorisHeight * .42 - drawHeight / 2;

    lycorisCtx.clearRect(0, 0, lycorisWidth, lycorisHeight);
    lycorisCtx.fillStyle = "#000";
    lycorisCtx.fillRect(0, 0, lycorisWidth, lycorisHeight);
    lycorisCtx.globalAlpha = eased;
    lycorisCtx.drawImage(lycorisImage, x, y, drawWidth, drawHeight);
    lycorisCtx.globalAlpha = 1;

    if (progress < 1) lycorisFrameId = requestAnimationFrame(drawLycoris);
  }
  function openLycoris() {
    lycorisOverlay.hidden = false;
    misellusMessage.hidden = true;
    buildLycoris();
    lycorisStartedAt = performance.now();
    cancelAnimationFrame(lycorisFrameId);
    lycorisFrameId = requestAnimationFrame(drawLycoris);
    lycorisClose.focus({ preventScroll: true });
  }

  function closeLycoris() {
    lycorisOverlay.hidden = true;
    misellusMessage.hidden = true;
    cancelAnimationFrame(lycorisFrameId);
    easterEggs[2].focus({ preventScroll: true });
  }

  function closeMisellusMessage() {
    misellusMessage.hidden = true;
    misellusButton.focus({ preventScroll: true });
  }

  function closeRatingDialog() {
    ratingDialog.hidden = true;
    ratingFeedback.textContent = "";
    ratingOptions.querySelectorAll("button").forEach(button => button.classList.remove("selected"));
    ratingHeart.focus({ preventScroll: true });
  }

  function openEye() {
    eyeOverlay.hidden = false;
    eyeCaption.classList.remove("visible");
    eyeFrame.src = `crimson-eye.html?run=${Date.now()}`;
    drawEyeCaption();
    eyeCaption.classList.add("visible");
    eyeClose.focus({ preventScroll: true });
  }

  function drawEyeCaption() {
    const text = "I'M WATCHING YOU";
    const width = Math.min(window.innerWidth * .9, 500);
    const height = 58;
    const ratio = Math.min(window.devicePixelRatio || 1, isCompactDevice() ? 1.25 : 2);
    eyeCaption.width = Math.round(width * ratio);
    eyeCaption.height = Math.round(height * ratio);

    const ctx = eyeCaption.getContext("2d", { willReadFrequently: true });
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const mask = document.createElement("canvas");
    mask.width = Math.round(width * ratio);
    mask.height = Math.round(height * ratio);
    const maskCtx = mask.getContext("2d", { willReadFrequently: true });
    const fontSize = Math.min(32, width / (text.length * .62));
    maskCtx.scale(ratio, ratio);
    maskCtx.font = `700 ${fontSize}px monospace`;
    maskCtx.textAlign = "center";
    maskCtx.textBaseline = "middle";
    maskCtx.fillStyle = "#fff";
    maskCtx.fillText(text, width / 2, height / 2);
    const pixels = maskCtx.getImageData(0, 0, mask.width, mask.height).data;
    const glyphs = "@%#8&MW";
    const cell = 3;
    let seed = 41;

    ctx.font = "4px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "#32baff";
    ctx.shadowBlur = 5;
    for (let y = Math.floor(height * .18); y < height * .82; y += cell) {
      for (let x = Math.floor((width - text.length * fontSize * .62) / 2); x < (width + text.length * fontSize * .62) / 2; x += cell) {
        const px = Math.min(mask.width - 1, Math.round((x + cell / 2) * ratio));
        const py = Math.min(mask.height - 1, Math.round((y + cell / 2) * ratio));
        if (pixels[(py * mask.width + px) * 4 + 3] < 80) continue;

        seed = (seed * 1664525 + 1013904223) >>> 0;
        const glyphIndex = 1 + seed % (glyphs.length - 1);
        const brightness = 145 + (seed >>> 24) % 100;
        ctx.fillStyle = `rgb(${Math.round(brightness * .42)},${Math.round(brightness * .78)},${brightness})`;
        ctx.fillText(glyphs[glyphIndex], x + cell / 2, y + cell / 2);
      }
    }
  }

  function closeEye() {
    eyeOverlay.hidden = true;
    eyeFrame.src = "about:blank";
    eyeCaption.classList.remove("visible");
    easterEggs[1].focus({ preventScroll: true });
  }

  function updateBookSpread(moveFocus) {
    swipeSurface.dataset.spread = String(currentSpread);
    setSpreadProgress(currentSpread === 1 ? 0 : 1);
    spreadFront.setAttribute("aria-hidden", String(currentSpread !== 1));
    spreadBack.setAttribute("aria-hidden", String(currentSpread !== 3));
    spreadFront.inert = currentSpread !== 1;
    spreadBack.inert = currentSpread !== 3;
    pageStatus.textContent = currentSpread === 1 ? "Разворот 01–02 из 04" : "Разворот 03–04 из 04";
    previousPageButton.disabled = currentSpread === 1;
    nextPageButton.disabled = currentSpread === 3;
    if (moveFocus) {
      (currentSpread === 1 ? chapterTwoPageButton : thirdPageTitle).focus({ preventScroll: true });
    }
  }

  function createBookFlap(pageSource, parent = swipeSurface) {
    const openingFlap = document.createElement("div");
    openingFlap.className = "opening-flap";
    openingFlap.inert = true;
    openingFlap.setAttribute("aria-hidden", "true");
    const outside = document.createElement("div");
    outside.className = "opening-flap-outside";
    const coverCopy = openBookButton.cloneNode(true);
    coverCopy.removeAttribute("id");
    coverCopy.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
    outside.append(coverCopy);
    const inside = document.createElement("div");
    inside.className = "opening-flap-inside";
    const pageCopy = pageSource.cloneNode(true);
    pageCopy.removeAttribute("id");
    pageCopy.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
    inside.append(pageCopy);
    openingFlap.append(outside, inside);
    parent.append(openingFlap);
    return openingFlap;
  }

  function openBook() {
    if (!bookView.hidden) return;
    currentSpread = 1;
    updateBookSpread(false);
    const coverFace = openBookButton.getBoundingClientRect();
    bookView.hidden = false;
    const spread = swipeSurface.getBoundingClientRect();
    coverView.hidden = true;
    const openingFlap = createBookFlap(introPageButton.closest(".intro-page"));
    const finish = () => {
      bookView.classList.remove("is-opening");
      openingFlap.remove();
      introPageButton.focus({ preventScroll: true });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !swipeSurface.animate || !spread.width) {
      finish();
      return;
    }
    bookView.classList.add("is-opening");
    const dx = coverFace.left - (spread.left + spread.width / 2);
    const dy = (coverFace.top + coverFace.height / 2) - (spread.top + spread.height / 2);
    const sx = 2 * coverFace.width / spread.width;
    const sy = coverFace.height / spread.height;
    const timing = { duration: 1250, easing: "cubic-bezier(.42, 0, .2, 1)", fill: "both" };
    const move = swipeSurface.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      { transform: "translate(0, 0) scale(1, 1)" }
    ], timing);
    const open = openingFlap.animate([
      { transform: "rotateY(0deg)" },
      { transform: "rotateY(-180deg)" }
    ], timing);
    Promise.all([move.finished, open.finished]).then(() => {
      move.cancel();
      open.cancel();
      finish();
    }).catch(() => {
      move.cancel();
      open.cancel();
      finish();
    });
  }

  function closeBook() {
    if (bookView.inert || bookView.classList.contains("is-opening")) return;
    pageTurning = false;
    cancelAnimationFrame(turnFrame);
    swipeStart = null;
    swipeSurface.classList.remove("is-dragging", "is-settling", "is-turning");
    updateBookSpread(false);
    coverView.style.visibility = "hidden";
    coverView.hidden = false;
    const coverFace = openBookButton.getBoundingClientRect();
    coverView.hidden = true;
    coverView.style.visibility = "";
    const spread = swipeSurface.getBoundingClientRect();
    const finish = () => {
      bookView.hidden = true;
      bookView.inert = false;
      bookView.classList.remove("is-folding");
      currentSpread = 1;
      updateBookSpread(false);
      coverView.hidden = false;
      openBookButton.focus({ preventScroll: true });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !swipeSurface.animate || !spread.width) {
      finish();
      return;
    }
    const source = currentSpread === 1 ? introPageButton.closest(".intro-page") : document.getElementById("thirdPage");
    const overlay = document.createElement("div");
    overlay.className = "book-close-overlay";
    overlay.inert = true;
    overlay.setAttribute("aria-hidden", "true");
    const backdrop = document.createElement("div");
    backdrop.className = "book-close-backdrop";
    const stage = document.createElement("div");
    stage.className = "book-close-stage";
    const right = (currentSpread === 1
      ? spreadFront.querySelector(".book-right-page")
      : document.getElementById("fourthPage")).cloneNode(true);
    right.removeAttribute("id");
    right.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
    right.classList.add("book-close-right");
    stage.append(right);
    const flap = createBookFlap(source, stage);
    overlay.append(backdrop, stage);
    const initial = {
      left: spread.left + "px", top: spread.top + "px",
      width: spread.width + "px", height: spread.height + "px"
    };
    const destination = {
      left: (coverFace.left - coverFace.width) + "px", top: coverFace.top + "px",
      width: (coverFace.width * 2) + "px", height: coverFace.height + "px"
    };
    Object.assign(stage.style, initial);
    document.body.append(overlay);
    bookView.inert = true;
    bookView.style.visibility = "hidden";
    const timing = { duration: 1250, easing: "cubic-bezier(.45, .05, .2, 1)", fill: "both" };
    const move = stage.animate([initial, destination], timing);
    const fold = flap.animate([
      { transform: "rotateY(-180deg)" },
      { transform: "rotateY(0deg)" }
    ], timing);
    const shade = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], timing);
    Promise.all([move.finished, fold.finished, shade.finished]).catch(() => {}).then(() => {
      finish();
      bookView.style.visibility = "";
      overlay.remove();
    });
  }

  function goToSpread(targetSpread) {
    if ((targetSpread !== 1 && targetSpread !== 3) || targetSpread === currentSpread || pageTurning ||
        bookView.classList.contains("is-opening")) return;
    pageTurning = true;
    swipeSurface.classList.remove("is-dragging");
    swipeSurface.classList.add("is-turning");
    animateSpread(targetSpread === 1 ? 0 : 1, () => {
      pageTurning = false;
      currentSpread = targetSpread;
      updateBookSpread(true);
      swipeSurface.classList.remove("is-turning");
    });
  }

  function setSpreadProgress(progress) {
    const boundedProgress = Math.min(1, Math.max(0, progress));
    spreadProgress = boundedProgress;
    swipeSurface.style.setProperty("--spread-progress", String(boundedProgress));
    swipeSurface.style.setProperty("--leaf-angle", `${-180 * boundedProgress}deg`);
    swipeSurface.style.setProperty("--leaf-shadow", String(Math.sin(Math.PI * boundedProgress) * .28));
  }

  function animateSpread(target, done) {
    cancelAnimationFrame(turnFrame);
    const from = spreadProgress;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 850 * Math.max(.25, Math.abs(target - from));
    const start = performance.now();
    function tick(now) {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = t * t * (3 - 2 * t);
      setSpreadProgress(from + (target - from) * eased);
      if (t < 1) turnFrame = requestAnimationFrame(tick);
      else { turnFrame = 0; done(); }
    }
    turnFrame = requestAnimationFrame(tick);
  }

  function settleCurrentSpread() {
    swipeSurface.classList.remove("is-dragging");
    pageTurning = true;
    swipeSurface.classList.add("is-turning");
    animateSpread(currentSpread === 1 ? 0 : 1, () => {
      pageTurning = false;
      swipeSurface.classList.remove("is-turning");
    });
  }

  function startPageSwipe(event) {
    if (pageTurning || bookView.classList.contains("is-opening") || !event.isPrimary ||
        (event.pointerType === "mouse" && event.button !== 0)) return;
    if (event.target.closest("a, input, textarea, select, iframe, [role='dialog'], [contenteditable='true']")) return;
    const targetButton = event.target.closest("button");
    if (targetButton && targetButton !== chapterTwoPageButton && targetButton !== introPageButton) return;

    swipeStart = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      spread: currentSpread,
      moved: false
    };
    cancelAnimationFrame(turnFrame);
  }

  function movePageSwipe(event) {
    if (!swipeStart || swipeStart.pointerId !== event.pointerId || pageTurning) return;
    const distanceX = event.clientX - swipeStart.x;
    const distanceY = event.clientY - swipeStart.y;
    if (Math.abs(distanceX) < 8 && Math.abs(distanceY) < 8) return;
    if (!swipeStart.moved && event.isTrusted && swipeSurface.setPointerCapture) {
      swipeSurface.setPointerCapture(event.pointerId);
    }
    swipeStart.moved = true;
    swipeSurface.classList.add("is-dragging");
    if (Math.abs(distanceX) > Math.abs(distanceY)) event.preventDefault();

    const progress = (swipeStart.spread === 1 ? 0 : 1) - distanceX / Math.max(1, swipeSurface.clientWidth / 2);
    setSpreadProgress(progress);
  }

  function finishPageSwipe(event) {
    if (!swipeStart || swipeStart.pointerId !== event.pointerId) return;

    const distanceX = event.clientX - swipeStart.x;
    const distanceY = event.clientY - swipeStart.y;
    const threshold = Math.max(48, swipeSurface.clientWidth * .14);
    const horizontalSwipe = Math.abs(distanceX) >= threshold &&
      Math.abs(distanceX) > Math.abs(distanceY) * 1.25;
    const moved = swipeStart.moved;
    const targetSpread = distanceX < 0 ? 3 : 1;
    swipeStart = null;
    if (moved) event.preventDefault();
    if (horizontalSwipe) suppressChapterClickUntil = performance.now() + 350;
    if (horizontalSwipe && targetSpread !== currentSpread) {
      goToSpread(targetSpread);
    } else if (moved) {
      settleCurrentSpread();
    } else {
      swipeSurface.classList.remove("is-dragging");
    }
  }

  function cancelPageSwipe() {
    swipeStart = null;
    settleCurrentSpread();
  }

  function openChapter(view, focusTarget) {
    if (view === introView && !matchMedia("(prefers-reduced-motion: reduce)").matches && view.animate) {
      if (introView.classList.contains("gift-entering")) return;
      bookView.inert = true;
      view.classList.add("gift-entering");
      view.hidden = false;
      resize();
      start();
      const transition = view.animate([
        { opacity: 0 },
        { opacity: 1 }
      ], { duration: 750, easing: "cubic-bezier(.22,.61,.36,1)" });
      transition.finished.catch(() => {}).then(() => {
        bookView.hidden = true;
        bookView.inert = false;
        view.classList.remove("gift-entering");
        focusTarget.focus({ preventScroll: true });
      });
      return;
    }
    bookView.hidden = true;
    view.hidden = false;
    if (view === chapterTwoView) window.newYearScene.start();
    if (view === introView) {
      resize();
      start();
    }
    focusTarget.focus({ preventScroll: true });
  }

  function returnToSpread(fromIntro) {
    if (introView.classList.contains("gift-entering")) return;
    introView.hidden = true;
    cancelAnimationFrame(frameId);
    chapterTwoView.hidden = true;
    window.newYearScene.stop();
    bookView.hidden = false;
    updateBookSpread(false);
    (fromIntro ? introPageButton : chapterTwoPageButton).focus({ preventScroll: true });
  }

  openBookButton.addEventListener("click", openBook);
  closeBookButton.addEventListener("click", closeBook);
  introPageButton.addEventListener("click", event => {
    if (performance.now() < suppressChapterClickUntil) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    openChapter(introView, returnFromIntroButton);
  });
  chapterTwoPageButton.addEventListener("click", event => {
    if (performance.now() < suppressChapterClickUntil) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    openChapter(chapterTwoView, chapterTwoTitle);
  });
  returnFromIntroButton.addEventListener("click", () => returnToSpread(true));
  returnFromChapterTwoButton.addEventListener("click", () => returnToSpread(false));
  previousPageButton.addEventListener("click", () => goToSpread(1));
  nextPageButton.addEventListener("click", () => goToSpread(3));
  swipeSurface.addEventListener("pointerdown", startPageSwipe);
  swipeSurface.addEventListener("pointermove", movePageSwipe);
  swipeSurface.addEventListener("pointerup", finishPageSwipe);
  swipeSurface.addEventListener("pointercancel", cancelPageSwipe);
  loveButton.addEventListener("click", startLetter);
  easterEggs.forEach((button, index) => {
    button.addEventListener("click", index === 0 ? openRose : index === 1 ? openEye : openLycoris);
  });
  roseClose.addEventListener("click", closeRose);
  eyeClose.addEventListener("click", closeEye);
  lycorisClose.addEventListener("click", closeLycoris);
  misellusButton.addEventListener("click", () => {
    misellusMessage.hidden = false;
    misellusClose.focus({ preventScroll: true });
  });
  ratingHeart.addEventListener("click", () => {
    ratingDialog.hidden = false;
    ratingClose.focus({ preventScroll: true });
  });
  ratingClose.addEventListener("click", closeRatingDialog);
  ratingDialog.addEventListener("click", event => {
    if (event.target === ratingDialog) closeRatingDialog();
  });
  const ratingResponses = [
    "Ох, ноль? Давай я попробую сделать подарок получше 😅",
    "А почему единица-то? Расскажешь, что можно улучшить? 🥺",
    "Всего 2? Ладно, буду стараться сильнее 💗",
    "Тройка — уже маленький шанс на пересдачу? 😊",
    "На 4? Запомнил, в следующий раз будет лучше!",
    "Пять из десяти — значит, есть куда расти 🙂",
    "Шесть! Уже неплохо, но я ещё постараюсь 💕",
    "Семь — это уже радует! Спасибо 💗",
    "Восемь? Почти идеально, учту на будущее 😊",
    "Девять из десяти! Что добавить до десятки? 👀",
    "Десять из десяти?! Ты сделала мой день 💖"
  ];
  function launchRatingFireworks() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    canvas.className = "report-fireworks";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const palette = ["#ffd166", "#ff6b8a", "#8be9fd", "#c7a6ff", "#a8e6a1", "#fff2cc", "#ff9de2"];
    const bursts = [];
    const started = performance.now();
    const duration = 9000;
    let nextBurst = 0;
    function burst(x, y, now) {
      const color = palette[Math.floor(Math.random() * palette.length)];
      const particles = [];
      for (let i = 0; i < 125; i++) {
        const angle = Math.PI * 2 * i / 125 + Math.random() * .08;
        const speed = 1.5 + Math.random() * 4.1;
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 1100 + Math.random() * 900, age: 0, size: 1.4 + Math.random() * 2.2 });
      }
      bursts.push({ color, particles });
    }
    function tick(now) {
      const elapsed = now - started;
      ctx.clearRect(0, 0, w, h);
      if (elapsed < duration && now >= nextBurst) {
        burst(w * (.12 + Math.random() * .76), h * (.12 + Math.random() * .42), now);
        if (Math.random() > .35) burst(w * (.12 + Math.random() * .76), h * (.12 + Math.random() * .42), now);
        nextBurst = now + 170 + Math.random() * 260;
      }
      for (let b = bursts.length - 1; b >= 0; b--) {
        const group = bursts[b];
        for (let i = group.particles.length - 1; i >= 0; i--) {
          const p = group.particles[i];
          p.age += 16;
          const life = p.age / p.life;
          if (life >= 1) { group.particles.splice(i, 1); continue; }
          p.x += p.vx; p.y += p.vy; p.vx *= .986; p.vy = p.vy * .986 + .025;
          ctx.globalAlpha = (1 - life) * .98;
          ctx.fillStyle = group.color; ctx.shadowColor = group.color; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        }
        if (!group.particles.length) bursts.splice(b, 1);
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      if (elapsed < duration || bursts.length) requestAnimationFrame(tick);
      else canvas.remove();
    }
    requestAnimationFrame(tick);
  }


  function showRatingKiss() {
    const kiss = document.createElement("div");
    kiss.className = "rating-kiss";
    kiss.textContent = "💋";
    kiss.setAttribute("aria-hidden", "true");
    document.body.append(kiss);
    window.setTimeout(() => kiss.remove(), 2600);
  }

  ratingOptions.addEventListener("click", event => {
    const button = event.target.closest("button[data-rating]");
    if (!button) return;

    ratingOptions.querySelectorAll("button").forEach(option => option.classList.toggle("selected", option === button));
    const rating = Number(button.dataset.rating);
    ratingFeedback.textContent = ratingResponses[rating];
    if (rating === 10) showRatingKiss();
  });
  misellusClose.addEventListener("click", closeMisellusMessage);
  misellusMessage.addEventListener("click", event => {
    if (event.target === misellusMessage) closeMisellusMessage();
  });
  document.addEventListener("keydown", event => {
    const target = event.target;
    const isEditing = target.matches("input, textarea, select, [contenteditable='true']") ||
      Boolean(target.closest("iframe, [role='dialog']"));
    if (!bookView.hidden && !pageTurning && !isEditing && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToSpread(currentSpread === 1 ? 3 : 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToSpread(currentSpread === 1 ? 3 : 1);
      }
    }
    if (event.key !== "Escape") return;
    if (!roseOverlay.hidden) {
      closeRose();
      return;
    }
    if (!eyeOverlay.hidden) {
      closeEye();
      return;
    }
    if (!lycorisOverlay.hidden) {
      if (!ratingDialog.hidden) closeRatingDialog();
      else if (!misellusMessage.hidden) closeMisellusMessage();
      else closeLycoris();
      return;
    }
    if (!introView.hidden) returnToSpread(true);
    else if (!chapterTwoView.hidden) returnToSpread(false);
  });
  window.addEventListener("resize", () => {
    if (!roseOverlay.hidden) buildRose();
    if (!eyeOverlay.hidden && eyeCaption.classList.contains("visible")) drawEyeCaption();
    if (!lycorisOverlay.hidden) buildLycoris();
  }, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(frameId);
    else start();
  });

  resize();
  start();
})();
