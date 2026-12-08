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
  let santaTheta = Math.PI * 0.72;
  let lastFrameTime = performance.now();
  let treeAnimId = null;

  function drawReindeer(tCtx, x, y, legPhase, isRudolph) {
    tCtx.save();
    tCtx.translate(x, y);

    const strideA = Math.sin(legPhase) * 4;
    const strideB = Math.sin(legPhase + Math.PI) * 4;

    // Legs (galloping)
    tCtx.strokeStyle = "#6e3f1c";
    tCtx.lineWidth = 2;
    tCtx.lineCap = "round";
    tCtx.beginPath();
    tCtx.moveTo(-4, 3);
    tCtx.lineTo(-6 + strideA, 10);
    tCtx.moveTo(-2, 3);
    tCtx.lineTo(-1 + strideB, 10);
    tCtx.moveTo(4, 3);
    tCtx.lineTo(4 + strideB, 10);
    tCtx.moveTo(6, 3);
    tCtx.lineTo(8 + strideA, 10);
    tCtx.stroke();

    // Tail
    tCtx.fillStyle = "#e8d5c4";
    tCtx.beginPath();
    tCtx.ellipse(-8, -0.5, 2.2, 1.3, -0.5, 0, Math.PI * 2);
    tCtx.fill();

    // Body
    tCtx.fillStyle = isRudolph ? "#9c5c2b" : "#874e23";
    tCtx.beginPath();
    tCtx.ellipse(0, 0, 7.5, 4.2, -0.08, 0, Math.PI * 2);
    tCtx.fill();

    // Neck & head
    tCtx.beginPath();
    tCtx.moveTo(4, -1);
    tCtx.lineTo(8, -7);
    tCtx.lineTo(11, -5.5);
    tCtx.lineTo(7, 1);
    tCtx.closePath();
    tCtx.fill();

    tCtx.beginPath();
    tCtx.ellipse(10.5, -6.5, 4.2, 2.7, 0.15, 0, Math.PI * 2);
    tCtx.fill();

    // Antlers
    tCtx.strokeStyle = "#d9b382";
    tCtx.lineWidth = 1.2;
    tCtx.beginPath();
    tCtx.moveTo(8.5, -8.5);
    tCtx.lineTo(6.5, -13.5);
    tCtx.moveTo(7.4, -11.2);
    tCtx.lineTo(9.8, -12.6);
    tCtx.moveTo(10, -8.5);
    tCtx.lineTo(10.5, -13);
    tCtx.stroke();

    // Eye
    tCtx.fillStyle = "#1a120b";
    tCtx.beginPath();
    tCtx.arc(11.3, -7.1, 0.7, 0, Math.PI * 2);
    tCtx.fill();

    // Rudolph glowing red nose
    if (isRudolph) {
      const noseGlow = tCtx.createRadialGradient(14.5, -5.8, 0.4, 14.5, -5.8, 6);
      noseGlow.addColorStop(0, "rgba(255, 65, 95, 0.95)");
      noseGlow.addColorStop(1, "rgba(255, 65, 95, 0)");
      tCtx.fillStyle = noseGlow;
      tCtx.beginPath();
      tCtx.arc(14.5, -5.8, 6, 0, Math.PI * 2);
      tCtx.fill();

      tCtx.fillStyle = "#ff3b5c";
      tCtx.beginPath();
      tCtx.arc(14.3, -5.8, 1.6, 0, Math.PI * 2);
      tCtx.fill();
    }

    tCtx.restore();
  }

  function drawSantaSleigh(tCtx, sx, sy, persp, theta, timeSec, isFront) {
    const vx = -Math.sin(theta);
    const facing = vx >= 0 ? 1 : -1;
    const horizScale = Math.max(0.28, Math.abs(vx));

    tCtx.save();
    tCtx.translate(sx, sy);
    tCtx.globalAlpha = isFront ? 1 : 0.82;
    tCtx.scale(facing * horizScale * persp * 0.94, persp * 0.94);

    // Golden reins from Santa to reindeer
    tCtx.strokeStyle = "rgba(255, 215, 115, 0.82)";
    tCtx.lineWidth = 1;
    tCtx.beginPath();
    tCtx.moveTo(-2, -3);
    tCtx.quadraticCurveTo(8, 1, 20, -2);
    tCtx.moveTo(-2, -3);
    tCtx.quadraticCurveTo(14, 2, 34, -3);
    tCtx.stroke();

    // Two galloping reindeer (rear + Rudolph in front)
    drawReindeer(tCtx, 18, -1.5, timeSec * 8.5 + 1.4, false);
    drawReindeer(tCtx, 35, 0.5, timeSec * 8.5, true);

    // Gift sack in back of sleigh
    tCtx.fillStyle = "#2a9d8f";
    tCtx.beginPath();
    tCtx.ellipse(-17, -4, 6, 5.5, -0.25, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.fillStyle = "#ffd166";
    tCtx.fillRect(-19, -9.5, 4, 2);

    // Santa Claus sitting in sleigh
    // Body (red coat)
    tCtx.fillStyle = "#d62828";
    tCtx.beginPath();
    tCtx.ellipse(-8, -3, 6.2, 6.8, -0.1, 0, Math.PI * 2);
    tCtx.fill();
    // White coat trim & belt
    tCtx.fillStyle = "#1d1d1d";
    tCtx.fillRect(-13.5, -2.5, 11, 2);
    tCtx.fillStyle = "#ffd166";
    tCtx.fillRect(-9.2, -2.5, 2.4, 2);
    // Waving arm
    tCtx.strokeStyle = "#d62828";
    tCtx.lineWidth = 3;
    tCtx.lineCap = "round";
    tCtx.beginPath();
    tCtx.moveTo(-5, -5);
    tCtx.lineTo(-1, -10 + Math.sin(timeSec * 5) * 1.5);
    tCtx.stroke();
    tCtx.fillStyle = "#ffffff";
    tCtx.beginPath();
    tCtx.arc(-1, -10 + Math.sin(timeSec * 5) * 1.5, 1.6, 0, Math.PI * 2);
    tCtx.fill();

    // Santa head & beard
    tCtx.fillStyle = "#ffcdb2";
    tCtx.beginPath();
    tCtx.arc(-7.5, -11, 4, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.fillStyle = "#ffffff";
    tCtx.beginPath();
    tCtx.arc(-6.5, -9, 3.6, 0, Math.PI);
    tCtx.fill();

    // Santa hat + pom-pom
    tCtx.fillStyle = "#d62828";
    tCtx.beginPath();
    tCtx.moveTo(-11.5, -13);
    tCtx.lineTo(-4.2, -13);
    tCtx.lineTo(-11.8, -19);
    tCtx.closePath();
    tCtx.fill();
    tCtx.fillStyle = "#ffffff";
    tCtx.beginPath();
    tCtx.roundRect(-12, -14.2, 8.5, 2.5, 1.2);
    tCtx.fill();
    tCtx.beginPath();
    tCtx.arc(-12.2, -19, 1.7, 0, Math.PI * 2);
    tCtx.fill();

    // Sleigh body (crimson with gold trim)
    tCtx.fillStyle = "#b81d24";
    tCtx.beginPath();
    tCtx.moveTo(-22, -4);
    tCtx.quadraticCurveTo(-20, 5, -10, 5);
    tCtx.lineTo(1, 5);
    tCtx.quadraticCurveTo(6, 5, 5, -1);
    tCtx.quadraticCurveTo(0, 1, -4, 0);
    tCtx.lineTo(-14, 0);
    tCtx.quadraticCurveTo(-18, 0, -22, -4);
    tCtx.closePath();
    tCtx.fill();

    tCtx.strokeStyle = "#ffd166";
    tCtx.lineWidth = 1.4;
    tCtx.stroke();

    // Sleigh golden runners
    tCtx.strokeStyle = "#ffd166";
    tCtx.lineWidth = 1.8;
    tCtx.lineCap = "round";
    tCtx.beginPath();
    tCtx.moveTo(-21, 8.5);
    tCtx.lineTo(3, 8.5);
    tCtx.quadraticCurveTo(9, 8.5, 9.5, 3.5);
    tCtx.moveTo(-16, 5);
    tCtx.lineTo(-17, 8.5);
    tCtx.moveTo(-3, 5);
    tCtx.lineTo(-3, 8.5);
    tCtx.stroke();

    tCtx.restore();
  }

  function projectSantaPoint(theta) {
    const SANTA_R = 162;
    const x3d = Math.cos(theta) * SANTA_R;
    const z3d = Math.sin(theta) * SANTA_R;
    const persp = FOCAL / (FOCAL - z3d);
    const sx = CX + x3d * persp;
    const sy = 148 + Math.sin(theta * 2) * 14 + z3d * 0.14;
    return { x3d, z3d, persp, sx, sy };
  }

  function drawTreeFrame(now) {
    if (!treeCtx) return;
    const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
    lastFrameTime = now;
    const timeSec = now * 0.001;

    if (spinEnabled) {
      rotY = (rotY + dt * 0.42) % (Math.PI * 2);
    }
    if (!prefersReducedMotion) {
      santaTheta = (santaTheta + dt * 0.56) % (Math.PI * 2);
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

    // Santa & reindeer 3D orbit + stardust trail
    for (let k = 1; k <= 16; k++) {
      const tTheta = santaTheta - k * 0.042;
      const pt = projectSantaPoint(tTheta);
      const entry = {
        item: { type: "santaDust", progress: 1 - k / 17, jitter: ((k * 37) % 9) - 4 },
        z3d: pt.z3d,
        sx: pt.sx,
        sy: pt.sy + (((k * 53) % 7) - 3),
        persp: pt.persp,
      };
      if (pt.z3d < 0) backItems.push(entry);
      else frontItems.push(entry);
    }

    const santaPt = projectSantaPoint(santaTheta);
    const santaEntry = {
      item: { type: "santa", theta: santaTheta },
      z3d: santaPt.z3d,
      sx: santaPt.sx,
      sy: santaPt.sy,
      persp: santaPt.persp,
    };
    if (santaPt.z3d < 0) backItems.push(santaEntry);
    else frontItems.push(santaEntry);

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
      } else if (item.type === "santaDust") {
        const dustAlpha = item.progress * (z3d >= 0 ? 0.72 : 0.38);
        const dustR = (1.1 + item.progress * 1.8) * persp;
        treeCtx.beginPath();
        treeCtx.arc(sx + item.jitter, sy, dustR, 0, Math.PI * 2);
        treeCtx.fillStyle = `rgba(255, 226, 138, ${dustAlpha.toFixed(2)})`;
        treeCtx.fill();
      } else if (item.type === "santa") {
        drawSantaSleigh(treeCtx, sx, sy, persp, item.theta, timeSec, z3d >= 0);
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

    if (spinEnabled || currentLightMode !== "off" || !prefersReducedMotion) {
      treeAnimId = requestAnimationFrame(drawTreeFrame);
    } else {
      treeAnimId = null;
    }
  }

  function ensureTreeLoop() {
    if (!treeAnimId) {
      lastFrameTime = performance.now();
      treeAnimId = requestAnimationFrame(drawTreeFrame);
    }
  }

  /* ----------------------------------------
     2. Christmas Countdown
  ---------------------------------------- */
  const countdownEl = document.getElementById("countdown-pill");

  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-indexed: 11 = December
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
     4. Snowfall Canvas
  ---------------------------------------- */
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  const btnSnow = document.getElementById("btn-snow");
  const snowStateText = document.getElementById("snow-state-text");

  let snowEnabled = true;
  let snowflakes = [];
  let animationFrameId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createFlake(startTop = false) {
    return {
      x: Math.random() * window.innerWidth,
      y: startTop ? -10 : Math.random() * window.innerHeight,
      radius: Math.random() * 2.4 + 1.1,
      speedY: Math.random() * 0.9 + 0.55,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: Math.random() * 0.45 + 0.15,
      alpha: Math.random() * 0.55 + 0.35,
    };
  }

  function initSnow() {
    const count = Math.min(95, Math.max(45, Math.floor(window.innerWidth / 16)));
    snowflakes = Array.from({ length: count }, () => createFlake(false));
  }

  function renderSnow() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (!snowEnabled) {
      animationFrameId = null;
      return;
    }

    for (const flake of snowflakes) {
      flake.driftPhase += 0.015;
      flake.y += flake.speedY;
      flake.x += Math.sin(flake.driftPhase) * flake.driftAmp;

      if (flake.y > window.innerHeight + 8) {
        Object.assign(flake, createFlake(true));
      }
      if (flake.x > window.innerWidth + 8) flake.x = -8;
      if (flake.x < -8) flake.x = window.innerWidth + 8;

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 248, 255, ${flake.alpha})`;
      ctx.fill();
    }

    animationFrameId = requestAnimationFrame(renderSnow);
  }

  let lastSnowWidth = window.innerWidth;
  resizeCanvas();
  initSnow();
  renderSnow();

  window.addEventListener("resize", () => {
    resizeCanvas();
    if (Math.abs(window.innerWidth - lastSnowWidth) > 40) {
      lastSnowWidth = window.innerWidth;
      initSnow();
    }
  });

  btnSnow.addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    btnSnow.setAttribute("aria-pressed", String(snowEnabled));
    snowStateText.textContent = snowEnabled ? "Đang rơi" : "Đã tắt";

    if (snowEnabled && !animationFrameId) {
      renderSnow();
    } else if (!snowEnabled) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  });

  /* ----------------------------------------
     5. Interactive Gift Boxes & 50 Random Wishes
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

  const wishOverlay = document.getElementById("wish-overlay");
  const wishBadge = document.getElementById("wish-badge");
  const wishTitle = document.getElementById("wish-title");
  const wishText = document.getElementById("wish-text");
  const wishClose = document.getElementById("wish-close");
  const wishNext = document.getElementById("wish-next");
  const giftBoxes = document.querySelectorAll(".gift-box");

  let wishBag = [];
  let lastWishIndex = -1;
  let activeGiftBadge = "🎁 Món quà Giáng sinh";

  function refillWishBag() {
    wishBag = WISHES.map((_, i) => i);
    for (let i = wishBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wishBag[i], wishBag[j]] = [wishBag[j], wishBag[i]];
    }
    // Avoid immediate repeat across bag boundaries
    if (wishBag.length > 1 && wishBag[wishBag.length - 1] === lastWishIndex) {
      [wishBag[0], wishBag[wishBag.length - 1]] = [wishBag[wishBag.length - 1], wishBag[0]];
    }
  }

  function drawRandomWishIndex() {
    if (wishBag.length === 0) {
      refillWishBag();
    }
    const nextIndex = wishBag.pop();
    lastWishIndex = nextIndex;
    return nextIndex;
  }

  function openRandomWish(badgeText) {
    if (badgeText) {
      activeGiftBadge = badgeText;
    }
    const index = drawRandomWishIndex();
    const wish = WISHES[index];
    const openedCount = WISHES.length - wishBag.length;

    wishBadge.textContent = `${activeGiftBadge} • ${openedCount}/${WISHES.length}`;
    wishTitle.textContent = wish.title;
    wishText.textContent = wish.text;
    wishOverlay.hidden = false;
    wishClose.focus();
  }

  function closeWish() {
    wishOverlay.hidden = true;
  }

  giftBoxes.forEach((box) => {
    const giftType = box.dataset.gift;
    const badge = GIFT_BADGES[giftType] || "🎁 Món quà Giáng sinh";

    box.addEventListener("click", () => openRandomWish(badge));
    box.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openRandomWish(badge);
      }
    });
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
     6. Web Audio Music Box ("Jingle Bells")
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

  let audioCtx = null;
  let musicPlaying = false;
  let stepIndex = 0;
  let musicTimer = null;
  const BEAT_MS = 270;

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
    const [freq, beats] = JINGLE_BELLS[stepIndex];
    const durationMs = beats * BEAT_MS;
    playMusicBoxNote(freq, durationMs / 1000);
    stepIndex = (stepIndex + 1) % JINGLE_BELLS.length;
    musicTimer = setTimeout(scheduleNextNote, durationMs);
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
    scheduleNextNote();
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
  }

  btnMusic.addEventListener("click", () => {
    if (musicPlaying) {
      stopMusic();
      btnMusic.setAttribute("aria-pressed", "false");
      musicStateText.textContent = "Tắt";
    } else {
      startMusic();
      btnMusic.setAttribute("aria-pressed", "true");
      musicStateText.textContent = "Đang phát";
    }
  });
})();
