(() => {
  const background = document.getElementById("firBackground");
  const lights = document.getElementById("firLights");
  const glitchCanvas = document.getElementById("firGlitch");
  const snowCanvas = document.getElementById("firSnow");
  const ink = background.getContext("2d", { alpha: false });
  const glow = lights.getContext("2d");
  const snowInk = snowCanvas.getContext("2d");
  const glitchInk = glitchCanvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const chapter = document.getElementById("chapterTwoView");
  const celebration = document.getElementById("newYearCelebration");
  const countdown = chapter.querySelector(".fir-countdown");
  const previewToggle = chapter.querySelector(".preview-toggle");
  const previewForm = chapter.querySelector(".preview-form");
  const previewPin = chapter.querySelector("#previewPin");
  const previewFeedback = chapter.querySelector(".preview-feedback");
  const previewReset = chapter.querySelector(".preview-reset");
  const garlandSwitch = chapter.querySelector(".garland-switch");
  const winterHeart = chapter.querySelector(".winter-heart");
  const winterRating = chapter.querySelector(".winter-rating");
  const winterClose = chapter.querySelector(".winter-rating-close");
  const winterOptions = chapter.querySelector(".winter-rating-options");
  const winterFeedback = chapter.querySelector(".winter-rating-feedback");
  const winterResponses = [
    "Спасибо за честность. В следующей главе попробую придумать что-то ещё интереснее ❄️",
    "Спасибо, что посмотрела! Запомню и постараюсь лучше 🌨️",
    "Есть куда расти. Пусть следующая глава согреет тебя сильнее 🧣",
    "Маленький снежок уже скатился. Спасибо за оценку ☃️",
    "Спасибо! В следующий раз добавлю ещё немного волшебства ✨",
    "Половина пути до десятки. Спасибо за честную оценку 🎄",
    "Уже теплее! Продолжу наполнять книгу сюрпризами 🌟",
    "Семь! Спасибо, мне приятно, что тебе понравилось 💗",
    "Восемь! Почти праздничная метель радости ❄️",
    "Девять! Осталась одна снежинка до десятки ✨",
    "Десять! Спасибо, Дашенька. С Новым Годом! 💗"
  ];
  for (let score = 0; score <= 10; score++) {
    const option = document.createElement("button");
    option.type = "button";
    option.dataset.rating = String(score);
    option.textContent = String(score);
    option.setAttribute("aria-pressed", "false");
    winterOptions.append(option);
  }
  function closeWinterRating(restoreFocus = true) {
    winterRating.hidden = true;
    winterFeedback.textContent = "";
    winterOptions.querySelectorAll("button").forEach(button => button.setAttribute("aria-pressed", "false"));
    if (restoreFocus) winterHeart.focus({ preventScroll: true });
  }
  winterHeart.addEventListener("click", () => {
    winterRating.hidden = false;
    winterClose.focus({ preventScroll: true });
  });
  winterClose.addEventListener("click", () => closeWinterRating());

  function showRatingKiss() {
    const kiss = document.createElement("div");
    kiss.className = "rating-kiss";
    kiss.textContent = "💋";
    kiss.setAttribute("aria-hidden", "true");
    document.body.append(kiss);
    window.setTimeout(() => kiss.remove(), 2600);
  }

  winterRating.addEventListener("click", event => {
    if (event.target === winterRating) closeWinterRating();
    const option = event.target.closest("button[data-rating]");
    if (!option) return;
    winterOptions.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(button === option));
    });
    const score = Number(option.dataset.rating);
    winterFeedback.textContent = winterResponses[score];
    if (score === 10) showRatingKiss();
  });
  winterRating.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closeWinterRating();
    } else if (event.key === "Tab") {
      const buttons = [...winterRating.querySelectorAll("button")];
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  const snowBurial = chapter.querySelector(".snow-burial");
  const celebrationTree = celebration.querySelector(".celebration-tree");
  const festiveTreeCanvas = document.getElementById("festiveTreeCanvas");
  let treeDrawn = false;
  let countdownFinished = false, previewActive = false, showingCelebration = false;
  let lightsOn = true, glitchTexture = null, glitchBars = [], glitchStart = 0, nextGlitch = 0;
  const colors = ["#294639", "#35543e", "#426447", "#527454", "#638365", "#759176", "#253d32"];
  const bulbColors = ["#8bdef0", "#ffcf82", "#f49578", "#83aef2", "#a4e2ad"];
  let running = false, frame = 0, lastDraw = 0, resizeTimer = 0;
  let width = 0, height = 0, bulbs = [], sprites = [];
  let flakes = [], lastSnowTime = 0;
  function buryPageInSnow() {
    snowBurial.classList.remove("is-burying");
    celebration.classList.remove("is-revealing");
    void snowBurial.offsetWidth;
    snowBurial.classList.add("is-burying");
    celebration.classList.add("is-revealing");
  }

  // Короткий праздничный салют после завершения снежного перехода.
  let fireworksFrame = 0;
  function launchFireworks() {
    if (reducedMotion.matches) return;
    const canvas = document.createElement("canvas");
    canvas.className = "report-fireworks";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ["#ffd166", "#ff6b8a", "#8be9fd", "#c7a6ff", "#a8e6a1", "#fff2cc"];
    const bursts = [];
    const started = performance.now();
    const duration = 8500;
    let nextBurst = 0;

    function burst(x, y, now) {
      const color = palette[Math.floor(Math.random() * palette.length)];
      const count = 110;
      const particles = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * .08;
        const speed = 1.2 + Math.random() * 3.2;
        particles.push({
          x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 900 + Math.random() * 650, age: 0,
          size: 1.2 + Math.random() * 1.8
        });
      }
      bursts.push({ color, particles, born: now });
    }

    function tick(now) {
      const elapsed = now - started;
      ctx.clearRect(0, 0, w, h);
      if (elapsed < duration && now >= nextBurst) {
        burst(w * (.16 + Math.random() * .68), h * (.13 + Math.random() * .42), now);
        nextBurst = now + 180 + Math.random() * 260;
      }
      for (let b = bursts.length - 1; b >= 0; b--) {
        const group = bursts[b];
        for (let i = group.particles.length - 1; i >= 0; i--) {
          const p = group.particles[i];
          p.age += 16;
          const life = p.age / p.life;
          if (life >= 1) { group.particles.splice(i, 1); continue; }
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= .985;
          p.vy = p.vy * .985 + .035;
          ctx.globalAlpha = (1 - life) * .95;
          ctx.fillStyle = group.color;
          ctx.shadowColor = group.color;
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!group.particles.length) bursts.splice(b, 1);
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      if (elapsed < duration || bursts.length) {
        fireworksFrame = requestAnimationFrame(tick);
      } else {
        canvas.remove();
        fireworksFrame = 0;
      }
    }
    cancelAnimationFrame(fireworksFrame);
    fireworksFrame = requestAnimationFrame(tick);
  }

  snowBurial.addEventListener("animationend", event => {
    if (event.target !== snowBurial || event.pseudoElement || event.animationName !== "snow-cover-fade") return;
    snowBurial.classList.remove("is-burying");
    celebration.classList.remove("is-revealing");
    launchFireworks();
  });

  const memories = [
    {
      title: "Начало года",
      text: "начало года было хорошим, мы пошли играть в майнкрафтик построили там домик ( ты построила  🙂) развились по полной и прошли этот мир, мне нравились ламповые разговоры с тобой ( да не каждый день ты могла говорить но все же ) и вообще что может быть лучше нежели играть в любимую игру с любимым человеком",
      photos: ["start-01.jpg", "start-02.jpg", "start-03.jpg", "start-04.jpg", "start-05.jpg", "start-06.jpg", "start-07.jpg", "start-08.jpg"]
    },
    {
      title: "Новогоднее настроение",
      text: "Ну я хз что написать, просто красивое новогоднее фото которое мне пиздец как нравиться",
      photos: ["newyear-photo.jpg"]
    },
    {
      title: "Середина года",
      text: "Впринципе про середину года я почти ничего сказать не могу( т.к не помню 🙂), у тебя было день рождение и вроде все что запомнилось из приятных событий",
      symbol: "🙃"
    },
    {
      title: "Летние приключения",
      text: "Лето мне запомнилось одновременно классным событием и одновременно нет... ( про это будет в следующем шарике ) классное событие это заново забег в Майнкрафте с модами, я впринципе хз что еще сказать, ты мой самый любимый игрок в Майне :)",
      photos: ["summer-01.jpg", "summer-02.jpg", "summer-03.jpg", "summer-04.jpg"]
    },
    {
      title: "После туч всегда выходит солнце",
      text: "Конечно на новый год не культурно говорить наверное о плохих событиях но все же скажу, наша ссора 5 августа которая мне въелась в память. Самая масштабная и длинная впринципе, но все же как говорится после туч всегда выходит солнце так что мы даже лучше стали друг друга понимать после нее. Из событий: я начал делать подарки в виде сайтов ( впринципе чем и сейчас занимаюсь 🙂)",
    }
  ];
  const memoryDialog = document.getElementById("memoryDialog");
  const memoryTitle = document.getElementById("memoryTitle");
  const memoryCopy = document.getElementById("memoryCopy");
  const memorySymbol = document.getElementById("memorySymbol");
  const memoryGallery = document.getElementById("memoryGallery");
  const memoryClose = memoryDialog.querySelector(".memory-close");
  const memoryLightbox = document.getElementById("memoryLightbox");
  const memoryLightboxImage = document.getElementById("memoryLightboxImage");
  let memoryReturnFocus = null;

  function closeMemoryLightbox() {
    memoryLightbox.hidden = true;
    memoryLightboxImage.removeAttribute("src");
  }
  function closeMemory() {
    closeMemoryLightbox();
    memoryDialog.hidden = true;
    if (memoryReturnFocus) memoryReturnFocus.focus({ preventScroll: true });
  }
  function openMemory(index, trigger) {
    const memory = memories[index];
    if (!memory) return;
    memoryReturnFocus = trigger;
    memoryTitle.textContent = memory.title;
    memoryCopy.textContent = memory.text;
    memorySymbol.textContent = memory.symbol || "";
    memorySymbol.hidden = !memory.symbol;
    memoryGallery.replaceChildren();
    (memory.photos || []).forEach((file, photoIndex) => {
      const image = document.createElement("img");
      image.src = `memories/${file}`;
      image.alt = `Фотография ${photoIndex + 1}: ${memory.title}`;
      image.loading = "eager";
      image.decoding = "async";
      image.addEventListener("click", () => {
        memoryLightboxImage.src = image.src;
        memoryLightboxImage.alt = image.alt;
        memoryLightbox.hidden = false;
        memoryLightbox.querySelector("button").focus({ preventScroll: true });
      });
      memoryGallery.append(image);
    });
    memoryDialog.hidden = false;
    memoryClose.focus({ preventScroll: true });
  }
  celebration.querySelectorAll(".memory-bauble").forEach(button => {
    button.addEventListener("click", () => openMemory(Number(button.dataset.memory), button));
  });
  memoryClose.addEventListener("click", closeMemory);
  memoryDialog.addEventListener("click", event => {
    if (event.target === memoryDialog) closeMemory();
  });
  memoryLightbox.querySelector(".memory-lightbox-close").addEventListener("click", closeMemoryLightbox);
  memoryLightbox.addEventListener("click", event => {
    if (event.target === memoryLightbox) closeMemoryLightbox();
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (!memoryLightbox.hidden) closeMemoryLightbox();
    else if (!memoryDialog.hidden) closeMemory();
  });

  function drawFestiveTree() {
    const ctx = festiveTreeCanvas.getContext("2d");
    const random = seededRandom(40721);
    const range = (a, b) => a + random() * (b - a);
    const greens = ["#173529", "#214332", "#2c5139", "#376447", "#46764f", "#5b885c", "#769d6d", "#9ab18a"];
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 500, 600);
    const bark = ctx.createLinearGradient(235, 0, 266, 0);
    bark.addColorStop(0, "#33251c");
    bark.addColorStop(.45, "#856244");
    bark.addColorStop(1, "#38291e");
    ctx.fillStyle = bark;
    ctx.beginPath();
    ctx.moveTo(244, 83);
    ctx.lineTo(256, 83);
    ctx.lineTo(268, 577);
    ctx.quadraticCurveTo(250, 587, 231, 577);
    ctx.closePath();
    ctx.fill();

    function bough(x, y, endX, endY, depth) {
      const dx = endX - x, dy = endY - y;
      const length = Math.hypot(dx, dy);
      if (length < 5) return;
      const bend = length * range(.09, .16);
      const cx = x + dx * .55, cy = y + dy * .55 + bend;
      const strokes = greens.map(() => new Path2D());
      const twigs = new Path2D();
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(cx, cy, endX, endY);
      ctx.strokeStyle = depth ? "#294432" : "#1b3328";
      ctx.lineWidth = Math.max(4, length * .105);
      ctx.stroke();
      function spray(sx, sy, angle, len) {
        const ex = sx + Math.cos(angle) * len;
        const ey = sy + Math.sin(angle) * len;
        twigs.moveTo(sx, sy);
        twigs.lineTo(ex, ey);
        const count = Math.max(3, Math.floor(len / 1.65));
        for (let n = 0; n < count; n++) {
          const t = (n + random() * .55) / count;
          const px = sx + (ex - sx) * t;
          const py = sy + (ey - sy) * t;
          for (const side of [-1, 1]) {
            const a = angle + side * range(.5, 1.15);
            const l = range(5, 11) * (.7 + .3 * Math.sin(t * Math.PI));
            const shade = Math.min(7, Math.floor(range(0, depth ? 7.8 : 6.5)));
            const path = strokes[shade];
            path.moveTo(px, py);
            path.quadraticCurveTo(px + Math.cos(a - .12) * l * .55,
              py + Math.sin(a - .12) * l * .55,
              px + Math.cos(a) * l, py + Math.sin(a) * l);
          }
        }
      }
      const angle = Math.atan2(dy, dx);
      const count = Math.max(4, Math.floor(length / 8));
      for (let i = 0; i < count; i++) {
        const t = (i + .4) / count;
        const u = 1 - t;
        const px = u * u * x + 2 * u * t * cx + t * t * endX;
        const py = u * u * y + 2 * u * t * cy + t * t * endY;
        for (const side of [-1, 1]) {
          const twigLength = Math.max(5, length * range(.19, .32) * (1 - t * .65));
          spray(px, py, angle + side * range(.46, .95), twigLength);
        }
      }
      spray(x, y, angle, length);
      ctx.strokeStyle = "#526044";
      ctx.lineWidth = .8;
      ctx.stroke(twigs);
      strokes.forEach((path, i) => {
        ctx.strokeStyle = greens[i];
        ctx.lineWidth = .85;
        ctx.stroke(path);
      });
    }

    // Lower branches first, so the shorter upper boughs overlap them.
    for (let tier = 0; tier < 17; tier++) {
      const y = 520 - tier * 26;
      const spread = 201 * Math.pow((y - 57) / 463, .91);
      for (const side of [-1, 1]) {
        bough(250 + range(-5, 5), y - range(20, 33),
          250 + side * spread * range(.92, 1.05), y + range(4, 17), 0);
      }
      for (const side of [-1, 1]) {
        bough(250 + range(-9, 9), y - range(28, 38),
          250 + side * spread * range(.42, .69), y + range(10, 23), 1);
      }
    }
    bough(250, 110, 250, 64, 1);

    function bulb(x, y, radius, color) {
      if (!lightsOn) {
        ctx.fillStyle = "#78694a";
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 4);
      halo.addColorStop(0, color + "b0");
      halo.addColorStop(1, color + "00");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, radius * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let row = 0; row < 7; row++) {
      const y = 130 + row * 57;
      const half = 13 + row * 23;
      ctx.beginPath();
      ctx.moveTo(250 - half, y);
      ctx.quadraticCurveTo(250, y + 29, 250 + half, y + 5);
      ctx.strokeStyle = lightsOn ? "#c29b55" : "#776b4c";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      for (let j = 0; j <= 6 + row; j++) {
        const t = j / (6 + row), u = 1 - t;
        bulb(250 - half + t * half * 2, u * u * y + 2 * u * t * (y + 29) + t * t * (y + 5),
          1.6, j % 3 ? "#ffe09a" : "#f2a4a0");
      }
    }
    const ornamentColors = ["#b84f62", "#d4a84e", "#6a9c92", "#b96b59"];
    for (let i = 0; i < 32; i++) {
      const y = range(135, 515);
      const half = (y - 65) * .39;
      const x = 250 + range(-half, half);
      const r = range(5, 10);
      ctx.fillStyle = "#c7a466";
      ctx.fillRect(x - 2, y - r - 3, 4, 5);
      const color = ornamentColors[i % ornamentColors.length];
      const ball = ctx.createRadialGradient(x - r * .38, y - r * .45, 1, x, y, r);
      ball.addColorStop(0, "#fff0cd");
      ball.addColorStop(.2, color);
      ball.addColorStop(1, "#33282a");
      ctx.fillStyle = ball;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function closePreviewForm() {
    previewForm.hidden = true;
    previewToggle.setAttribute("aria-expanded", "false");
    previewPin.value = "";
    previewFeedback.textContent = "";
  }
  garlandSwitch.addEventListener("click", () => {
    lightsOn = !lightsOn;
    garlandSwitch.setAttribute("aria-checked", String(lightsOn));
    garlandSwitch.querySelector(".switch-label").textContent = lightsOn ? "Гирлянда включена" : "Гирлянда выключена";
    document.documentElement.classList.toggle("lights-off", !lightsOn);
    if (treeDrawn) drawFestiveTree();
    if (running) drawLights(performance.now());
  });
  function updateCelebration() {
    const show = countdownFinished || previewActive;
    if (show !== showingCelebration) {
      showingCelebration = show;
      glitchStart = 0;
      nextGlitch = performance.now() + 6000;
      glitchInk.clearRect(0, 0, width, height);
      countdown.hidden = show;
      celebration.hidden = !show;
      chapter.classList.toggle("is-celebrating", show);
      if (show) requestAnimationFrame(syncSnowGround);
      else chapter.style.removeProperty("--ground-height");
      if (running) makeSnow(show);
      if (show && running) buryPageInSnow();
      else if (!show) {
        snowBurial.classList.remove("is-burying");
        celebration.classList.remove("is-revealing");
      }
      if (show && !treeDrawn) {
        drawFestiveTree();
        treeDrawn = true;
      }
    }
    previewToggle.hidden = show;
    previewReset.hidden = !previewActive || countdownFinished;
    if (show) closePreviewForm();
  }
  previewToggle.addEventListener("click", () => {
    const opening = previewForm.hidden;
    if (opening) {
      previewForm.hidden = false;
      previewToggle.setAttribute("aria-expanded", "true");
      previewPin.focus({ preventScroll: true });
    } else closePreviewForm();
  });
  previewForm.addEventListener("submit", event => {
    event.preventDefault();
    if (previewPin.value !== "583917") {
      previewFeedback.textContent = "Неверный PIN. Попробуй ещё раз.";
      previewPin.select();
      return;
    }
    previewActive = true;
    updateCelebration();
    previewReset.focus({ preventScroll: true });
  });
  previewForm.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closePreviewForm();
      previewToggle.focus();
    }
  });
  previewReset.addEventListener("click", () => {
    previewActive = false;
    updateCelebration();
    previewToggle.focus({ preventScroll: true });
  });

  function seededRandom(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function makeBulb(color) {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 96;
    const ctx = sprite.getContext("2d");
    const halo = ctx.createRadialGradient(48, 48, 1, 48, 48, 46);
    halo.addColorStop(0, "#fffce7");
    halo.addColorStop(.09, color);
    halo.addColorStop(.24, color + "a8");
    halo.addColorStop(.53, color + "36");
    halo.addColorStop(1, color + "00");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 96, 96);
    ctx.beginPath();
    ctx.arc(48, 48, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    return sprite;
  }

  function drawFir() {
    const random = seededRandom(10824);
    const between = (a, b) => a + random() * (b - a);
    const scale = Math.max(.68, Math.min(1.65, Math.min(width, height) / 620));
    const base = ink.createLinearGradient(0, 0, 0, height);
    base.addColorStop(0, "#192c25");
    base.addColorStop(.55, "#20352b");
    base.addColorStop(1, "#281e2a");
    ink.fillStyle = base;
    ink.fillRect(0, 0, width, height);

    function layer(depth) {
      const needles = colors.map(() => new Path2D());
      const wood = new Path2D();
      const needle = (x, y, angle, length, shade) => {
        const path = needles[shade];
        const ex = x + Math.cos(angle) * length;
        const ey = y + Math.sin(angle) * length;
        path.moveTo(x, y);
        path.quadraticCurveTo(
          x + Math.cos(angle - .15) * length * .56,
          y + Math.sin(angle - .15) * length * .56, ex, ey
        );
      };
      function twig(x, y, angle, length, size) {
        const bend = between(-.16, .16);
        const endX = x + Math.cos(angle + bend) * length;
        const endY = y + Math.sin(angle + bend) * length;
        wood.moveTo(x, y);
        wood.quadraticCurveTo(x + Math.cos(angle) * length * .53, y + Math.sin(angle) * length * .53, endX, endY);
        const count = Math.max(4, Math.floor(length / (2.4 * size)));
        for (let i = 0; i < count; i++) {
          const t = (i + random() * .65) / count;
          const px = x + (endX - x) * t;
          const py = y + (endY - y) * t;
          for (const side of [-1, 1]) {
            const nLength = between(10, 20) * size * (.65 + .35 * Math.sin(t * Math.PI));
            const shade = Math.min(6, Math.floor(between(0, depth === 0 ? 4 : 7)));
            needle(px, py, angle + bend * t + side * between(.55, 1.15), nLength, shade);
          }
        }
      }
      function bough(x, y, angle, length) {
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const bend = between(-.12, .12);
        twig(x, y, angle, length, scale * .86);
        const count = Math.floor(length / (17 * scale));
        for (let i = 1; i < count; i++) {
          const t = i / count;
          const px = x + dx * length * t;
          const py = y + dy * length * t;
          for (const side of [-1, 1]) {
            const twigLength = length * between(.18, .32) * (1 - .62 * t);
            twig(px, py, angle + bend * t + side * between(.52, .95), twigLength, scale);
          }
        }
      }
      const spacing = (depth === 0 ? 160 : 210) * scale;
      for (let y = -180 * scale; y < height + 80 * scale; y += spacing * .78) {
        for (let x = -160 * scale; x < width + 140 * scale; x += spacing) {
          bough(x + between(-35, 35) * scale, y + between(-30, 30) * scale,
            Math.PI / 2 + between(-.85, .85), between(170, 265) * scale);
        }
      }
      ink.lineCap = "round";
      ink.strokeStyle = depth ? "#66573a" : "#40452e";
      ink.lineWidth = 1.6 * scale;
      ink.stroke(wood);
      needles.forEach((path, i) => {
        ink.strokeStyle = colors[i];
        ink.lineWidth = (depth ? 1.15 : 1.4) * scale;
        ink.stroke(path);
      });
    }
    layer(0);
    ink.fillStyle = "rgba(12, 23, 18, .22)";
    ink.fillRect(0, 0, width, height);
    layer(1);
    const vignette = ink.createRadialGradient(width / 2, height * .48, 0, width / 2, height * .48, Math.max(width, height) * .68);
    vignette.addColorStop(0, "rgba(11, 18, 15, .55)");
    vignette.addColorStop(.55, "rgba(12, 19, 16, .22)");
    vignette.addColorStop(1, "rgba(21, 12, 22, .42)");
    ink.fillStyle = vignette;
    ink.fillRect(0, 0, width, height);
    const bottom = ink.createLinearGradient(0, height * .65, 0, height);
    bottom.addColorStop(0, "rgba(33, 17, 32, 0)");
    bottom.addColorStop(1, "rgba(33, 17, 32, .62)");
    ink.fillStyle = bottom;
    ink.fillRect(0, height * .65, width, height * .35);
  }

  function resizeScene() {
    if (!running) return;
    const nextWidth = Math.max(1, background.clientWidth);
    const nextHeight = Math.max(1, background.clientHeight);
    if (width === nextWidth && height === nextHeight) {
      syncSnowGround();
      makeSnow(showingCelebration);
      return;
    }
    width = nextWidth;
    height = nextHeight;
    const compact = matchMedia("(pointer: coarse), (max-width: 700px)").matches;
    const dpr = Math.min(devicePixelRatio || 1, compact ? 1.25 : 1.5);
    for (const [canvas, ctx] of [[background, ink], [lights, glow], [snowCanvas, snowInk], [glitchCanvas, glitchInk]]) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    drawFir();
    const random = seededRandom(5289);
    bulbs = [];
    const gap = Math.max(66, Math.min(105, width / 8));
    for (let y = gap * .22; y < height; y += gap * .85) {
      for (let x = gap * .18; x < width; x += gap) {
        bulbs.push({
          x: Math.max(8, Math.min(width - 8, x + (random() - .5) * gap * .72)),
          y: Math.max(8, Math.min(height - 8, y + (random() - .5) * gap * .62)),
          color: Math.floor(random() * bulbColors.length),
          size: 31 + random() * 22,
          phase: random() * Math.PI * 2
        });
      }
    }
    drawLights(performance.now());
    syncSnowGround();
    makeSnow(showingCelebration);
  }

  function syncSnowGround() {
    if (!showingCelebration || !celebrationTree.offsetHeight || !chapter.clientHeight) return;
    // Align the centre crest of the single ground layer with the foot of the trunk.
    const trunkY = celebration.offsetTop + celebrationTree.offsetTop + celebrationTree.offsetHeight * .94;
    const groundHeight = Math.max(100, (chapter.clientHeight - trunkY) / (1 - 93 / 220));
    chapter.style.setProperty("--ground-height", groundHeight + "px");
  }

  function makeSnow(intense) {
    const snowRandom = seededRandom(intense ? 9157 : 7823);
    const flakeCount = intense
      ? Math.min(720, Math.max(90, Math.round(width * height / 3200)))
      : Math.min(260, Math.round(width * height / 8500));
    flakes = Array.from({ length: flakeCount }, () => {
      const depth = snowRandom();
      return {
        x: snowRandom() * width,
        y: snowRandom() * height,
        radius: .7 + depth * (intense ? 2.5 : 2.2),
        speed: (15 + depth * 48) * (intense ? 1.25 : 1),
        drift: 5 + snowRandom() * (intense ? 22 : 14),
        phase: snowRandom() * Math.PI * 2,
        alpha: .25 + depth * .58
      };
    });
    lastSnowTime = 0;
    drawSnow(performance.now());
  }

  function drawSnow(time) {
    const dt = lastSnowTime
      ? Math.min(.08, (time - lastSnowTime) / 1000) * (reducedMotion.matches ? .22 : 1) : 0;
    lastSnowTime = time;
    snowInk.clearRect(0, 0, width, height);
    snowInk.fillStyle = "#f4f8ff";
    for (const flake of flakes) {
      flake.y += flake.speed * dt;
      flake.x += Math.sin(time / 1600 + flake.phase) * flake.drift * dt;
      if (flake.y > height + 5) flake.y = -5;
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;
      snowInk.globalAlpha = flake.alpha;
      snowInk.beginPath();
      snowInk.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      snowInk.fill();
    }
    snowInk.globalAlpha = 1;
  }

  function drawLights(time) {
    glow.clearRect(0, 0, width, height);
    if (!lightsOn) return;
    for (const bulb of bulbs) {
      glow.globalAlpha = reducedMotion.matches ? .9 : .76 + .2 * Math.sin(time / 1000 * 1.7 + bulb.phase);
      glow.drawImage(sprites[bulb.color], bulb.x - bulb.size / 2, bulb.y - bulb.size / 2, bulb.size, bulb.size);
    }
    glow.globalAlpha = 1;
  }
  function makeGlitchTexture() {
    const tile = document.createElement("canvas");
    tile.width = 256;
    tile.height = 24;
    const ctx = tile.getContext("2d");
    const random = seededRandom(9241);
    const tones = ["#4076e8", "#72c9bf", "#b369d1", "#83bb5b", "#253379", "#bfa66b"];
    for (let x = 0; x < tile.width;) {
      const w = 3 + Math.floor(random() * 22);
      ctx.fillStyle = tones[Math.floor(random() * tones.length)];
      ctx.fillRect(x, 0, w, tile.height);
      x += w;
    }
    for (let i = 0; i < 850; i++) {
      ctx.globalAlpha = .15 + random() * .5;
      ctx.fillStyle = tones[Math.floor(random() * tones.length)];
      ctx.fillRect(random() * 256, random() * 24, 1 + random() * 7, 1 + random() * 3);
    }
    return tile;
  }
  function drawGlitch(time) {
    glitchInk.clearRect(0, 0, width, height);
    if (reducedMotion.matches) return;
    if (!glitchStart && time >= nextGlitch) {
      glitchStart = time;
      const rawBars = Array.from({ length: 8 + Math.floor(Math.random() * 6) }, () => ({
        x: Math.random() * width * .8,
        y: Math.random() * height,
        w: width * (.07 + Math.random() * .35),
        h: 2 + Math.random() * 6,
        shift: (Math.random() - .5) * 22
      }));
      // Keep the entire tree and greeting clear of background interference.
      const protectedArea = celebration.hidden
        ? chapter.querySelector(".fir-countdown")
        : celebration;
      const box = protectedArea.getBoundingClientRect();
      const chapterBox = chapter.getBoundingClientRect();
      const left = Math.max(0, box.left - chapterBox.left - 28);
      const right = Math.min(width, box.right - chapterBox.left + 28);
      const top = box.top - chapterBox.top - 28;
      const bottom = box.bottom - chapterBox.top + 28;
      glitchBars = rawBars.flatMap(bar => {
        const end = Math.min(width, bar.x + bar.w);
        if (bar.y + bar.h < top || bar.y > bottom || end <= left || bar.x >= right) return [bar];
        const pieces = [];
        if (bar.x < left) pieces.push({ ...bar, w: left - bar.x });
        if (end > right) pieces.push({ ...bar, x: right, w: end - right });
        return pieces;
      });
    }
    if (!glitchStart) return;
    const progress = (time - glitchStart) / 760;
    if (progress >= 1) {
      glitchStart = 0;
      nextGlitch = time + 6500 + Math.random() * 6500;
      return;
    }
    const strength = Math.sin(Math.PI * progress);
    const ratio = background.width / width;
    for (const bar of glitchBars) {
      const w = Math.min(bar.w, width - bar.x);
      glitchInk.globalAlpha = strength * .7;
      glitchInk.drawImage(background, bar.x * ratio, bar.y * ratio, w * ratio, bar.h * ratio,
        bar.x + bar.shift * strength, bar.y, w, bar.h);
      glitchInk.globalAlpha = strength * .62;
      glitchInk.drawImage(glitchTexture, 0, 0, 256, 24, bar.x, bar.y, w, bar.h);
    }
    glitchInk.globalAlpha = 1;
  }
  function tick(time) {
    if (!running) return;
    if (time - lastDraw > (matchMedia("(pointer: coarse), (max-width: 700px)").matches ? 42 : 33)) {
      if (!reducedMotion.matches) drawLights(time);
      drawSnow(time);
      if (!reducedMotion.matches) drawGlitch(time);
      lastDraw = time;
    }
    frame = requestAnimationFrame(tick);
  }
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeScene, matchMedia("(pointer: coarse)").matches ? 300 : 150);
  }
  window.newYearScene = {
    setCountdownFinished(finished) {
      if (countdownFinished === finished) return;
      countdownFinished = finished;
      updateCelebration();
    },
    start() {
      if (running) return;
      running = true;
      if (showingCelebration) buryPageInSnow();
      if (!sprites.length) sprites = bulbColors.map(makeBulb);
      if (!glitchTexture) glitchTexture = makeGlitchTexture();
      glitchStart = 0;
      nextGlitch = performance.now() + 6000;
      resizeScene();
      window.addEventListener("resize", onResize);
      frame = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      if (!winterRating.hidden) closeWinterRating(false);
      previewActive = false;
      closePreviewForm();
      updateCelebration();
      cancelAnimationFrame(frame);
      glitchStart = 0;
      glitchInk.clearRect(0, 0, width, height);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
    }
  };
})();
