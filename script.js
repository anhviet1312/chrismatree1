(() => {
  "use strict";

  /* ----------------------------------------
     1. Sky Stars
  ---------------------------------------- */
  const skyStarsEl = document.getElementById("sky-stars");
  const STAR_COUNT = 48;

  for (let i = 0; i < STAR_COUNT; i++) {
    const star = document.createElement("span");
    star.className = "sky-star";
    const size = (Math.random() * 2.2 + 1).toFixed(1);
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
    star.style.top = `${(Math.random() * 68).toFixed(2)}%`;
    star.style.setProperty("--dur", `${(Math.random() * 3.5 + 2.5).toFixed(2)}s`);
    star.style.setProperty("--delay", `${(Math.random() * 4).toFixed(2)}s`);
    skyStarsEl.appendChild(star);
  }

  /* ----------------------------------------
     1B. 3D Rotating Realistic Pine Tree
  ---------------------------------------- */
  const treeCanvas = document.getElementById("tree-canvas");
  const LIGHT_MODES = [
    { id: "warm", label: "Ấm áp" },
    { id: "twinkle", label: "Nhấp nháy" },
    { id: "party", label: "Rực rỡ" },
    { id: "off", label: "Tắt" },
  ];

  let lightIndex = 0;
  let currentLightMode = "warm";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let spinEnabled = !prefersReducedMotion;

  const btnLights = document.getElementById("btn-lights");
  const lightModeText = document.getElementById("light-mode-text");
  const btnSpin = document.getElementById("btn-spin");
  const spinStateText = document.getElementById("spin-state-text");
  const treeStar = document.getElementById("tree-star");

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function treeHalfWidth(t) {
    const tierRipple = 1 + 0.06 * Math.sin(t * Math.PI * 11);
    return (8 + 166 * Math.pow(t, 0.92)) * tierRipple;
  }

  function createBoughSprites(dpr) {
    const SPRITE_SIZE = 80;
    const CENTER = SPRITE_SIZE / 2;
    const rand = mulberry32(884422);
    const DARK_PINES = ["#082015", "#0d2e1e", "#123c28"];
    const MID_PINES = ["#174d33", "#1e6141", "#26744f", "#2f855c"];
    const SNOW_COLORS = [
      "rgba(205, 224, 240, 0.75)",
      "rgba(232, 242, 252, 0.88)",
      "rgba(250, 253, 255, 0.96)",
    ];

    const configs = [
      { kind: "dark" }, { kind: "dark" }, { kind: "dark" }, { kind: "dark" },
      { kind: "mid" }, { kind: "mid" }, { kind: "mid" }, { kind: "mid" },
      { kind: "snow" }, { kind: "snow" }, { kind: "snow" }, { kind: "snow" },
    ];

    return configs.map((cfg) => {
      const c = document.createElement("canvas");
      c.width = Math.round(SPRITE_SIZE * dpr);
      c.height = Math.round(SPRITE_SIZE * dpr);
      const sCtx = c.getContext("2d");
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const needles = 26;
      for (let i = 0; i < needles; i++) {
        const angle = Math.PI * 0.16 + rand() * Math.PI * 0.68;
        const len = 14 + rand() * 19;
        const startX = CENTER + (rand() - 0.5) * 10;
        const startY = CENTER - 8 + (rand() - 0.5) * 8;
        const endX = startX + Math.cos(angle) * len;
        const endY = startY + Math.sin(angle) * len;

        sCtx.beginPath();
        sCtx.moveTo(startX, startY);
        sCtx.lineTo(endX, endY);
        sCtx.lineCap = "round";

        if (cfg.kind === "snow" && i > needles * 0.44) {
          sCtx.strokeStyle = SNOW_COLORS[Math.floor(rand() * SNOW_COLORS.length)];
          sCtx.lineWidth = 1.5 + rand() * 1.4;
        } else if (cfg.kind === "dark") {
          sCtx.strokeStyle = DARK_PINES[Math.floor(rand() * DARK_PINES.length)];
          sCtx.lineWidth = 1.5 + rand() * 1.1;
        } else {
          sCtx.strokeStyle = MID_PINES[Math.floor(rand() * MID_PINES.length)];
          sCtx.lineWidth = 1.3 + rand() * 1.1;
        }
        sCtx.stroke();
      }

      if (cfg.kind === "snow") {
        for (let p = 0; p < 3; p++) {
          sCtx.beginPath();
          sCtx.ellipse(
            CENTER + (rand() - 0.5) * 18,
            CENTER + (rand() - 0.3) * 10,
            4 + rand() * 5,
            2 + rand() * 2.5,
            (rand() - 0.5) * 0.5,
            0,
            Math.PI * 2
          );
          sCtx.fillStyle = "rgba(246, 251, 255, 0.55)";
          sCtx.fill();
        }
      }

      return c;
    });
  }

  function buildTreeData() {
    const rand = mulberry32(20261225);
    const TOP_Y = 58;
    const BASE_Y = 434;

    const boughs = [];
    const ROWS = 22;
    for (let r = ROWS; r >= 0; r--) {
      const t = r / ROWS;
      const rowY = TOP_Y + t * (BASE_Y - TOP_Y);
      const maxW = treeHalfWidth(t);
      const count = Math.max(5, Math.round(5 + t * 20));
      const rowOffset = rand() * Math.PI * 2;

      for (let i = 0; i < count; i++) {
        const baseTheta = rowOffset + (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.25;
        const radius = maxW * (0.64 + rand() * 0.28);
        const y = rowY + (rand() - 0.5) * 9;
        const scale = 0.62 + t * 0.52 + rand() * 0.18;

        // Under-bough shadow sprite + outer snow/green sprite
        const isSnowy = rand() < 0.64;
        const spriteIdx = isSnowy
          ? 8 + Math.floor(rand() * 4)
          : (rand() < 0.45 ? Math.floor(rand() * 4) : 4 + Math.floor(rand() * 4));

        boughs.push({
          type: "bough",
          y,
          r: radius,
          theta: baseTheta,
          scale,
          spriteIdx,
          flip: rand() < 0.5,
        });
      }
    }

    const spirals = [];
    const spiralSteps = 180;
    const turns = 3.4;
    for (let i = 0; i < spiralSteps; i++) {
      const u = i / spiralSteps;
      const theta = u * turns * Math.PI * 2 + 0.4;
      const y = TOP_Y + 10 + u * (BASE_Y - TOP_Y - 14);
      const r = treeHalfWidth(u) * 0.96;
      spirals.push({
        type: "spiral",
        y: y + (rand() - 0.5) * 5,
        r: r + (rand() - 0.5) * 4,
        theta,
        size: 1.3 + rand() * 1.9,
        sparkle: rand() < 0.24,
      });
    }

    const bulbs = [];
    const BULB_KINDS = ["warm", "gold", "red", "blue", "green"];
    const bulbCount = 36;
    for (let i = 0; i < bulbCount; i++) {
      const u = 0.1 + (i / (bulbCount - 1)) * 0.87;
      const y = TOP_Y + u * (BASE_Y - TOP_Y);
      const r = treeHalfWidth(u) * (0.86 + rand() * 0.12);
      const theta = i * 2.39996 + rand() * 0.3; // golden-angle distribution around 360°
      bulbs.push({
        type: "bulb",
        y,
        r,
        theta,
        kind: BULB_KINDS[i % BULB_KINDS.length],
        phase: rand() * Math.PI * 2,
        size: 4 + u * 1.5,
      });
    }

    const ornamentSpecs = [
      { kind: "candyCane", u: 0.24, theta: 1.15 },
      { kind: "gingerbread", u: 0.31, theta: 2.35 },
      { kind: "baubleRed", u: 0.43, theta: 0.85 },
      { kind: "baubleGold", u: 0.47, theta: 3.45 },
      { kind: "snowflake", u: 0.56, theta: 1.95 },
      { kind: "gingerbread", u: 0.60, theta: 4.4 },
      { kind: "baubleBlue", u: 0.68, theta: 5.5 },
      { kind: "baubleRed", u: 0.74, theta: 2.85 },
      { kind: "candyCane", u: 0.78, theta: 0.4 },
      { kind: "baubleBlue", u: 0.82, theta: 1.35 },
      { kind: "baubleGold", u: 0.87, theta: 3.9 },
      { kind: "snowflake", u: 0.90, theta: 5.15 },
    ];

    const ornaments = ornamentSpecs.map((spec) => {
      const y = TOP_Y + spec.u * (BASE_Y - TOP_Y);
      const r = treeHalfWidth(spec.u) * 0.94;
      return {
        type: "ornament",
        kind: spec.kind,
        y,
        r,
        theta: spec.theta,
      };
    });

    return { boughs, spirals, bulbs, ornaments, TOP_Y, BASE_Y };
  }

  function drawOrnament(tCtx, kind, x, y, scale) {
    tCtx.save();
    tCtx.translate(x, y);
    tCtx.scale(scale, scale);

    // Subtle hanging thread
    tCtx.strokeStyle = "rgba(255, 224, 138, 0.75)";
    tCtx.lineWidth = 1.2;
    tCtx.beginPath();
    tCtx.moveTo(0, -16);
    tCtx.lineTo(0, -8);
    tCtx.stroke();

    if (kind === "baubleRed" || kind === "baubleBlue" || kind === "baubleGold") {
      const radius = kind === "baubleBlue" ? 11.5 : 10;
      const g = tCtx.createRadialGradient(-radius * 0.35, -radius * 0.35, 1, 0, 0, radius);
      if (kind === "baubleRed") {
        g.addColorStop(0, "#ff99aa");
        g.addColorStop(0.4, "#d62828");
        g.addColorStop(1, "#5c0910");
      } else if (kind === "baubleBlue") {
        g.addColorStop(0, "#b8ecff");
        g.addColorStop(0.42, "#2196f3");
        g.addColorStop(1, "#083059");
      } else {
        g.addColorStop(0, "#fff5c8");
        g.addColorStop(0.42, "#f6bd41");
        g.addColorStop(1, "#7c4c05");
      }

      // Cap
      tCtx.fillStyle = "#ffd166";
      tCtx.fillRect(-3, -radius - 2.5, 6, 3.5);

      tCtx.beginPath();
      tCtx.arc(0, 0, radius, 0, Math.PI * 2);
      tCtx.fillStyle = g;
      tCtx.fill();

      if (kind === "baubleBlue") {
        tCtx.strokeStyle = "rgba(232, 248, 255, 0.88)";
        tCtx.lineWidth = 2.2;
        tCtx.beginPath();
        tCtx.moveTo(-radius * 0.9, 1);
        tCtx.quadraticCurveTo(-radius * 0.3, -4, 0, 1);
        tCtx.quadraticCurveTo(radius * 0.3, 6, radius * 0.9, 1);
        tCtx.stroke();
      }

      // Gloss highlight
      tCtx.fillStyle = "rgba(255, 255, 255, 0.58)";
      tCtx.beginPath();
      tCtx.ellipse(-radius * 0.32, -radius * 0.35, radius * 0.28, radius * 0.16, -0.5, 0, Math.PI * 2);
      tCtx.fill();
    } else if (kind === "candyCane") {
      tCtx.rotate(-0.15);
      tCtx.lineCap = "round";
      tCtx.strokeStyle = "#ffffff";
      tCtx.lineWidth = 5;
      tCtx.beginPath();
      tCtx.moveTo(-5, 2);
      tCtx.bezierCurveTo(-5, -8, 6, -8, 6, 2);
      tCtx.lineTo(6, 17);
      tCtx.stroke();

      tCtx.setLineDash([4, 4]);
      tCtx.strokeStyle = "#d62828";
      tCtx.stroke();
      tCtx.setLineDash([]);
    } else if (kind === "gingerbread") {
      tCtx.fillStyle = "#c07234";
      // Arms
      tCtx.strokeStyle = "#b3672b";
      tCtx.lineWidth = 5.5;
      tCtx.lineCap = "round";
      tCtx.beginPath();
      tCtx.moveTo(-10, 4);
      tCtx.lineTo(10, 4);
      tCtx.stroke();
      // Legs
      tCtx.beginPath();
      tCtx.moveTo(-3.5, 11);
      tCtx.lineTo(-5.5, 19);
      tCtx.moveTo(3.5, 11);
      tCtx.lineTo(5.5, 19);
      tCtx.stroke();
      // Body & Head
      tCtx.beginPath();
      tCtx.roundRect(-5.5, 0, 11, 13, 4);
      tCtx.fill();
      tCtx.beginPath();
      tCtx.arc(0, -4.5, 6.5, 0, Math.PI * 2);
      tCtx.fill();
      // Icing eyes & buttons
      tCtx.fillStyle = "#ffffff";
      tCtx.beginPath();
      tCtx.arc(-2.2, -5.5, 1, 0, Math.PI * 2);
      tCtx.arc(2.2, -5.5, 1, 0, Math.PI * 2);
      tCtx.fill();
      tCtx.fillStyle = "#e63946";
      tCtx.beginPath();
      tCtx.arc(0, 5, 1.3, 0, Math.PI * 2);
      tCtx.fill();
      tCtx.fillStyle = "#ffd166";
      tCtx.beginPath();
      tCtx.arc(0, 9.5, 1.3, 0, Math.PI * 2);
      tCtx.fill();
    } else if (kind === "snowflake") {
      tCtx.strokeStyle = "#9be3ff";
      tCtx.lineWidth = 2.1;
      tCtx.lineCap = "round";
      for (let a = 0; a < 3; a++) {
        tCtx.save();
        tCtx.rotate((a * Math.PI) / 3);
        tCtx.beginPath();
        tCtx.moveTo(0, -11);
        tCtx.lineTo(0, 11);
        tCtx.moveTo(-3, -7.5);
        tCtx.lineTo(0, -5);
        tCtx.lineTo(3, -7.5);
        tCtx.moveTo(-3, 7.5);
        tCtx.lineTo(0, 5);
        tCtx.lineTo(3, 7.5);
        tCtx.stroke();
        tCtx.restore();
      }
      tCtx.fillStyle = "#ffffff";
      tCtx.beginPath();
      tCtx.arc(0, 0, 2.2, 0, Math.PI * 2);
      tCtx.fill();
    }

    tCtx.restore();
  }

  function drawTopStar(tCtx, cx, cy, rotY, mode) {
    const horizScale = Math.max(0.22, Math.abs(Math.cos(rotY)));
    tCtx.save();
    tCtx.translate(cx, cy);

    if (mode !== "off") {
      const halo = tCtx.createRadialGradient(0, 0, 4, 0, 0, 34);
      halo.addColorStop(0, "rgba(255, 232, 148, 0.58)");
      halo.addColorStop(1, "rgba(255, 200, 80, 0)");
      tCtx.fillStyle = halo;
      tCtx.beginPath();
      tCtx.arc(0, 0, 34, 0, Math.PI * 2);
      tCtx.fill();
    }

    tCtx.scale(horizScale, 1);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 23 : 9.8;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }

    const starGrad = tCtx.createLinearGradient(-18, -22, 18, 22);
    if (mode === "off") {
      starGrad.addColorStop(0, "#b89948");
      starGrad.addColorStop(1, "#6b541b");
    } else {
      starGrad.addColorStop(0, "#fffbe0");
      starGrad.addColorStop(0.55, "#ffd166");
      starGrad.addColorStop(1, "#e08d2d");
    }

    tCtx.beginPath();
    tCtx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      tCtx.lineTo(pts[i][0], pts[i][1]);
    }
    tCtx.closePath();
    tCtx.fillStyle = starGrad;
    tCtx.fill();
    tCtx.strokeStyle = mode === "off" ? "#997d36" : "#fff7d6";
    tCtx.lineWidth = 1.2;
    tCtx.stroke();

    tCtx.restore();
  }

  function getBulbAppearance(kind, phase, timeSec, mode) {
    if (mode === "off") {
      return { color: "#334e5c", alpha: 0.35, glow: false };
    }

    const PALETTE = {
      warm: "#ffd166",
      gold: "#ffe07d",
      red: "#ff5d73",
      blue: "#64dfdf",
      green: "#80ed99",
    };

    if (mode === "warm") {
      const pulse = 0.68 + 0.32 * Math.sin(timeSec * 2.1 + phase);
      return { color: kind === "red" ? "#ffb347" : "#ffd166", alpha: pulse, glow: true };
    }

    if (mode === "twinkle") {
      const pulse = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(timeSec * 2.7 + phase));
      return { color: PALETTE[kind], alpha: pulse, glow: true };
    }

    // party
    const on = Math.sin(timeSec * 6.5 + phase * 2) > -0.15;
    return { color: PALETTE[kind], alpha: on ? 1 : 0.28, glow: on };
  }

  const W = 460;
  const H = 560;
  const CX = 230;
  const FOCAL = 680;
  const treeDpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const treeCtx = treeCanvas ? treeCanvas.getContext("2d") : null;
  const boughSprites = createBoughSprites(treeDpr);
  const treeData = buildTreeData();

  if (treeCanvas) {
    treeCanvas.width = Math.round(W * treeDpr);
    treeCanvas.height = Math.round(H * treeDpr);
  }

  let rotY = 0;
  let lastFrameTime = performance.now();
  let treeAnimId = null;

  function drawTreeFrame(now) {
    if (!treeCtx) return;
    const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
    lastFrameTime = now;
    const timeSec = now * 0.001;

    if (spinEnabled) {
      rotY = (rotY + dt * 0.42) % (Math.PI * 2);
    }

    treeCtx.setTransform(treeDpr, 0, 0, treeDpr, 0, 0);
    treeCtx.clearRect(0, 0, W, H);

    // 1. Snowy ground mound
    const snowGrad = treeCtx.createRadialGradient(CX, 495, 25, CX, 515, 220);
    snowGrad.addColorStop(0, "#eef6fc");
    snowGrad.addColorStop(0.6, "#cfe0ef");
    snowGrad.addColorStop(1, "#95b4cf");
    treeCtx.beginPath();
    treeCtx.ellipse(CX, 516, 212, 43, 0, 0, Math.PI * 2);
    treeCtx.fillStyle = snowGrad;
    treeCtx.fill();

    // Decorative golden ring at base
    treeCtx.save();
    treeCtx.strokeStyle = "rgba(244, 198, 96, 0.42)";
    treeCtx.lineWidth = 2.2;
    treeCtx.beginPath();
    treeCtx.ellipse(CX, 494, 174, 29, 0, 0, Math.PI * 2);
    treeCtx.stroke();

    treeCtx.strokeStyle = "rgba(244, 198, 96, 0.28)";
    treeCtx.lineWidth = 1.4;
    treeCtx.beginPath();
    treeCtx.ellipse(CX, 494, 160, 26, 0, 0, Math.PI * 2);
    treeCtx.stroke();
    treeCtx.restore();

    // Cast shadow on snow
    treeCtx.beginPath();
    treeCtx.ellipse(CX, 488, 134, 21, 0, 0, Math.PI * 2);
    treeCtx.fillStyle = "rgba(8, 22, 38, 0.34)";
    treeCtx.fill();

    // 2. Wooden trunk
    const trunkGrad = treeCtx.createLinearGradient(CX - 20, 0, CX + 20, 0);
    trunkGrad.addColorStop(0, "#3a2013");
    trunkGrad.addColorStop(0.42, "#6c4028");
    trunkGrad.addColorStop(1, "#2a160c");
    treeCtx.fillStyle = trunkGrad;
    treeCtx.beginPath();
    treeCtx.roundRect(CX - 19, 424, 38, 68, 5);
    treeCtx.fill();

    // 3. Project 3D items & split back vs front of interior cone
    const backItems = [];
    const frontItems = [];

    const projectAndPush = (item) => {
      const theta = item.theta + rotY;
      const x3d = Math.cos(theta) * item.r;
      const z3d = Math.sin(theta) * item.r;
      const persp = FOCAL / (FOCAL - z3d);
      const sx = CX + x3d * persp;
      const sy = item.y + z3d * 0.055;
      const entry = { item, z3d, sx, sy, persp };
      if (z3d < 0) backItems.push(entry);
      else frontItems.push(entry);
    };

    treeData.boughs.forEach(projectAndPush);
    treeData.spirals.forEach(projectAndPush);
    treeData.bulbs.forEach(projectAndPush);
    treeData.ornaments.forEach(projectAndPush);

    const byDepth = (a, b) => a.z3d - b.z3d;
    backItems.sort(byDepth);
    frontItems.sort(byDepth);

    const renderEntry = ({ item, z3d, sx, sy, persp }) => {
      if (item.type === "bough") {
        const sprite = boughSprites[item.spriteIdx];
        const drawSize = 76 * item.scale * persp;
        treeCtx.save();
        treeCtx.translate(sx, sy);
        if (item.flip) treeCtx.scale(-1, 1);
        treeCtx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        treeCtx.restore();
      } else if (item.type === "spiral") {
        const isFront = z3d >= 0;
        const alpha = isFront ? 0.55 + Math.min(0.4, (z3d / 170) * 0.4) : 0.24;
        const r = item.size * persp;
        treeCtx.beginPath();
        treeCtx.arc(sx, sy, r, 0, Math.PI * 2);
        treeCtx.fillStyle = `rgba(255, 224, 138, ${alpha.toFixed(2)})`;
        treeCtx.fill();

        if (isFront && item.sparkle) {
          treeCtx.beginPath();
          treeCtx.arc(sx, sy, r * 2.1, 0, Math.PI * 2);
          treeCtx.fillStyle = "rgba(255, 210, 102, 0.22)";
          treeCtx.fill();
        }
      } else if (item.type === "bulb") {
        const app = getBulbAppearance(item.kind, item.phase, timeSec, currentLightMode);
        const br = item.size * persp;
        const depthFade = z3d < 0 ? 0.65 : 1;

        if (app.glow) {
          const halo = treeCtx.createRadialGradient(sx, sy, 0.5, sx, sy, br * 2.8);
          halo.addColorStop(0, app.color);
          halo.addColorStop(1, "rgba(255, 210, 102, 0)");
          treeCtx.save();
          treeCtx.globalAlpha = app.alpha * 0.65 * depthFade;
          treeCtx.fillStyle = halo;
          treeCtx.beginPath();
          treeCtx.arc(sx, sy, br * 2.8, 0, Math.PI * 2);
          treeCtx.fill();
          treeCtx.restore();
        }

        treeCtx.save();
        treeCtx.globalAlpha = app.alpha * depthFade;
        treeCtx.fillStyle = app.color;
        treeCtx.beginPath();
        treeCtx.arc(sx, sy, br, 0, Math.PI * 2);
        treeCtx.fill();
        treeCtx.restore();
      } else if (item.type === "ornament") {
        drawOrnament(treeCtx, item.kind, sx, sy, persp * 0.95);
      }
    };

    backItems.forEach(renderEntry);

    // 4. Deep evergreen core cone at z=0 to occlude back-side branches cleanly
    const coreGrad = treeCtx.createLinearGradient(CX, treeData.TOP_Y, CX, treeData.BASE_Y);
    coreGrad.addColorStop(0, "#103a27");
    coreGrad.addColorStop(0.5, "#0b291b");
    coreGrad.addColorStop(1, "#061810");
    treeCtx.fillStyle = coreGrad;
    treeCtx.beginPath();
    treeCtx.moveTo(CX, treeData.TOP_Y);
    for (let s = 0; s <= 36; s++) {
      const t = s / 36;
      const y = treeData.TOP_Y + t * (treeData.BASE_Y - treeData.TOP_Y);
      treeCtx.lineTo(CX + treeHalfWidth(t) * 0.84, y);
    }
    for (let s = 36; s >= 0; s--) {
      const t = s / 36;
      const y = treeData.TOP_Y + t * (treeData.BASE_Y - treeData.TOP_Y);
      treeCtx.lineTo(CX - treeHalfWidth(t) * 0.84, y);
    }
    treeCtx.closePath();
    treeCtx.fill();

    frontItems.forEach(renderEntry);

    // 5. 3D rotating top star
    drawTopStar(treeCtx, CX, 44, rotY, currentLightMode);

    if (activeSeason === "christmas" && (spinEnabled || currentLightMode !== "off")) {
      treeAnimId = requestAnimationFrame(drawTreeFrame);
    } else {
      treeAnimId = null;
    }
  }

  function ensureTreeLoop() {
    if (activeSeason === "christmas" && !treeAnimId) {
      lastFrameTime = performance.now();
      treeAnimId = requestAnimationFrame(drawTreeFrame);
    }
  }

  /* ----------------------------------------
     2. Season Switcher & Dual Countdowns
  ---------------------------------------- */
  let activeSeason = "christmas";
  const tabChristmas = document.getElementById("tab-christmas");
  const tabTet = document.getElementById("tab-tet");
  const christmasStage = document.getElementById("christmas-stage");
  const tetStage = document.getElementById("tet-stage");
  const controlsChristmas = document.getElementById("controls-christmas");
  const controlsTet = document.getElementById("controls-tet");
  const sceneTitle = document.getElementById("scene-title");
  const sceneSubtitle = document.getElementById("scene-subtitle");
  const countdownEl = document.getElementById("countdown-pill");

  // Exact Gregorian dates for Mùng 1 Tết Nguyên Đán (Month is 0-indexed: 0=Jan, 1=Feb)
  const TET_DATES = [
    new Date(2026, 1, 17, 0, 0, 0),
    new Date(2027, 1, 6, 0, 0, 0),
    new Date(2028, 0, 26, 0, 0, 0),
    new Date(2029, 1, 13, 0, 0, 0),
    new Date(2030, 1, 3, 0, 0, 0),
    new Date(2031, 0, 23, 0, 0, 0),
    new Date(2032, 1, 11, 0, 0, 0),
  ];

  function updateCountdown() {
    const now = new Date();

    if (activeSeason === "tet") {
      for (const tetStart of TET_DATES) {
        const tetEnd = new Date(tetStart.getTime() + 3 * 24 * 60 * 60 * 1000);
        if (now >= tetStart && now < tetEnd) {
          countdownEl.textContent = "🧧 Chúc Mừng Năm Mới! Vạn Sự Như Ý!";
          return;
        }
      }

      const nextTet = TET_DATES.find((d) => d > now) || new Date(now.getFullYear() + 1, 1, 1, 0, 0, 0);
      const diffMs = nextTet - now;
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diffMs / (1000 * 60)) % 60);
      countdownEl.textContent = `🏮 Còn ${days} ngày ${hours} giờ ${mins} phút đến Tết Nguyên Đán`;
      return;
    }

    const year = now.getFullYear();
    const month = now.getMonth();
    const day = now.getDate();

    if (month === 11 && day === 25) {
      countdownEl.textContent = "🎄 Chúc Mừng Giáng Sinh! Merry Christmas!";
      return;
    }

    if (month === 11 && day === 24) {
      countdownEl.textContent = "✨ Đêm Giáng Sinh an lành đang đến rất gần!";
      return;
    }

    let target = new Date(year, 11, 25, 0, 0, 0);
    if (now > target) {
      target = new Date(year + 1, 11, 25, 0, 0, 0);
    }

    const diffMs = target - now;
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diffMs / (1000 * 60)) % 60);

    countdownEl.textContent = `❄️ Còn ${days} ngày ${hours} giờ ${mins} phút đến Giáng sinh`;
  }

  updateCountdown();
  setInterval(updateCountdown, 30000);

  /* ----------------------------------------
     3. Light Modes & Spin Toggle
  ---------------------------------------- */
  function applyLightMode(index) {
    lightIndex = index % LIGHT_MODES.length;
    const mode = LIGHT_MODES[lightIndex];
    currentLightMode = mode.id;
    document.body.dataset.lights = mode.id;
    lightModeText.textContent = mode.label;
    ensureTreeLoop();
  }

  function updateSpinUI() {
    btnSpin.setAttribute("aria-pressed", String(spinEnabled));
    spinStateText.textContent = spinEnabled ? "Đang xoay" : "Đứng yên";
  }

  applyLightMode(0);
  updateSpinUI();
  ensureTreeLoop();

  btnLights.addEventListener("click", () => {
    applyLightMode(lightIndex + 1);
  });

  btnSpin.addEventListener("click", () => {
    spinEnabled = !spinEnabled;
    updateSpinUI();
    ensureTreeLoop();
  });

  treeStar.addEventListener("click", () => {
    applyLightMode(lightIndex + 1);
  });

  treeStar.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      applyLightMode(lightIndex + 1);
    }
  });

  /* ----------------------------------------
     4. Snowfall & Tet Spring FX Canvas
  ---------------------------------------- */
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  const btnSnow = document.getElementById("btn-snow");
  const snowStateText = document.getElementById("snow-state-text");
  const btnTetFx = document.getElementById("btn-tet-fx");
  const tetFxText = document.getElementById("tet-fx-text");

  const SNOW_MODES = [
    { id: "gentle", label: "Nhẹ nhàng", countScale: 1 },
    { id: "crystals", label: "Bông tuyết", countScale: 0.78 },
    { id: "blizzard", label: "Bão tuyết", countScale: 1.9 },
    { id: "sparkle", label: "Lấp lánh", countScale: 1.05 },
    { id: "off", label: "Tắt", countScale: 0 },
  ];

  const TET_FX_MODES = [
    { id: "petals", label: "Hoa đào" },
    { id: "fireworks", label: "Pháo hoa" },
    { id: "both", label: "Hoa & Pháo" },
    { id: "fireflies", label: "Đom đóm" },
    { id: "off", label: "Tắt" },
  ];

  let snowModeIndex = 0;
  let tetFxIndex = 2; // Start with "Hoa & Pháo" for festive Tết impact!
  let snowflakes = [];
  let petals = [];
  let fireworks = [];
  let fireworkTimer = 0;
  let fireflies = [];
  let animationFrameId = null;

  function currentSnowMode() {
    return SNOW_MODES[snowModeIndex];
  }

  function currentTetFxMode() {
    return TET_FX_MODES[tetFxIndex];
  }

  function isOverlayFxActive() {
    if (activeSeason === "tet") {
      return currentTetFxMode().id !== "off";
    }
    return currentSnowMode().id !== "off";
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createFlake(startTop = false, modeId = currentSnowMode().id) {
    const isBlizzard = modeId === "blizzard";
    const isCrystal = modeId === "crystals";
    const isSparkle = modeId === "sparkle";

    return {
      x: Math.random() * window.innerWidth,
      y: startTop ? -14 : Math.random() * window.innerHeight,
      radius: isCrystal
        ? Math.random() * 4.5 + 3.2
        : isBlizzard
        ? Math.random() * 2 + 1
        : isSparkle
        ? Math.random() * 2.8 + 1.4
        : Math.random() * 2.4 + 1.1,
      speedY: isBlizzard
        ? Math.random() * 2.6 + 2.8
        : isCrystal
        ? Math.random() * 0.8 + 0.55
        : isSparkle
        ? Math.random() * 0.65 + 0.35
        : Math.random() * 0.9 + 0.55,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: isBlizzard ? Math.random() * 0.6 + 0.3 : Math.random() * 0.45 + 0.15,
      alpha: Math.random() * 0.55 + 0.35,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.03,
      isDetailed: isCrystal ? Math.random() < 0.52 : isSparkle ? Math.random() < 0.45 : false,
      twinklePhase: Math.random() * Math.PI * 2,
      warmTint: isSparkle && Math.random() < 0.38,
    };
  }

  function createPetal(startTop = false) {
    const colors = ["#ff8fab", "#ffb3c6", "#ff7597", "#ffc2d1"];
    return {
      x: Math.random() * window.innerWidth,
      y: startTop ? -14 : Math.random() * window.innerHeight,
      size: Math.random() * 4.2 + 4.2,
      speedY: Math.random() * 0.85 + 0.65,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: Math.random() * 0.8 + 0.35,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.045,
      flipPhase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.35 + 0.6,
    };
  }

  function createFirefly() {
    return {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 2.2 + 1.4,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function spawnFirework() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cx = vw * (0.14 + Math.random() * 0.72);
    const cy = vh * (0.14 + Math.random() * 0.34);
    const palettes = [
      ["#ffd166", "#ff9f1c", "#fff3b0"],
      ["#ff4d6d", "#ff8fa3", "#ffd166"],
      ["#4cc9f0", "#80ed99", "#ffffff"],
      ["#f72585", "#ffd166", "#72efdd"],
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 34;
    const sparks = [];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
      const spd = 1.4 + Math.random() * 2.5;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: pal[i % pal.length],
        size: 1.5 + Math.random() * 1.4,
      });
    }
    fireworks.push({ sparks, life: 1 });
  }

  function initSnow() {
    if (activeSeason === "tet") {
      const fxId = currentTetFxMode().id;
      const petalCount = Math.min(48, Math.max(24, Math.floor(window.innerWidth / 28)));
      petals = fxId === "petals" || fxId === "both"
        ? Array.from({ length: petalCount }, () => createPetal(false))
        : [];
      fireflies = fxId === "fireflies"
        ? Array.from({ length: 36 }, createFirefly)
        : [];
      if (fxId !== "fireworks" && fxId !== "both") {
        fireworks = [];
      } else if (fireworks.length === 0) {
        spawnFirework();
      }
      return;
    }

    const mode = currentSnowMode();
    if (mode.id === "off") {
      snowflakes = [];
      return;
    }
    const baseCount = Math.min(95, Math.max(45, Math.floor(window.innerWidth / 16)));
    const count = Math.round(baseCount * mode.countScale);
    snowflakes = Array.from({ length: count }, () => createFlake(false, mode.id));
  }

  function drawCrystalFlake(x, y, r, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(225, 244, 255, ${alpha.toFixed(2)})`;
    ctx.lineWidth = Math.max(0.9, r * 0.16);
    ctx.lineCap = "round";

    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      const branch = r * 0.36;
      ctx.moveTo(-branch * 0.7, -r * 0.58);
      ctx.lineTo(0, -r * 0.36);
      ctx.lineTo(branch * 0.7, -r * 0.58);
      ctx.moveTo(-branch * 0.7, r * 0.58);
      ctx.lineTo(0, r * 0.36);
      ctx.lineTo(branch * 0.7, r * 0.58);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSparkleFlake(x, y, r, alpha, warmTint) {
    const rgb = warmTint ? "255, 224, 145" : "220, 244, 255";
    ctx.save();
    ctx.translate(x, y);

    // Soft bokeh halo
    const halo = ctx.createRadialGradient(0, 0, 0.2, 0, 0, r * 2.8);
    halo.addColorStop(0, `rgba(${rgb}, ${Math.min(1, alpha * 0.95).toFixed(2)})`);
    halo.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Crisp 4-point star glint
    ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, alpha).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-r * 1.9, 0);
    ctx.lineTo(r * 1.9, 0);
    ctx.moveTo(0, -r * 1.9);
    ctx.lineTo(0, r * 1.9);
    ctx.stroke();
    ctx.restore();
  }

  function renderTetFx(timeSec) {
    const fxId = currentTetFxMode().id;

    // 1. Fireworks
    if (fxId === "fireworks" || fxId === "both") {
      fireworkTimer += 1;
      if (fireworkTimer > 68) {
        fireworkTimer = 0;
        spawnFirework();
      }

      for (let f = fireworks.length - 1; f >= 0; f--) {
        const fw = fireworks[f];
        fw.life -= 0.016;
        if (fw.life <= 0) {
          fireworks.splice(f, 1);
          continue;
        }
        for (const sp of fw.sparks) {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.032; // gentle gravity
          sp.vx *= 0.985;

          ctx.save();
          ctx.globalAlpha = Math.max(0, fw.life);
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * fw.life + 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // 2. Falling Peach Blossoms (Hoa đào)
    if (fxId === "petals" || fxId === "both") {
      for (const p of petals) {
        p.driftPhase += 0.018;
        p.rot += p.rotSpeed;
        p.flipPhase += 0.045;
        p.y += p.speedY;
        p.x += 0.35 + Math.sin(p.driftPhase) * p.driftAmp;

        if (p.y > window.innerHeight + 14) Object.assign(p, createPetal(true));
        if (p.x > window.innerWidth + 14) p.x = -14;
        if (p.x < -14) p.x = window.innerWidth + 14;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + 0.45 * Math.cos(p.flipPhase));
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 3. Spring Fireflies (Đom đóm)
    if (fxId === "fireflies") {
      for (const ff of fireflies) {
        ff.phase += 0.04;
        ff.x += ff.vx + Math.sin(timeSec + ff.phase) * 0.3;
        ff.y += ff.vy + Math.cos(timeSec * 0.8 + ff.phase) * 0.25;
        if (ff.x < 0) ff.x = window.innerWidth;
        if (ff.x > window.innerWidth) ff.x = 0;
        if (ff.y < 0) ff.y = window.innerHeight;
        if (ff.y > window.innerHeight) ff.y = 0;

        const glowAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(ff.phase));
        const halo = ctx.createRadialGradient(ff.x, ff.y, 0.3, ff.x, ff.y, ff.radius * 4.5);
        halo.addColorStop(0, `rgba(255, 224, 120, ${glowAlpha.toFixed(2)})`);
        halo.addColorStop(1, "rgba(255, 200, 80, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(ff.x, ff.y, ff.radius * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function renderSnow(now = performance.now()) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (!isOverlayFxActive()) {
      animationFrameId = null;
      return;
    }

    const timeSec = now * 0.001;

    if (activeSeason === "tet") {
      renderTetFx(timeSec);
      animationFrameId = requestAnimationFrame(renderSnow);
      return;
    }

    const mode = currentSnowMode();
    const windX = mode.id === "blizzard" ? 2.4 + Math.sin(timeSec * 0.8) * 0.9 : 0;

    for (const flake of snowflakes) {
      flake.driftPhase += 0.015;
      flake.rot += flake.rotSpeed;
      flake.twinklePhase += 0.06;
      flake.y += flake.speedY;
      flake.x += windX + Math.sin(flake.driftPhase) * flake.driftAmp;

      if (flake.y > window.innerHeight + 14) {
        Object.assign(flake, createFlake(true, mode.id));
      }
      if (flake.x > window.innerWidth + 14) flake.x = -14;
      if (flake.x < -14) flake.x = window.innerWidth + 14;

      if (mode.id === "crystals" && flake.isDetailed) {
        drawCrystalFlake(flake.x, flake.y, flake.radius, flake.rot, flake.alpha);
      } else if (mode.id === "blizzard") {
        ctx.strokeStyle = `rgba(235, 246, 255, ${(flake.alpha * 0.85).toFixed(2)})`;
        ctx.lineWidth = flake.radius * 0.85;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(flake.x, flake.y);
        ctx.lineTo(flake.x - windX * 2.2, flake.y - flake.speedY * 1.6);
        ctx.stroke();
      } else if (mode.id === "sparkle") {
        const pulseAlpha = flake.alpha * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(flake.twinklePhase)));
        if (flake.isDetailed) {
          drawSparkleFlake(flake.x, flake.y, flake.radius, pulseAlpha, flake.warmTint);
        } else {
          const rgb = flake.warmTint ? "255, 224, 145" : "230, 245, 255";
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${pulseAlpha.toFixed(2)})`;
          ctx.fill();
        }
      } else {
        const r = mode.id === "crystals" ? Math.min(2.6, flake.radius * 0.42) : flake.radius;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 248, 255, ${flake.alpha})`;
        ctx.fill();
      }
    }

    animationFrameId = requestAnimationFrame(renderSnow);
  }

  function ensureOverlayFxLoop() {
    initSnow();
    if (isOverlayFxActive() && !animationFrameId) {
      animationFrameId = requestAnimationFrame(renderSnow);
    } else if (!isOverlayFxActive()) {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function applySnowMode(index) {
    snowModeIndex = index % SNOW_MODES.length;
    const mode = currentSnowMode();
    btnSnow.setAttribute("aria-pressed", String(mode.id !== "off"));
    snowStateText.textContent = mode.label;
    ensureOverlayFxLoop();
  }

  function applyTetFxMode(index) {
    tetFxIndex = index % TET_FX_MODES.length;
    const mode = currentTetFxMode();
    btnTetFx.setAttribute("aria-pressed", String(mode.id !== "off"));
    tetFxText.textContent = mode.label;
    ensureOverlayFxLoop();
  }

  let lastSnowWidth = window.innerWidth;
  resizeCanvas();
  applySnowMode(0);
  tetFxText.textContent = currentTetFxMode().label;

  window.addEventListener("resize", () => {
    resizeCanvas();
    if (Math.abs(window.innerWidth - lastSnowWidth) > 40) {
      lastSnowWidth = window.innerWidth;
      initSnow();
    }
  });

  btnSnow.addEventListener("click", () => {
    applySnowMode(snowModeIndex + 1);
  });

  btnTetFx.addEventListener("click", () => {
    applyTetFxMode(tetFxIndex + 1);
  });

  /* ----------------------------------------
     4B. Full-Sky Santa & Reindeer (Varied Trajectories)
  ---------------------------------------- */
  const santaBackCanvas = document.getElementById("santa-back-canvas");
  const santaFrontCanvas = document.getElementById("santa-front-canvas");
  const santaBackCtx = santaBackCanvas ? santaBackCanvas.getContext("2d") : null;
  const santaFrontCtx = santaFrontCanvas ? santaFrontCanvas.getContext("2d") : null;

  function resizeSantaCanvases() {
    if (!santaBackCanvas || !santaFrontCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);

    santaBackCanvas.width = w;
    santaBackCanvas.height = h;
    santaFrontCanvas.width = w;
    santaFrontCanvas.height = h;

    santaBackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    santaFrontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function smoothstep(t) {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  }

  function evalFlightPattern(patternIdx, u, vw, vh) {
    const cx = vw * 0.5;
    const rx = vw < 520 ? vw * 0.37 : vw * 0.42;

    if (patternIdx === 0) {
      // Wide panoramic orbit around the whole night sky
      return {
        x: cx + Math.cos(u) * rx,
        y: vh * 0.33 + Math.sin(u) * (vh * 0.12) + Math.sin(u * 2) * (vh * 0.055),
        z: Math.sin(u),
      };
    }

    if (patternIdx === 1) {
      // Sweeping figure-eight across the sky & tree
      return {
        x: cx + Math.sin(u) * rx,
        y: vh * 0.3 + Math.sin(u * 2) * (vh * 0.16),
        z: Math.cos(u),
      };
    }

    // Pattern 2: Diagonal swoop from high sky down across the scene and soaring back
    return {
      x: cx + Math.cos(u + 0.5) * rx,
      y: vh * 0.32 - Math.cos(u + 0.5) * (vh * 0.15) + Math.sin(u * 3) * (vh * 0.045),
      z: Math.sin(u + 0.5),
    };
  }

  function sampleFlightPoint(clockSec, vw, vh) {
    const SEGMENT_SEC = 13;
    const BLEND_SEC = 2.8;
    const u = clockSec * 0.48;

    const segIndex = Math.floor(clockSec / SEGMENT_SEC);
    const segProgress = clockSec - segIndex * SEGMENT_SEC;
    const pA = segIndex % 3;
    const pB = (segIndex + 1) % 3;

    const a = evalFlightPattern(pA, u, vw, vh);
    let pt = a;

    if (segProgress > SEGMENT_SEC - BLEND_SEC) {
      const blend = smoothstep((segProgress - (SEGMENT_SEC - BLEND_SEC)) / BLEND_SEC);
      const b = evalFlightPattern(pB, u, vw, vh);
      pt = {
        x: a.x + (b.x - a.x) * blend,
        y: a.y + (b.y - a.y) * blend,
        z: a.z + (b.z - a.z) * blend,
      };
    }

    const minY = Math.max(70, vh * 0.13);
    const maxY = Math.min(vh - 145, vh * 0.62);
    pt.y = Math.max(minY, Math.min(maxY, pt.y));
    return pt;
  }

  function drawSkyReindeer(ctx2d, x, y, legPhase, isRudolph) {
    ctx2d.save();
    ctx2d.translate(x, y);

    const strideA = Math.sin(legPhase) * 4.5;
    const strideB = Math.sin(legPhase + Math.PI) * 4.5;

    // Legs (galloping)
    ctx2d.strokeStyle = "#6e3f1c";
    ctx2d.lineWidth = 2.2;
    ctx2d.lineCap = "round";
    ctx2d.beginPath();
    ctx2d.moveTo(-4.5, 3.5);
    ctx2d.lineTo(-6.5 + strideA, 11);
    ctx2d.moveTo(-2, 3.5);
    ctx2d.lineTo(-1 + strideB, 11);
    ctx2d.moveTo(4.5, 3.5);
    ctx2d.lineTo(4.5 + strideB, 11);
    ctx2d.moveTo(6.8, 3.5);
    ctx2d.lineTo(9 + strideA, 11);
    ctx2d.stroke();

    // Tail
    ctx2d.fillStyle = "#efe0d1";
    ctx2d.beginPath();
    ctx2d.ellipse(-8.8, -0.5, 2.5, 1.5, -0.5, 0, Math.PI * 2);
    ctx2d.fill();

    // Body
    ctx2d.fillStyle = isRudolph ? "#a3602d" : "#8b5125";
    ctx2d.beginPath();
    ctx2d.ellipse(0, 0, 8.5, 4.7, -0.08, 0, Math.PI * 2);
    ctx2d.fill();

    // Belly highlight
    ctx2d.fillStyle = "rgba(245, 224, 200, 0.35)";
    ctx2d.beginPath();
    ctx2d.ellipse(0, 2.2, 5.5, 1.8, -0.05, 0, Math.PI * 2);
    ctx2d.fill();

    // Neck & Head
    ctx2d.fillStyle = isRudolph ? "#a3602d" : "#8b5125";
    ctx2d.beginPath();
    ctx2d.moveTo(4.5, -1);
    ctx2d.lineTo(9, -8);
    ctx2d.lineTo(12.2, -6.2);
    ctx2d.lineTo(7.8, 1.2);
    ctx2d.closePath();
    ctx2d.fill();

    ctx2d.beginPath();
    ctx2d.ellipse(11.6, -7.2, 4.7, 3, 0.15, 0, Math.PI * 2);
    ctx2d.fill();

    // Red festive collar / scarf
    ctx2d.strokeStyle = isRudolph ? "#e63946" : "#ffd166";
    ctx2d.lineWidth = 1.9;
    ctx2d.beginPath();
    ctx2d.moveTo(6.2, -3.5);
    ctx2d.lineTo(10.5, -2.2);
    ctx2d.stroke();

    // Golden bell
    ctx2d.fillStyle = "#ffd166";
    ctx2d.beginPath();
    ctx2d.arc(10.6, -1.3, 1.3, 0, Math.PI * 2);
    ctx2d.fill();

    // Antlers
    ctx2d.strokeStyle = "#e3c08d";
    ctx2d.lineWidth = 1.35;
    ctx2d.beginPath();
    ctx2d.moveTo(9.5, -9.5);
    ctx2d.lineTo(7, -15.5);
    ctx2d.moveTo(8.3, -12.8);
    ctx2d.lineTo(10.9, -14.4);
    ctx2d.moveTo(11.2, -9.5);
    ctx2d.lineTo(11.8, -14.8);
    ctx2d.stroke();

    // Eye
    ctx2d.fillStyle = "#1a120b";
    ctx2d.beginPath();
    ctx2d.arc(12.6, -7.8, 0.85, 0, Math.PI * 2);
    ctx2d.fill();

    // Rudolph glowing red nose
    if (isRudolph) {
      const noseGlow = ctx2d.createRadialGradient(16.2, -6.4, 0.5, 16.2, -6.4, 8);
      noseGlow.addColorStop(0, "rgba(255, 65, 95, 0.96)");
      noseGlow.addColorStop(1, "rgba(255, 65, 95, 0)");
      ctx2d.fillStyle = noseGlow;
      ctx2d.beginPath();
      ctx2d.arc(16.2, -6.4, 8, 0, Math.PI * 2);
      ctx2d.fill();

      ctx2d.fillStyle = "#ff3b5c";
      ctx2d.beginPath();
      ctx2d.arc(16, -6.4, 1.9, 0, Math.PI * 2);
      ctx2d.fill();
    }

    ctx2d.restore();
  }

  function drawSkySantaSleigh(ctx2d, x, y, scaleX, scaleY, pitch, timeSec, isFront) {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.rotate(pitch);
    ctx2d.globalAlpha = isFront ? 1 : 0.84;
    ctx2d.scale(scaleX, scaleY);

    // Golden reins from Santa to reindeer
    ctx2d.strokeStyle = "rgba(255, 220, 125, 0.86)";
    ctx2d.lineWidth = 1.1;
    ctx2d.beginPath();
    ctx2d.moveTo(-2, -4);
    ctx2d.quadraticCurveTo(9, 1, 21, -2.5);
    ctx2d.moveTo(-2, -4);
    ctx2d.quadraticCurveTo(16, 2.5, 40, -3.5);
    ctx2d.stroke();

    // Two galloping reindeer (rear + Rudolph leading)
    drawSkyReindeer(ctx2d, 20, -1.8, timeSec * 8.8 + 1.5, false);
    drawSkyReindeer(ctx2d, 40, 0.6, timeSec * 8.8, true);

    // Gift sack & mini gifts sticking out of sleigh back
    ctx2d.fillStyle = "#e9a825";
    ctx2d.fillRect(-24, -10.5, 5, 5);
    ctx2d.fillStyle = "#2a9d8f";
    ctx2d.beginPath();
    ctx2d.ellipse(-19, -5, 7, 6.2, -0.25, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.fillStyle = "#ffd166";
    ctx2d.fillRect(-21, -11, 4.5, 2.2);

    // Santa Claus sitting in sleigh
    ctx2d.fillStyle = "#d62828";
    ctx2d.beginPath();
    ctx2d.ellipse(-9, -4, 7, 7.6, -0.1, 0, Math.PI * 2);
    ctx2d.fill();

    // Black belt & gold buckle
    ctx2d.fillStyle = "#1a1a1a";
    ctx2d.fillRect(-15.5, -3.2, 13, 2.2);
    ctx2d.fillStyle = "#ffd166";
    ctx2d.fillRect(-10.5, -3.2, 2.8, 2.2);

    // Waving arm
    ctx2d.strokeStyle = "#d62828";
    ctx2d.lineWidth = 3.4;
    ctx2d.lineCap = "round";
    ctx2d.beginPath();
    ctx2d.moveTo(-5.5, -6);
    ctx2d.lineTo(-1, -11.8 + Math.sin(timeSec * 5.2) * 1.8);
    ctx2d.stroke();
    ctx2d.fillStyle = "#ffffff";
    ctx2d.beginPath();
    ctx2d.arc(-1, -11.8 + Math.sin(timeSec * 5.2) * 1.8, 1.8, 0, Math.PI * 2);
    ctx2d.fill();

    // Head, rosy cheek & beard
    ctx2d.fillStyle = "#ffcdb2";
    ctx2d.beginPath();
    ctx2d.arc(-8.5, -13, 4.5, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.fillStyle = "rgba(255, 107, 107, 0.55)";
    ctx2d.beginPath();
    ctx2d.arc(-6.6, -12.4, 1.2, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.fillStyle = "#ffffff";
    ctx2d.beginPath();
    ctx2d.arc(-7.3, -10.8, 4.1, 0, Math.PI);
    ctx2d.fill();

    // Santa hat + pom-pom
    ctx2d.fillStyle = "#d62828";
    ctx2d.beginPath();
    ctx2d.moveTo(-13, -15.4);
    ctx2d.lineTo(-4.8, -15.4);
    ctx2d.lineTo(-13.4, -22.2);
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.fillStyle = "#ffffff";
    ctx2d.beginPath();
    ctx2d.roundRect(-13.6, -16.6, 9.6, 2.8, 1.4);
    ctx2d.fill();
    ctx2d.beginPath();
    ctx2d.arc(-13.8, -22.2, 1.9, 0, Math.PI * 2);
    ctx2d.fill();

    // Sleigh body (crimson + gold trim)
    ctx2d.fillStyle = "#b81d24";
    ctx2d.beginPath();
    ctx2d.moveTo(-25, -4.5);
    ctx2d.quadraticCurveTo(-22.5, 6, -11, 6);
    ctx2d.lineTo(1.5, 6);
    ctx2d.quadraticCurveTo(7, 6, 6, -1);
    ctx2d.quadraticCurveTo(0, 1.2, -4.5, 0);
    ctx2d.lineTo(-16, 0);
    ctx2d.quadraticCurveTo(-20.5, 0, -25, -4.5);
    ctx2d.closePath();
    ctx2d.fill();

    ctx2d.strokeStyle = "#ffd166";
    ctx2d.lineWidth = 1.6;
    ctx2d.stroke();

    // Glowing golden lantern on sleigh front
    const lanternGlow = ctx2d.createRadialGradient(6.8, -1.5, 0.5, 6.8, -1.5, 9);
    lanternGlow.addColorStop(0, "rgba(255, 232, 140, 0.95)");
    lanternGlow.addColorStop(1, "rgba(255, 200, 75, 0)");
    ctx2d.fillStyle = lanternGlow;
    ctx2d.beginPath();
    ctx2d.arc(6.8, -1.5, 9, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.fillStyle = "#fff3b0";
    ctx2d.beginPath();
    ctx2d.arc(6.8, -1.5, 1.8, 0, Math.PI * 2);
    ctx2d.fill();

    // Sleigh golden runners
    ctx2d.strokeStyle = "#ffd166";
    ctx2d.lineWidth = 2;
    ctx2d.lineCap = "round";
    ctx2d.beginPath();
    ctx2d.moveTo(-24, 9.8);
    ctx2d.lineTo(3.5, 9.8);
    ctx2d.quadraticCurveTo(10.5, 9.8, 11, 4);
    ctx2d.moveTo(-18, 6);
    ctx2d.lineTo(-19, 9.8);
    ctx2d.moveTo(-3, 6);
    ctx2d.lineTo(-3, 9.8);
    ctx2d.stroke();

    ctx2d.restore();
  }

  let santaFlightClock = 2.4;
  let santaLastTime = performance.now();

  function renderSantaFrame(now) {
    if (!santaBackCtx || !santaFrontCtx) return;

    const dt = Math.min((now - santaLastTime) / 1000, 0.1);
    santaLastTime = now;
    const timeSec = now * 0.001;

    if (!prefersReducedMotion) {
      santaFlightClock += dt;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    santaBackCtx.clearRect(0, 0, vw, vh);
    santaFrontCtx.clearRect(0, 0, vw, vh);

    if (activeSeason === "tet") {
      renderTetSkyFrame(dt, timeSec, vw, vh);
      if (!prefersReducedMotion) {
        requestAnimationFrame(renderSantaFrame);
      }
      return;
    }

    // Responsive larger scale: ~110px wide on phones, ~175px wide on desktop
    const baseScale = Math.min(1.9, Math.max(1.18, Math.min(vw, vh) / 360));

    // Golden stardust trail along recent path
    const TRAIL_COUNT = 22;
    for (let k = TRAIL_COUNT; k >= 1; k--) {
      const sampleT = Math.max(0, santaFlightClock - k * 0.045);
      const tPt = sampleFlightPoint(sampleT, vw, vh);
      const progress = 1 - k / (TRAIL_COUNT + 1);
      const isFront = tPt.z >= 0;
      const targetCtx = isFront ? santaFrontCtx : santaBackCtx;
      const jitterX = (((k * 37) % 13) - 6) * baseScale * 0.5;
      const jitterY = (((k * 53) % 11) - 5) * baseScale * 0.5;
      const dotR = (1.3 + progress * 2.5) * baseScale * (0.85 + tPt.z * 0.15);
      const dotAlpha = progress * (isFront ? 0.78 : 0.42);

      targetCtx.beginPath();
      targetCtx.arc(tPt.x + jitterX, tPt.y + jitterY, dotR, 0, Math.PI * 2);
      targetCtx.fillStyle = `rgba(255, 226, 138, ${dotAlpha.toFixed(2)})`;
      targetCtx.fill();
    }

    // Current position & flight tangent for natural heading + pitch
    const pt = sampleFlightPoint(santaFlightClock, vw, vh);
    const prevPt = sampleFlightPoint(Math.max(0, santaFlightClock - 0.02), vw, vh);
    const nextPt = sampleFlightPoint(santaFlightClock + 0.02, vw, vh);
    const dx = nextPt.x - prevPt.x;
    const dy = nextPt.y - prevPt.y;

    const facing = dx >= 0 ? 1 : -1;
    const refSpeed = Math.max(1.5, vw * 0.006);
    const turnSquash = Math.max(0.32, Math.min(1, Math.abs(dx) / refSpeed));
    const pitchAngle = Math.max(-0.3, Math.min(0.3, Math.atan2(dy, Math.abs(dx) + vw * 0.004)));

    const depthScale = 1 + pt.z * 0.22;
    const finalScaleY = baseScale * depthScale;
    const finalScaleX = facing * turnSquash * finalScaleY;
    const isFront = pt.z >= 0;
    const targetCtx = isFront ? santaFrontCtx : santaBackCtx;

    drawSkySantaSleigh(
      targetCtx,
      pt.x,
      pt.y,
      finalScaleX,
      finalScaleY,
      facing * pitchAngle,
      timeSec,
      isFront
    );

    if (!prefersReducedMotion) {
      requestAnimationFrame(renderSantaFrame);
    }
  }

  resizeSantaCanvases();
  window.addEventListener("resize", resizeSantaCanvases);
  requestAnimationFrame(renderSantaFrame);

  /* ----------------------------------------
     4C. Tet Courtyard, Peach Tree & Lanterns
  ---------------------------------------- */
  const tetCanvas = document.getElementById("tet-canvas");
  const tetCtx = tetCanvas ? tetCanvas.getContext("2d") : null;
  const btnTetLights = document.getElementById("btn-tet-lights");
  const tetLightText = document.getElementById("tet-light-text");
  const btnTetCalligraphy = document.getElementById("btn-tet-calligraphy");
  const btnTetMusic = document.getElementById("btn-tet-music");
  const tetMusicText = document.getElementById("tet-music-text");
  const tetLanternHit = document.getElementById("tet-lantern-hit");

  const TET_LIGHT_MODES = [
    { id: "warm", label: "Ấm áp" },
    { id: "bright", label: "Rực rỡ" },
    { id: "eve", label: "Giao thừa" },
    { id: "off", label: "Tắt" },
  ];

  let tetLightIndex = 0;

  if (tetCanvas) {
    tetCanvas.width = Math.round(W * treeDpr);
    tetCanvas.height = Math.round(H * treeDpr);
  }

  function buildTetBlossoms() {
    const rand = mulberry32(20270206);
    const branchTips = [
      { x: 162, y: 274, r: 42 },
      { x: 122, y: 242, r: 46 },
      { x: 158, y: 196, r: 44 },
      { x: 205, y: 156, r: 48 },
      { x: 248, y: 132, r: 46 },
      { x: 292, y: 168, r: 48 },
      { x: 326, y: 214, r: 45 },
      { x: 280, y: 246, r: 44 },
      { x: 222, y: 218, r: 42 },
    ];

    const PETAL_SHADES = [
      ["#ff8fab", "#ff5c8a"],
      ["#ffb3c6", "#ff7597"],
      ["#ffc8dd", "#ff85a1"],
      ["#ff7096", "#e6396b"],
    ];

    const blossoms = [];
    for (const cluster of branchTips) {
      const count = 18;
      for (let i = 0; i < count; i++) {
        const ang = rand() * Math.PI * 2;
        const dist = Math.pow(rand(), 0.65) * cluster.r;
        blossoms.push({
          x: cluster.x + Math.cos(ang) * dist,
          y: cluster.y + Math.sin(ang) * dist * 0.78,
          size: 4.5 + rand() * 4.5,
          rot: rand() * Math.PI * 2,
          palette: PETAL_SHADES[Math.floor(rand() * PETAL_SHADES.length)],
          isBud: rand() < 0.22,
          hasLeaf: rand() < 0.28,
          leafAngle: rand() * Math.PI * 2,
          phase: rand() * Math.PI * 2,
        });
      }
    }

    const hangingItems = [
      { type: "lixi", x: 120, y: 264 },
      { type: "lixi", x: 314, y: 228 },
      { type: "tag", x: 184, y: 186 },
      { type: "tag", x: 266, y: 162 },
      { type: "lixi", x: 238, y: 236 },
    ];

    return { blossoms, hangingItems };
  }

  const tetData = buildTetBlossoms();

  function drawCoupletScroll(ctx2d, x, y, words) {
    ctx2d.save();
    ctx2d.translate(x, y);

    // Shadow & Silk body
    ctx2d.fillStyle = "rgba(10, 2, 4, 0.35)";
    ctx2d.fillRect(-13, 4, 28, 132);

    const silkGrad = ctx2d.createLinearGradient(-14, 0, 14, 0);
    silkGrad.addColorStop(0, "#9e141f");
    silkGrad.addColorStop(0.5, "#cc1c2b");
    silkGrad.addColorStop(1, "#8d111b");
    ctx2d.fillStyle = silkGrad;
    ctx2d.fillRect(-14, 0, 28, 130);

    ctx2d.strokeStyle = "#f2c15a";
    ctx2d.lineWidth = 1.2;
    ctx2d.strokeRect(-11.5, 4, 23, 122);

    // Wooden top/bottom rollers
    ctx2d.fillStyle = "#5c331e";
    ctx2d.fillRect(-17, -4, 34, 5);
    ctx2d.fillRect(-17, 129, 34, 5);
    ctx2d.fillStyle = "#ffd166";
    ctx2d.beginPath();
    ctx2d.arc(-17, -1.5, 2.5, 0, Math.PI * 2);
    ctx2d.arc(17, -1.5, 2.5, 0, Math.PI * 2);
    ctx2d.arc(-17, 131.5, 2.5, 0, Math.PI * 2);
    ctx2d.arc(17, 131.5, 2.5, 0, Math.PI * 2);
    ctx2d.fill();

    // Vertical golden calligraphy words
    ctx2d.fillStyle = "#ffe599";
    ctx2d.font = "italic 700 10.5px 'Cormorant Garamond', Georgia, serif";
    ctx2d.textAlign = "center";
    ctx2d.textBaseline = "middle";
    words.forEach((word, idx) => {
      ctx2d.fillText(word, 0, 20 + idx * 28);
    });

    ctx2d.restore();
  }

  function drawHangingLantern(ctx2d, x, y, sway, modeId, timeSec) {
    ctx2d.save();
    ctx2d.translate(x, y - 34);
    ctx2d.rotate(sway);
    ctx2d.translate(0, 34);

    // Hanging cord
    ctx2d.strokeStyle = "#ffd166";
    ctx2d.lineWidth = 1.5;
    ctx2d.beginPath();
    ctx2d.moveTo(0, -34);
    ctx2d.lineTo(0, -18);
    ctx2d.stroke();

    // Glow halo
    if (modeId !== "off") {
      const pulse =
        modeId === "eve"
          ? 0.65 + 0.35 * Math.sin(timeSec * 4.5 + x)
          : modeId === "bright"
          ? 0.92
          : 0.72 + 0.14 * Math.sin(timeSec * 2 + x);
      const halo = ctx2d.createRadialGradient(0, 0, 4, 0, 0, 46);
      halo.addColorStop(0, `rgba(255, 198, 92, ${(0.58 * pulse).toFixed(2)})`);
      halo.addColorStop(0.5, `rgba(255, 102, 72, ${(0.24 * pulse).toFixed(2)})`);
      halo.addColorStop(1, "rgba(255, 100, 60, 0)");
      ctx2d.fillStyle = halo;
      ctx2d.beginPath();
      ctx2d.arc(0, 0, 46, 0, Math.PI * 2);
      ctx2d.fill();
    }

    // Lantern silk body
    const bodyGrad = ctx2d.createRadialGradient(-4, -3, 2, 0, 0, 22);
    if (modeId === "off") {
      bodyGrad.addColorStop(0, "#9c323b");
      bodyGrad.addColorStop(1, "#4f1419");
    } else {
      bodyGrad.addColorStop(0, "#ffcf70");
      bodyGrad.addColorStop(0.42, "#e63946");
      bodyGrad.addColorStop(1, "#8c111b");
    }
    ctx2d.fillStyle = bodyGrad;
    ctx2d.beginPath();
    ctx2d.ellipse(0, 0, 19, 17, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // Lantern ribs
    ctx2d.strokeStyle = "rgba(255, 209, 102, 0.45)";
    ctx2d.lineWidth = 1;
    ctx2d.beginPath();
    ctx2d.ellipse(0, 0, 10, 17, 0, 0, Math.PI * 2);
    ctx2d.stroke();

    // Gold top/bottom caps
    ctx2d.fillStyle = "#ffd166";
    ctx2d.fillRect(-9, -18.5, 18, 3.5);
    ctx2d.fillRect(-8, 15.5, 16, 3.5);

    // Red silk tassels
    ctx2d.strokeStyle = "#e63946";
    ctx2d.lineWidth = 2;
    ctx2d.beginPath();
    ctx2d.moveTo(0, 19);
    ctx2d.lineTo(0, 34);
    ctx2d.moveTo(-3.5, 19);
    ctx2d.lineTo(-4.5, 31);
    ctx2d.moveTo(3.5, 19);
    ctx2d.lineTo(4.5, 31);
    ctx2d.stroke();

    ctx2d.restore();
  }

  function drawPeachBlossom(ctx2d, b, timeSec) {
    ctx2d.save();
    ctx2d.translate(b.x, b.y);
    ctx2d.rotate(b.rot + Math.sin(timeSec * 1.4 + b.phase) * 0.06);

    if (b.hasLeaf) {
      ctx2d.save();
      ctx2d.rotate(b.leafAngle);
      ctx2d.fillStyle = "#52b788";
      ctx2d.beginPath();
      ctx2d.ellipse(b.size * 0.9, 0, b.size * 0.65, b.size * 0.28, 0.3, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
    }

    if (b.isBud) {
      ctx2d.fillStyle = b.palette[1];
      ctx2d.beginPath();
      ctx2d.ellipse(0, 0, b.size * 0.55, b.size * 0.36, 0.4, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
      return;
    }

    const r = b.size;
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5;
      const px = Math.cos(a) * r * 0.54;
      const py = Math.sin(a) * r * 0.54;
      const pg = ctx2d.createRadialGradient(0, 0, 0.5, px, py, r * 0.65);
      pg.addColorStop(0, b.palette[1]);
      pg.addColorStop(0.7, b.palette[0]);
      pg.addColorStop(1, "#ffe5ec");
      ctx2d.fillStyle = pg;
      ctx2d.beginPath();
      ctx2d.ellipse(px, py, r * 0.48, r * 0.38, a, 0, Math.PI * 2);
      ctx2d.fill();
    }

    // Golden stamens
    ctx2d.fillStyle = "#ffd166";
    ctx2d.beginPath();
    ctx2d.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx2d.fill();

    ctx2d.restore();
  }

  function drawTetFrame(now) {
    if (!tetCtx || activeSeason !== "tet") {
      tetAnimId = null;
      return;
    }

    const timeSec = now * 0.001;
    const modeId = TET_LIGHT_MODES[tetLightIndex].id;

    tetCtx.setTransform(treeDpr, 0, 0, treeDpr, 0, 0);
    tetCtx.clearRect(0, 0, W, H);

    // 1. Old stone courtyard floor
    const floorGrad = tetCtx.createRadialGradient(CX, 495, 25, CX, 515, 225);
    floorGrad.addColorStop(0, "#5e3028");
    floorGrad.addColorStop(0.6, "#3b1b18");
    floorGrad.addColorStop(1, "#210c0d");
    tetCtx.beginPath();
    tetCtx.ellipse(CX, 515, 214, 45, 0, 0, Math.PI * 2);
    tetCtx.fillStyle = floorGrad;
    tetCtx.fill();

    // Subtle courtyard tile lines
    tetCtx.save();
    tetCtx.beginPath();
    tetCtx.ellipse(CX, 515, 212, 43, 0, 0, Math.PI * 2);
    tetCtx.clip();
    tetCtx.strokeStyle = "rgba(255, 209, 102, 0.12)";
    tetCtx.lineWidth = 1;
    for (let row = 472; row <= 550; row += 18) {
      tetCtx.beginPath();
      tetCtx.moveTo(20, row);
      tetCtx.lineTo(440, row);
      tetCtx.stroke();
    }
    for (let col = 60; col <= 400; col += 48) {
      tetCtx.beginPath();
      tetCtx.moveTo(col, 468);
      tetCtx.lineTo(col + (col - CX) * 0.22, 560);
      tetCtx.stroke();
    }
    tetCtx.restore();

    // 2. Wooden Courtyard Pillars & Traditional Roof Eaves
    tetCtx.fillStyle = "#361813";
    tetCtx.fillRect(26, 70, 14, 418);
    tetCtx.fillRect(420, 70, 14, 418);

    // Left roof eave
    tetCtx.fillStyle = "#1f0e10";
    tetCtx.beginPath();
    tetCtx.moveTo(6, 40);
    tetCtx.quadraticCurveTo(85, 62, 152, 74);
    tetCtx.lineTo(148, 84);
    tetCtx.quadraticCurveTo(75, 74, 4, 62);
    tetCtx.closePath();
    tetCtx.fill();
    tetCtx.strokeStyle = "rgba(255, 209, 102, 0.3)";
    tetCtx.lineWidth = 1.4;
    tetCtx.stroke();

    // Right roof eave
    tetCtx.fillStyle = "#1f0e10";
    tetCtx.beginPath();
    tetCtx.moveTo(454, 40);
    tetCtx.quadraticCurveTo(375, 62, 308, 74);
    tetCtx.lineTo(312, 84);
    tetCtx.quadraticCurveTo(385, 74, 456, 62);
    tetCtx.closePath();
    tetCtx.fill();
    tetCtx.stroke();

    // 3. Red Couplets (Đôi câu đối)
    drawCoupletScroll(tetCtx, 50, 188, ["TÂN", "NIÊN", "HẠNH", "PHÚC"]);
    drawCoupletScroll(tetCtx, 410, 188, ["VẠN", "SỰ", "NHƯ", "Ý"]);

    // 4. Hanging Red Lanterns
    const sway = prefersReducedMotion ? 0 : Math.sin(timeSec * 1.4) * 0.05;
    drawHangingLantern(tetCtx, 88, 112, sway, modeId, timeSec);
    drawHangingLantern(tetCtx, 372, 112, -sway, modeId, timeSec);

    // 5. Ancient Gnarled Peach Tree (Cây đào cổ thụ) & Ceramic Pot
    // Pot shadow
    tetCtx.beginPath();
    tetCtx.ellipse(216, 476, 56, 11, 0, 0, Math.PI * 2);
    tetCtx.fillStyle = "rgba(12, 3, 5, 0.42)";
    tetCtx.fill();

    // Gnarled trunk & organic branches
    tetCtx.save();
    tetCtx.lineCap = "round";
    tetCtx.lineJoin = "round";

    const drawBranch = (pts, width, color) => {
      tetCtx.strokeStyle = color;
      tetCtx.lineWidth = width;
      tetCtx.beginPath();
      tetCtx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        tetCtx.lineTo(pts[i][0], pts[i][1]);
      }
      tetCtx.stroke();
    };

    // Main curved trunk
    drawBranch([[215, 422], [206, 368], [220, 314], [212, 256], [234, 198], [250, 140]], 16, "#422419");
    drawBranch([[214, 420], [208, 368], [221, 314], [214, 256], [235, 198], [250, 140]], 8, "#5e3627");

    // Left sweeping branches
    drawBranch([[210, 326], [174, 294], [126, 250]], 9, "#422419");
    drawBranch([[174, 294], [158, 272]], 6, "#543022");
    drawBranch([[214, 256], [176, 224], [156, 196]], 8, "#422419");
    drawBranch([[224, 214], [204, 174], [205, 152]], 6.5, "#422419");

    // Right sweeping branches
    drawBranch([[222, 296], [262, 266], [318, 220]], 9.5, "#422419");
    drawBranch([[262, 266], [284, 246]], 6, "#543022");
    drawBranch([[234, 198], [272, 178], [296, 166]], 7.5, "#422419");
    drawBranch([[220, 244], [222, 216]], 5.5, "#543022");
    tetCtx.restore();

    // Terracotta ceramic pot
    const potGrad = tetCtx.createLinearGradient(170, 415, 260, 476);
    potGrad.addColorStop(0, "#b8432e");
    potGrad.addColorStop(0.55, "#8f2c1f");
    potGrad.addColorStop(1, "#5c1a13");
    tetCtx.fillStyle = potGrad;
    tetCtx.beginPath();
    tetCtx.moveTo(172, 422);
    tetCtx.lineTo(260, 422);
    tetCtx.lineTo(248, 472);
    tetCtx.quadraticCurveTo(216, 480, 184, 472);
    tetCtx.closePath();
    tetCtx.fill();
    tetCtx.strokeStyle = "#ffd166";
    tetCtx.lineWidth = 1.6;
    tetCtx.stroke();

    // Pot rim & gold emblem
    tetCtx.fillStyle = "#c94c34";
    tetCtx.beginPath();
    tetCtx.roundRect(166, 414, 100, 11, 4);
    tetCtx.fill();
    tetCtx.strokeStyle = "#ffd166";
    tetCtx.lineWidth = 1.2;
    tetCtx.stroke();

    tetCtx.strokeStyle = "rgba(255, 209, 102, 0.72)";
    tetCtx.beginPath();
    tetCtx.arc(216, 448, 10, 0, Math.PI * 2);
    tetCtx.stroke();

    // Peach blossoms & hanging lucky envelopes/tags
    for (const h of tetData.hangingItems) {
      tetCtx.strokeStyle = "#ffd166";
      tetCtx.lineWidth = 1;
      tetCtx.beginPath();
      tetCtx.moveTo(h.x, h.y - 12);
      tetCtx.lineTo(h.x, h.y);
      tetCtx.stroke();

      if (h.type === "lixi") {
        tetCtx.fillStyle = "#d62828";
        tetCtx.fillRect(h.x - 4.5, h.y, 9, 13);
        tetCtx.strokeStyle = "#ffd166";
        tetCtx.lineWidth = 0.8;
        tetCtx.strokeRect(h.x - 4.5, h.y, 9, 13);
      } else {
        tetCtx.fillStyle = "#ffd166";
        tetCtx.fillRect(h.x - 3.5, h.y, 7, 12);
      }
    }

    for (const b of tetData.blossoms) {
      drawPeachBlossom(tetCtx, b, timeSec);
    }

    // 6. Low Wooden Tea Table, Bánh Chưng, Mâm Ngũ Quả & Steaming Teapot
    // Table shadow
    tetCtx.fillStyle = "rgba(10, 2, 4, 0.38)";
    tetCtx.beginPath();
    tetCtx.ellipse(342, 466, 48, 8, 0, 0, Math.PI * 2);
    tetCtx.fill();

    // Table legs & top
    tetCtx.fillStyle = "#4d2719";
    tetCtx.fillRect(302, 452, 7, 13);
    tetCtx.fillRect(375, 452, 7, 13);
    tetCtx.fillStyle = "#6e3824";
    tetCtx.beginPath();
    tetCtx.roundRect(294, 444, 96, 10, 3);
    tetCtx.fill();
    tetCtx.strokeStyle = "rgba(255, 209, 102, 0.35)";
    tetCtx.lineWidth = 1;
    tetCtx.stroke();

    // Green Bánh Chưng with bamboo strips
    tetCtx.fillStyle = "#2d6a4f";
    tetCtx.beginPath();
    tetCtx.roundRect(302, 424, 24, 20, 3);
    tetCtx.fill();
    tetCtx.strokeStyle = "#e9d8a6";
    tetCtx.lineWidth = 1.4;
    tetCtx.beginPath();
    tetCtx.moveTo(314, 424);
    tetCtx.lineTo(314, 444);
    tetCtx.moveTo(302, 434);
    tetCtx.lineTo(326, 434);
    tetCtx.stroke();

    // Golden fruit tray (Bưởi + quýt)
    tetCtx.fillStyle = "#ffd166";
    tetCtx.beginPath();
    tetCtx.ellipse(344, 442, 14, 3.5, 0, 0, Math.PI * 2);
    tetCtx.fill();
    tetCtx.fillStyle = "#52b788";
    tetCtx.beginPath();
    tetCtx.arc(341, 435, 6.5, 0, Math.PI * 2);
    tetCtx.fill();
    tetCtx.fillStyle = "#f77f00";
    tetCtx.beginPath();
    tetCtx.arc(350, 437, 4.2, 0, Math.PI * 2);
    tetCtx.fill();

    // Warm ceramic teapot + teacups + rising steam
    tetCtx.fillStyle = "#c94c34";
    tetCtx.beginPath();
    tetCtx.ellipse(372, 436, 9.5, 7.5, 0, 0, Math.PI * 2);
    tetCtx.fill();
    tetCtx.strokeStyle = "#c94c34";
    tetCtx.lineWidth = 2.4;
    tetCtx.beginPath();
    tetCtx.moveTo(364, 435);
    tetCtx.quadraticCurveTo(358, 431, 359, 427);
    tetCtx.stroke();
    tetCtx.fillStyle = "#ffd166";
    tetCtx.beginPath();
    tetCtx.arc(372, 428, 2.5, 0, Math.PI * 2);
    tetCtx.fill();

    // Gentle rising steam wisps
    for (let s = 0; s < 3; s++) {
      const progress = ((timeSec * 0.45 + s * 0.33) % 1);
      const sy = 423 - progress * 24;
      const sx = 371 + Math.sin(timeSec * 2 + s * 2) * 3.5;
      const sAlpha = Math.sin(progress * Math.PI) * 0.45;
      tetCtx.strokeStyle = `rgba(255, 244, 224, ${sAlpha.toFixed(2)})`;
      tetCtx.lineWidth = 1.4;
      tetCtx.beginPath();
      tetCtx.arc(sx, sy, 2.2 + progress * 2, 0, Math.PI);
      tetCtx.stroke();
    }

    if (activeSeason === "tet" && !prefersReducedMotion) {
      tetAnimId = requestAnimationFrame(drawTetFrame);
    }
  }

  let tetAnimId = null;

  function ensureTetLoop() {
    if (activeSeason === "tet" && !tetAnimId) {
      tetAnimId = requestAnimationFrame(drawTetFrame);
    }
  }

  function applyTetLightMode(index) {
    tetLightIndex = index % TET_LIGHT_MODES.length;
    const mode = TET_LIGHT_MODES[tetLightIndex];
    tetLightText.textContent = mode.label;
    const aura = document.getElementById("tet-aura");
    if (aura) {
      aura.style.opacity = mode.id === "off" ? "0.18" : mode.id === "bright" ? "1" : "0.85";
    }
    if (prefersReducedMotion && activeSeason === "tet") {
      drawTetFrame(performance.now());
    }
  }

  btnTetLights.addEventListener("click", () => applyTetLightMode(tetLightIndex + 1));
  tetLanternHit.addEventListener("click", () => applyTetLightMode(tetLightIndex + 1));
  tetLanternHit.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      applyTetLightMode(tetLightIndex + 1);
    }
  });

  /* ----------------------------------------
     4D. Tet Sky Lanterns & Spring Swallows
  ---------------------------------------- */
  const SKY_LANTERNS = Array.from({ length: 7 }, (_, i) => ({
    xFrac: 0.08 + ((i * 0.14 + 0.04) % 0.84),
    yFrac: (i * 0.17) % 1,
    speedY: 16 + (i % 3) * 6,
    swayPhase: i * 1.3,
    scale: 0.65 + (i % 3) * 0.22,
    isFront: i % 3 === 0,
  }));

  function drawSkyLanternItem(ctx2d, x, y, scale, timeSec, phase, isFront) {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.scale(scale, scale);
    ctx2d.globalAlpha = isFront ? 0.92 : 0.7;

    const flicker = 0.85 + 0.15 * Math.sin(timeSec * 6 + phase);
    const halo = ctx2d.createRadialGradient(0, 4, 2, 0, 2, 26 * flicker);
    halo.addColorStop(0, "rgba(255, 224, 130, 0.72)");
    halo.addColorStop(0.5, "rgba(255, 126, 66, 0.28)");
    halo.addColorStop(1, "rgba(255, 110, 50, 0)");
    ctx2d.fillStyle = halo;
    ctx2d.beginPath();
    ctx2d.arc(0, 2, 26, 0, Math.PI * 2);
    ctx2d.fill();

    // Paper lantern body
    const lg = ctx2d.createLinearGradient(0, -14, 0, 11);
    lg.addColorStop(0, "#e65c2e");
    lg.addColorStop(0.55, "#ff9e44");
    lg.addColorStop(1, "#fff2b2");
    ctx2d.fillStyle = lg;
    ctx2d.beginPath();
    ctx2d.moveTo(-10, -10);
    ctx2d.quadraticCurveTo(0, -16, 10, -10);
    ctx2d.lineTo(7, 10);
    ctx2d.lineTo(-7, 10);
    ctx2d.closePath();
    ctx2d.fill();

    // Inner flame dot
    ctx2d.fillStyle = "#fffbe0";
    ctx2d.beginPath();
    ctx2d.arc(0, 8, 2.2 * flicker, 0, Math.PI * 2);
    ctx2d.fill();

    ctx2d.restore();
  }

  function drawSwallow(ctx2d, x, y, scaleX, scaleY, pitch, wingPhase, isFront) {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.rotate(pitch);
    ctx2d.scale(scaleX, scaleY);
    ctx2d.globalAlpha = isFront ? 0.95 : 0.78;

    const flap = Math.sin(wingPhase) * 9;

    // Forked tail
    ctx2d.fillStyle = "#162033";
    ctx2d.beginPath();
    ctx2d.moveTo(-6, 0);
    ctx2d.lineTo(-16, -4);
    ctx2d.lineTo(-12, 0);
    ctx2d.lineTo(-16, 4);
    ctx2d.closePath();
    ctx2d.fill();

    // Upper & lower sweeping wings
    ctx2d.strokeStyle = "#1f2d47";
    ctx2d.lineWidth = 3;
    ctx2d.lineCap = "round";
    ctx2d.beginPath();
    ctx2d.moveTo(0, -1);
    ctx2d.quadraticCurveTo(-5, -10 + flap, -13, -12 + flap * 1.2);
    ctx2d.moveTo(1, 0);
    ctx2d.quadraticCurveTo(-3, 7 - flap * 0.5, -10, 9 - flap * 0.6);
    ctx2d.stroke();

    // Streamlined body & warm cream chest
    ctx2d.fillStyle = "#162033";
    ctx2d.beginPath();
    ctx2d.ellipse(1, 0, 8, 3.3, 0, 0, Math.PI * 2);
    ctx2d.fill();

    ctx2d.fillStyle = "#fff1e6";
    ctx2d.beginPath();
    ctx2d.ellipse(3, 1.3, 4.5, 1.8, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // Red-orange throat accent
    ctx2d.fillStyle = "#e63946";
    ctx2d.beginPath();
    ctx2d.arc(7.2, 0.4, 1.4, 0, Math.PI * 2);
    ctx2d.fill();

    // Beak
    ctx2d.fillStyle = "#ffd166";
    ctx2d.beginPath();
    ctx2d.moveTo(8.5, -0.8);
    ctx2d.lineTo(12, 0.2);
    ctx2d.lineTo(8.5, 1.2);
    ctx2d.closePath();
    ctx2d.fill();

    ctx2d.restore();
  }

  let tetSkyClock = 0;

  function renderTetSkyFrame(dt, timeSec, vw, vh) {
    if (!prefersReducedMotion) {
      tetSkyClock += dt;
    }

    // 1. Floating Sky Lanterns (Hoa đăng)
    for (const l of SKY_LANTERNS) {
      const yProgress = (l.yFrac + (tetSkyClock * l.speedY) / Math.max(400, vh)) % 1.15;
      const y = vh * 1.05 - yProgress * vh;
      const x = vw * l.xFrac + Math.sin(timeSec * 0.7 + l.swayPhase) * 18;
      const targetCtx = l.isFront ? santaFrontCtx : santaBackCtx;
      drawSkyLanternItem(targetCtx, x, y, l.scale, timeSec, l.swayPhase, l.isFront);
    }

    // 2. Two graceful Spring Swallows gliding in wide figure-8s
    const swallowScale = Math.min(1.4, Math.max(0.9, Math.min(vw, vh) / 480));
    for (let s = 0; s < 2; s++) {
      const u = tetSkyClock * 0.55 + s * 2.4;
      const rx = vw < 520 ? vw * 0.36 : vw * 0.4;
      const pt = {
        x: vw * 0.5 + Math.sin(u) * rx,
        y: vh * (0.24 + s * 0.1) + Math.sin(u * 2) * (vh * 0.08),
        z: Math.cos(u),
      };
      const prevX = vw * 0.5 + Math.sin(u - 0.03) * rx;
      const prevY = vh * (0.24 + s * 0.1) + Math.sin((u - 0.03) * 2) * (vh * 0.08);
      const dx = pt.x - prevX;
      const dy = pt.y - prevY;
      const facing = dx >= 0 ? 1 : -1;
      const pitch = Math.max(-0.28, Math.min(0.28, Math.atan2(dy, Math.abs(dx) + 2)));
      const isFront = pt.z >= 0;
      const targetCtx = isFront ? santaFrontCtx : santaBackCtx;

      drawSwallow(
        targetCtx,
        pt.x,
        pt.y,
        facing * swallowScale * (0.9 + pt.z * 0.15),
        swallowScale * (0.9 + pt.z * 0.15),
        facing * pitch,
        timeSec * 9.5 + s * 1.9,
        isFront
      );
    }
  }

  /* ----------------------------------------
     5. Interactive Gifts, Calligraphy & Wishes
  ---------------------------------------- */
  const WISHES = [
    // Ấm áp & Bình an (VI)
    { title: "Ấm áp & Yêu thương", text: "Chúc bạn một mùa Giáng sinh thật bình yên bên những người thân yêu, trái tim luôn ấm áp giữa tiết trời se lạnh." },
    { title: "Đêm An Lành", text: "Mong ánh đèn lung linh đêm Noel sẽ thắp sáng mọi góc nhỏ trong ngôi nhà bạn bằng tiếng cười và sự sum vầy." },
    { title: "Bình Yên Ghé Thăm", text: "Chúc cho mọi lo toan của năm cũ nhẹ nhàng lùi lại phía sau, nhường chỗ cho một đêm Giáng sinh thật thư thái." },
    { title: "Ngọn Nến Ấm", text: "Giữa mùa đông lạnh giá, mong bạn luôn có một bàn tay để nắm, một tách trà nóng để thưởng thức và một nơi để trở về." },
    { title: "Niềm Vui Nhỏ Bé", text: "Hạnh phúc đôi khi chỉ là nghe một bản nhạc Noel quen thuộc, ngắm ánh đèn vàng và thấy lòng mình thật nhẹ." },
    { title: "Mùa Đông Ngọt Ngào", text: "Chúc bạn một Giáng sinh ngọt ngào như ly ca cao nóng và dịu êm như những bông tuyết đầu mùa." },
    { title: "Gia Đình Sum Vầy", text: "Món quà quý giá nhất dưới cây thông Noel chính là sự hiện diện khỏe mạnh và tiếng cười của gia đình bên nhau." },
    { title: "Thương Gửi Yêu Thương", text: "Chúc những người bạn trân quý luôn bình an, còn bạn thì luôn được bao bọc bởi thật nhiều ân cần và tử tế." },
    { title: "Giáng Sinh Rạng Rỡ", text: "Mong nụ cười của bạn trong mùa lễ hội này sẽ rạng rỡ hơn cả ánh sao trên đỉnh cây thông Noel." },
    { title: "Trái Tim Đong Đầy", text: "Chúc bạn một mùa Giáng sinh đủ đầy yêu thương, đủ ấm áp để sưởi ấm cả những ngày đầu năm mới sắp tới." },

    // May mắn, Thành công & Năm mới (VI)
    { title: "Tỏa Sáng Rực Rỡ", text: "Mong mọi dự định của bạn trong năm mới đều tỏa sáng rực rỡ như ngôi sao trên đỉnh cây thông Noel đêm nay." },
    { title: "Khởi Đầu Thuận Lợi", text: "Chúc bạn khép lại năm cũ với thật nhiều tự hào và mở ra chặng đường mới ngập tràn cơ hội tốt đẹp." },
    { title: "Vững Bước Tương Lai", text: "Giáng sinh về mang theo hy vọng mới — chúc bạn luôn đủ bản lĩnh, sự kiên nhẫn và may mắn để chạm tới ước mơ." },
    { title: "Gặt Hái Thành Công", text: "Chúc mọi nỗ lực thầm lặng của bạn trong suốt năm qua đều được đền đáp xứng đáng bằng những trái ngọt rực rỡ." },
    { title: "Hanh Thông Mọi Nẻo", text: "Chúc công việc thuận buồm xuôi gió, mọi kế hoạch đều đúng hẹn và luôn có quý nhân đồng hành bên cạnh." },
    { title: "Ánh Sáng Hy Vọng", text: "Dù năm qua có những lúc chông chênh, mong mùa Giáng sinh này tiếp thêm cho bạn thật nhiều niềm tin và động lực." },
    { title: "Sức Khỏe Dồi Dào", text: "Chúc bạn luôn khỏe mạnh, tinh thần phơi phới và tràn đầy năng lượng tích cực mỗi sớm mai thức dậy." },
    { title: "Vạn Sự An Khang", text: "Gửi đến bạn lời chúc an khang, thịnh vượng và thật nhiều khoảnh khắc đáng nhớ bên bạn bè, đồng nghiệp." },
    { title: "Phép Màu Đêm Đông", text: "Chúc những điều bạn thầm mong ước suốt bấy lâu sẽ sớm trở thành hiện thực theo cách bất ngờ nhất." },
    { title: "Năng Lượng Tích Cực", text: "Mong mỗi ngày của bạn đều có ít nhất một lý do để mỉm cười và một điều nhỏ bé khiến bạn thấy tự hào." },

    // Bạn bè & Dễ thương / Hài hước nhẹ (VI)
    { title: "Ông Già Noel Gửi Nhắn", text: "Năm nay bạn đã cố gắng rất nhiều rồi! Ông già Noel chấm 10/10 cho sự chăm chỉ của bạn — hãy tự thưởng cho mình một món ngon nhé." },
    { title: "Bí Mật Trong Tất", text: "Nếu chiếc tất Giáng sinh sáng nay chưa có quà, thì lời chúc này chính là món quà nhỏ gửi riêng cho nụ cười của bạn." },
    { title: "Tình Bạn Bền Lâu", text: "Cảm ơn vì đã luôn đồng hành cùng nhau qua biết bao mùa lễ hội. Chúc tình bạn của chúng ta mãi ấm áp như ngày đầu." },
    { title: "Không Lo Tăng Cân", text: "Chúc bạn mùa Giáng sinh ăn thật ngon miệng, uống trà sữa không lo tăng cân và nhận được thật nhiều quà xinh." },
    { title: "Cây Thông Kể Chuyện", text: "Mỗi bóng đèn trên cây thông này là một điều chúc tốt lành gửi tới bạn: vui vẻ, may mắn, bình an và luôn yêu đời." },
    { title: "Giáng Sinh Thảnh Thơi", text: "Chúc bạn có một kỳ nghỉ Noel thật thảnh thơi: ngủ một giấc thật sâu, xem một bộ phim hay và tạm quên mọi deadline!" },
    { title: "Điều Kỳ Diệu Nhỏ", text: "Chúc bạn tình cờ gặp lại một người bạn cũ, nghe được một tin vui bất ngờ và có một buổi tối thật đáng nhớ." },
    { title: "Hộp Quà Vui Vẻ", text: "Bật mí: người mở hộp quà này chắc chắn sẽ gặp một chuyện vui nhỏ trong vòng 24 giờ tới!" },
    { title: "Cà Phê & Tuyết Rơi", text: "Chúc bạn một buổi tối Giáng sinh chill hết nấc, nhạc hay bên tai, đồ uống ấm trên tay và tâm hồn thật bình thản." },
    { title: "Gửi Người Tuyệt Vời", text: "Thế giới trở nên dịu dàng hơn vì có sự hiện diện của bạn. Chúc bạn một mùa Noel thật trọn vẹn và hạnh phúc." },

    // Tình yêu & Lãng mạn (VI)
    { title: "Ánh Mắt Ấm Áp", text: "Chúc cho người bạn thương luôn ở ngay cạnh bên, cùng bạn ngắm đèn Giáng sinh và đếm ngược sang năm mới." },
    { title: "Trái Tim Chung Nhịp", text: "Mùa đông không hề lạnh khi hai trái tim cùng hướng về nhau. Chúc tình yêu của bạn luôn ngọt ngào và bền chặt." },
    { title: "Gặp Đúng Người", text: "Nếu bạn vẫn đang chờ một nửa của mình, chúc mùa Giáng sinh này sẽ mang đến một cuộc gặp gỡ thật dịu dàng." },
    { title: "Khoảnh Khắc Đôi Mình", text: "Chúc hai bạn có thật nhiều kỷ niệm đẹp dưới ánh đèn lung linh và cùng viết tiếp những trang mới thật hạnh phúc." },
    { title: "Tử Tế Với Chính Mình", text: "Trước khi yêu thương cả thế giới, hãy ôm lấy bản thân một cái thật chặt vì bạn đã đi qua một năm thật đáng khen rồi." },

    // Sâu lắng & Thơ mộng (VI)
    { title: "Giai Điệu Mùa Đông", text: "Khi tiếng chuông Jingle Bells vang lên, mong mọi muộn phiền đều tan biến như hoa tuyết chạm khẽ vào lòng bàn tay." },
    { title: "Ký Ức Lung Linh", text: "Mong mùa Giáng sinh năm nay sẽ trở thành một trong những trang ký ức đẹp nhất mà sau này nhìn lại bạn vẫn mỉm cười." },
    { title: "Bầu Trời Đầy Sao", text: "Dưới bầu trời đêm mùa đông, chúc mọi điều tử tế bạn từng trao đi sẽ quay trở lại với bạn gấp bội phần." },
    { title: "Ngôi Sao Dẫn Lối", text: "Mong bạn luôn giữ được sự tò mò hồn nhiên, trái tim lương thiện và ánh sáng riêng không thể hòa lẫn." },
    { title: "Lời Chúc Từ Trái Tim", text: "Không cần quà cáp cầu kỳ, chỉ mong bạn luôn bình an, ngủ ngon mỗi đêm và thức dậy với thật nhiều hy vọng." },

    // English Christmas Wishes & Classic Quotes (EN)
    { title: "Merry & Bright", text: "May your days be merry and bright, and may all your Christmases be filled with warmth and laughter." },
    { title: "Peace & Joy", text: "Wishing you a season of peace, a heart full of joy, and a home filled with love this Christmas." },
    { title: "A Feeling, Not Just a Season", text: "\"Christmas isn't a season. It's a feeling.\" — Edna Ferber. Wishing you that warm feeling all year long." },
    { title: "Warmest Wishes", text: "May the magic of Christmas fill every corner of your heart and home with happiness now and always." },
    { title: "Under the Christmas Tree", text: "The best gift around any Christmas tree is the presence of happy hearts wrapped in kindness for one another." },
    { title: "Starlight & Wonder", text: "May the wonder of the season stay with you, lighting your path with hope, courage, and quiet joy." },
    { title: "Cozy Winter Nights", text: "Sending you warm wishes for cozy nights, hot cocoa, twinkling lights, and unforgettable holiday memories." },
    { title: "Sparkle & Cheer", text: "Here's to a holiday season sparkling with laughter, gratitude, and everything that makes you smile." },
    { title: "New Year Ahead", text: "Merry Christmas! May the coming year bring you exciting adventures, good health, and dreams coming true." },
    { title: "Light in the Winter", text: "\"At Christmas, all roads lead home.\" — Marjorie Holmes. Wishing you warmth wherever your journey takes you." },
  ];

  const GIFT_BADGES = {
    red: "🎁 Hộp quà Đỏ",
    gold: "🌟 Hộp quà Vàng",
    blue: "❄️ Hộp quà Xanh",
  };

  const CALLIGRAPHY_LIST = [
    { word: "An", sub: "Bình an trọn vẹn" },
    { word: "Phúc", sub: "Hạnh phúc đong đầy" },
    { word: "Lộc", sub: "Tài lộc hanh thông" },
    { word: "Thọ", sub: "Sức khỏe dồi dào" },
    { word: "Tâm", sub: "Tâm sáng an nhiên" },
    { word: "Thành", sub: "Vạn sự thành công" },
    { word: "Bình", sub: "Gia đạo bình yên" },
    { word: "Thuận", sub: "Thuận buồm xuôi gió" },
    { word: "Vượng", sub: "Hưng thịnh cát tường" },
    { word: "Hòa", sub: "Gia đình hòa thuận" },
    { word: "Nhẫn", sub: "Bền bỉ vững vàng" },
    { word: "Trí", sub: "Sáng suốt hanh thông" },
  ];

  const TET_WISHES = [
    // Ấm áp gia đình & Bình an (VI)
    { title: "Tân Niên Bình An", text: "Chúc bạn và gia đình một năm mới an khang thịnh vượng, sức khỏe dồi dào và luôn rộn rã tiếng cười sum vầy." },
    { title: "Xuân Về Ấm Áp", text: "Mong mùi hương bánh chưng và sắc đào thắm đầu xuân sẽ mang thật nhiều bình yên, ấm áp ghé thăm ngôi nhà bạn." },
    { title: "Gia Đạo Sum Vầy", text: "Món quà quý giá nhất ngày Tết chính là bữa cơm đoàn viên đủ đầy người thương yêu bên nhau." },
    { title: "An Nhiên Tự Tại", text: "Chúc năm mới tâm bạn luôn nhẹ nhàng như gió xuân, mọi âu lo năm cũ đều khép lại sau cánh cửa giao thừa." },
    { title: "Nắng Xuân Rạng Rỡ", text: "Mong mỗi sớm mai năm mới của bạn đều mở ra bằng nụ cười tươi tắn và một trái tim đầy ắp hy vọng." },
    { title: "Chữ An Đầu Năm", text: "Đầu xuân chẳng mong gì hơn ngoài hai chữ Bình An cho bạn và tất cả những người bạn yêu thương." },
    { title: "Hương Trà Ngày Tết", text: "Chúc bạn có những ngày đầu năm thật thảnh thơi bên ấm trà nóng, câu chuyện rôm rả và niềm vui giản dị." },
    { title: "Phúc Lộc Đong Đầy", text: "Chúc nhà bạn năm mới phúc đầy thềm, lộc đầy nhà, mọi điều lành tự tìm đến gõ cửa." },
    { title: "Trọn Vẹn Yêu Thương", text: "Cảm ơn một năm đã qua, chúc năm mới của bạn luôn được bao bọc bởi sự tử tế và chân thành." },
    { title: "Mùa Xuân Dịu Dàng", text: "Chúc cho từng ngày trong năm mới đều trôi qua dịu dàng, ngọt ngào và đáng nhớ." },

    // Công danh, Học tập & Tài lộc (VI)
    { title: "Mã Đáo Thành Công", text: "Chúc mọi kế hoạch, dự án của bạn trong năm mới đều bứt phá ngoạn mục và gặt hái thành quả rực rỡ." },
    { title: "Tài Lộc Hanh Thông", text: "Chúc năm mới tiền vào như nước, công việc thuận lợi, cơ hội tốt tự tìm đến đúng lúc." },
    { title: "Vạn Sự Như Ý", text: "Gửi bạn lời chúc năm mới vạn sự như ý, tỷ sự như mơ, làm đâu thắng đó, đi đâu cũng gặp quý nhân." },
    { title: "Vững Bước Đường Xa", text: "Chúc bạn năm mới luôn đủ bản lĩnh vượt qua thử thách, đủ kiên nhẫn nuôi dưỡng ước mơ và đủ may mắn để tỏa sáng." },
    { title: "Thăng Hoa Sự Nghiệp", text: "Chúc sự nghiệp của bạn năm nay lên hương như cánh diều gặp gió, công sức bỏ ra đều được đền đáp xứng đáng." },
    { title: "Khai Bút Đầu Xuân", text: "Chúc người chăm chỉ học tập và làm việc có một năm mới trí tuệ minh mẫn, thi đâu đỗ đó, ký đâu thắng đó." },
    { title: "Khởi Đầu Rực Rỡ", text: "Trang giấy đầu tiên của năm mới đã mở ra — chúc bạn viết nên một hành trình thật tự hào và rực rỡ." },
    { title: "Lộc Xuân Nảy Nở", text: "Như chồi non mùa xuân vươn mình đón nắng, chúc mọi ý tưởng của bạn sớm đâm hoa kết trái ngọt." },
    { title: "Tấn Tài Tấn Lộc", text: "Chúc bạn năm mới túi tiền rủng rỉnh, tài khoản tăng đều và luôn dư dả để chiều chuộng bản thân." },
    { title: "Hanh Thông Mọi Nẻo", text: "Chúc mọi chuyến đi trong năm mới đều bình an, mọi cuộc hẹn đều vui vẻ và mọi dự định đều suôn sẻ." },

    // Bạn bè & Vui vẻ ngày Tết (VI)
    { title: "Lì Xì Niềm Vui", text: "Bao lì xì này không có tiền mặt nhưng gói ghém 100% may mắn để bạn gặp chuyện vui ngay trong tuần đầu năm mới!" },
    { title: "Ăn Tết Không Lo", text: "Chúc bạn ăn bánh chưng, thịt kho, mứt Tết thả ga mà dáng vẫn chuẩn, da vẫn đẹp và tinh thần luôn phơi phới." },
    { title: "Hẹn Nhau Khai Xuân", text: "Chúc tình bạn của chúng ta năm mới càng thêm gắn bó, có thêm thật nhiều kèo cà phê và chuyến đi đáng nhớ." },
    { title: "Đón Tết Thảnh Thơi", text: "Tạm gác mọi deadline năm cũ lại nhé! Chúc bạn có những ngày nghỉ Tết ngủ nướng đã đời và cười thật tươi." },
    { title: "Quẻ Đầu Năm Cát Tường", text: "Chúc mừng bạn rút trúng quẻ Đại Cát: năm nay tình duyên khởi sắc, công việc nhẹ nhàng, bạn bè thương mến!" },
    { title: "Sức Khỏe Vô Biên", text: "Có sức khỏe là có tất cả — chúc bạn năm mới ăn ngon, ngủ sâu, không ốm vặt và luôn tràn đầy năng lượng." },
    { title: "Điều Bất Ngờ Ngọt Ngào", text: "Chúc bạn trong những ngày đầu xuân sẽ bất ngờ nhận được một tin vui khiến bạn mỉm cười cả tuần." },
    { title: "Tết Rộn Ràng Tiếng Cười", text: "Mong tiếng cười của bạn ngày đầu năm sẽ vang xa và kéo dài suốt cả 365 ngày tiếp theo." },
    { title: "May Mắn Bất Tận", text: "Chúc bạn đi đâu cũng gặp người dễ thương, làm gì cũng thuận tay và lúc nào cũng thấy đời đáng yêu." },
    { title: "Chữ Tâm An Lạc", text: "Chúc bạn luôn giữ được sự điềm tĩnh giữa bộn bề, chọn đúng điều mình thích và sống thật hết mình." },

    // Tình duyên & Sâu lắng (VI)
    { title: "Tình Duyên Nở Hoa", text: "Như hoa đào khoe sắc đầu xuân, chúc chuyện tình cảm của bạn năm mới luôn ngọt ngào, thấu hiểu và bền chặt." },
    { title: "Gặp Đúng Người Thương", text: "Nếu bạn vẫn đang đi tìm một nửa dịu dàng, chúc mùa xuân này sẽ se duyên cho một cuộc gặp gỡ thật đẹp." },
    { title: "Cùng Nhau Đón Giao Thừa", text: "Chúc người bạn thương luôn ở bên cạnh, cùng bạn ngắm pháo hoa giao thừa và đi qua thật nhiều mùa xuân nữa." },
    { title: "Gói Trọn Kỷ Niệm", text: "Mong Tết năm nay sẽ lưu lại cho bạn thật nhiều bức ảnh đẹp, cái ôm ấm áp và những câu chuyện khó quên." },
    { title: "Biết Ơn & Tự Hào", text: "Hãy vỗ vai mình thật nhẹ vì bạn đã vượt qua một năm nhiều cố gắng. Năm mới sẽ đối xử thật dịu dàng với bạn!" },
    { title: "Bến Đỗ Bình Yên", text: "Dù đi xa đến đâu, mong bạn luôn có gia đình làm điểm tựa vững chắc mỗi dịp Tết đến xuân về." },
    { title: "Ánh Đèn Lồng Ấm", text: "Mong ánh sáng ấm áp từ chiếc đèn lồng đêm xuân sẽ xua tan mọi mệt mỏi và thắp lên niềm vui mới." },
    { title: "Hoa Nở Đúng Mùa", text: "Đừng vội vàng, mọi điều tốt đẹp nhất của bạn rồi sẽ nở rộ đúng lúc như hoa đào gặp nắng ấm mùa xuân." },
    { title: "Nếp Nhà Cổ Truyền", text: "Chúc gia đình bạn mãi giữ được nét ấm cúng, lễ nghĩa và tình thân bền chặt qua từng mùa Tết." },
    { title: "Khởi Sắc Toàn Diện", text: "Chúc năm mới bình an trong tâm, khỏe mạnh trong thân, hanh thông trong việc và đủ đầy trong tình." },

    // English Lunar New Year Wishes (EN)
    { title: "Happy Lunar New Year", text: "Wishing you a Lunar New Year filled with peace, prosperity, good health, and endless moments of joy." },
    { title: "Spring Blossoms", text: "May the blooming peach blossoms bring fresh hope, bright luck, and sweet beginnings to your new year." },
    { title: "Abundance & Fortune", text: "May good fortune follow you wherever you go, and may every day of this new year shine with success." },
    { title: "Warmth of Home", text: "Wishing you and your loved ones a heartwarming Tết reunion filled with laughter, stories, and delicious food." },
    { title: "Harmony & Peace", text: "May your new year be blessed with inner peace, harmony at home, and strength to chase every dream." },
    { title: "Lucky Red Envelope", text: "Sending you a virtual red envelope packed with luck, health, happiness, and positive energy for the whole year!" },
    { title: "Bright Horizons", text: "As the fireworks light up the New Year's Eve sky, may your path ahead sparkle with exciting opportunities." },
    { title: "Flourishing Spring", text: "May your dreams take root and blossom beautifully throughout every season of this brand-new year." },
    { title: "Joyful Celebrations", text: "Cheers to new adventures, cherished friendships, and a year overflowing with reasons to celebrate." },
    { title: "Wishing You the Best", text: "Chúc Mừng Năm Mới! May happiness, wealth, and longevity knock on your door and stay all year long." },
  ];

  const TET_BADGES = {
    red: "🧧 Bao lì xì Phúc",
    gold: "🧧 Bao lì xì Lộc",
    scroll: "🖌️ Xin chữ Ông Đồ",
  };

  const wishOverlay = document.getElementById("wish-overlay");
  const wishBadge = document.getElementById("wish-badge");
  const calligraphyBox = document.getElementById("calligraphy-box");
  const calligraphyWord = document.getElementById("calligraphy-word");
  const calligraphySub = document.getElementById("calligraphy-sub");
  const wishTitle = document.getElementById("wish-title");
  const wishText = document.getElementById("wish-text");
  const wishClose = document.getElementById("wish-close");
  const wishNext = document.getElementById("wish-next");
  const giftBoxes = document.querySelectorAll(".gift-box");

  let wishBag = [];
  let lastWishIndex = -1;
  let tetWishBag = [];
  let lastTetWishIndex = -1;
  let activeGiftBadge = "🎁 Món quà Giáng sinh";
  let activeTetBadge = "🧧 Lộc xuân đầu năm";

  function refillBag(bagRef, total, lastIdx) {
    const arr = Array.from({ length: total }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.length > 1 && arr[arr.length - 1] === lastIdx) {
      [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
    }
    bagRef.push(...arr);
  }

  function openRandomWish(badgeText) {
    if (activeSeason === "tet") {
      if (badgeText) activeTetBadge = badgeText;
      if (tetWishBag.length === 0) {
        refillBag(tetWishBag, TET_WISHES.length, lastTetWishIndex);
      }
      const idx = tetWishBag.pop();
      lastTetWishIndex = idx;
      const wish = TET_WISHES[idx];
      const openedCount = TET_WISHES.length - tetWishBag.length;
      const cal = CALLIGRAPHY_LIST[Math.floor(Math.random() * CALLIGRAPHY_LIST.length)];

      calligraphyBox.hidden = false;
      calligraphyWord.textContent = cal.word;
      calligraphySub.textContent = cal.sub;
      wishBadge.textContent = `${activeTetBadge} • ${openedCount}/${TET_WISHES.length}`;
      wishTitle.textContent = wish.title;
      wishText.textContent = wish.text;
      wishNext.textContent = "Xin chữ & mở lời chúc khác";
      wishOverlay.hidden = false;
      wishClose.focus();
      return;
    }

    if (badgeText) {
      activeGiftBadge = badgeText;
    }
    if (wishBag.length === 0) {
      refillBag(wishBag, WISHES.length, lastWishIndex);
    }
    const index = wishBag.pop();
    lastWishIndex = index;
    const wish = WISHES[index];
    const openedCount = WISHES.length - wishBag.length;

    calligraphyBox.hidden = true;
    wishBadge.textContent = `${activeGiftBadge} • ${openedCount}/${WISHES.length}`;
    wishTitle.textContent = wish.title;
    wishText.textContent = wish.text;
    wishNext.textContent = "Mở thêm một lời chúc khác";
    wishOverlay.hidden = false;
    wishClose.focus();
  }

  function closeWish() {
    wishOverlay.hidden = true;
  }

  giftBoxes.forEach((box) => {
    const giftType = box.dataset.gift;
    const lixiType = box.dataset.lixi;
    const badge = lixiType
      ? TET_BADGES[lixiType] || "🧧 Lộc xuân đầu năm"
      : GIFT_BADGES[giftType] || "🎁 Món quà Giáng sinh";

    box.addEventListener("click", () => openRandomWish(badge));
    box.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openRandomWish(badge);
      }
    });
  });

  btnTetCalligraphy.addEventListener("click", () => {
    openRandomWish("🖌️ Xin chữ Ông Đồ");
  });

  wishNext.addEventListener("click", () => {
    openRandomWish();
  });

  wishClose.addEventListener("click", closeWish);

  wishOverlay.addEventListener("click", (e) => {
    if (e.target === wishOverlay) {
      closeWish();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !wishOverlay.hidden) {
      closeWish();
    }
  });

  /* ----------------------------------------
     6. Web Audio Music Box (Christmas & Tet)
  ---------------------------------------- */
  const btnMusic = document.getElementById("btn-music");
  const musicStateText = document.getElementById("music-state-text");

  // Jingle Bells chorus: [frequencyHz, beats]
  const JINGLE_BELLS = [
    [659.25, 1], [659.25, 1], [659.25, 2],
    [659.25, 1], [659.25, 1], [659.25, 2],
    [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5], [659.25, 4],
    [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
    [698.46, 1], [659.25, 1], [659.25, 1], [659.25, 0.5], [659.25, 0.5],
    [659.25, 1], [587.33, 1], [587.33, 1], [659.25, 1], [587.33, 2], [783.99, 2],
    [659.25, 1], [659.25, 1], [659.25, 2],
    [659.25, 1], [659.25, 1], [659.25, 2],
    [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5], [659.25, 4],
    [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
    [698.46, 1], [659.25, 1], [659.25, 1], [659.25, 0.5], [659.25, 0.5],
    [783.99, 1], [783.99, 1], [698.46, 1], [587.33, 1], [523.25, 4],
  ];

  // Cheerful Vietnamese Spring Melody ("Ngày Tết Quê Em" chorus)
  const TET_MELODY = [
    [523.25, 0.8], [523.25, 0.8], [523.25, 0.8], [523.25, 0.8], [440.0, 1], [392.0, 1.5],
    [523.25, 0.8], [523.25, 0.8], [523.25, 0.8], [523.25, 0.8], [587.33, 1], [659.25, 1.5],
    [659.25, 1], [783.99, 1], [659.25, 1], [587.33, 1], [523.25, 1], [440.0, 1.5],
    [392.0, 1], [440.0, 1], [523.25, 1], [587.33, 1], [523.25, 3],
    [523.25, 0.8], [523.25, 0.8], [523.25, 0.8], [523.25, 0.8], [440.0, 1], [392.0, 1.5],
    [392.0, 1], [440.0, 1], [523.25, 1], [659.25, 1], [587.33, 1.5], [523.25, 3],
  ];

  let audioCtx = null;
  let musicPlaying = false;
  let stepIndex = 0;
  let musicTimer = null;
  const BEAT_MS = 270;

  function activeMelody() {
    return activeSeason === "tet" ? TET_MELODY : JINGLE_BELLS;
  }

  function playMusicBoxNote(freq, durationSec) {
    if (!audioCtx || !musicPlaying) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const overtoneGain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(durationSec * 1.15, 1.2));

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.02, now + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 1.3);
    overtone.stop(now + 0.4);
  }

  function scheduleNextNote() {
    if (!musicPlaying) return;
    const melody = activeMelody();
    const [freq, beats] = melody[stepIndex % melody.length];
    const durationMs = beats * BEAT_MS;
    playMusicBoxNote(freq, durationMs / 1000);
    stepIndex = (stepIndex + 1) % melody.length;
    musicTimer = setTimeout(scheduleNextNote, durationMs);
  }

  function syncMusicUI() {
    const label = musicPlaying ? "Đang phát" : "Tắt";
    btnMusic.setAttribute("aria-pressed", String(musicPlaying));
    musicStateText.textContent = label;
    btnTetMusic.setAttribute("aria-pressed", String(musicPlaying));
    tetMusicText.textContent = label;
  }

  function startMusic() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    musicPlaying = true;
    stepIndex = 0;
    syncMusicUI();
    scheduleNextNote();
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
    syncMusicUI();
  }

  function toggleMusic() {
    if (musicPlaying) stopMusic();
    else startMusic();
  }

  btnMusic.addEventListener("click", toggleMusic);
  btnTetMusic.addEventListener("click", toggleMusic);

  /* ----------------------------------------
     7. Season Tab Switching
  ---------------------------------------- */
  function setSeason(season) {
    if (season !== "christmas" && season !== "tet") return;
    activeSeason = season;
    document.body.dataset.season = season;

    const isTet = season === "tet";
    tabChristmas.classList.toggle("active", !isTet);
    tabChristmas.setAttribute("aria-selected", String(!isTet));
    tabTet.classList.toggle("active", isTet);
    tabTet.setAttribute("aria-selected", String(isTet));

    christmasStage.hidden = isTet;
    tetStage.hidden = !isTet;
    controlsChristmas.hidden = isTet;
    controlsTet.hidden = !isTet;

    if (isTet) {
      sceneTitle.textContent = "Tết An Khang";
      sceneSubtitle.textContent = "Nhấp vào bao lì xì hoặc cuộn giấy để xin chữ Ông Đồ";
      ensureTetLoop();
      if (prefersReducedMotion) drawTetFrame(performance.now());
    } else {
      sceneTitle.textContent = "Giáng Sinh An Lành";
      sceneSubtitle.textContent = "Nhấp vào hộp quà dưới gốc cây để mở lời chúc";
      tetAnimId = null;
      ensureTreeLoop();
    }

    updateCountdown();
    ensureOverlayFxLoop();

    if (musicPlaying) {
      if (musicTimer) clearTimeout(musicTimer);
      stepIndex = 0;
      scheduleNextNote();
    }
  }

  tabChristmas.addEventListener("click", () => setSeason("christmas"));
  tabTet.addEventListener("click", () => setSeason("tet"));
})();
