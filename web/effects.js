(() => {
  "use strict";

  const FLAVOR_META = {
    mango: {
      name: "MANGO COCONUT",
      color: "#f59e0b",
      light: "#fde047",
      glow: "rgba(245, 158, 11, 0.32)",
      tint: "rgba(245, 158, 11, 0.25)",
      slowMul: 0.58,
      tickDmg: 5,
    },
    blueberry: {
      name: "BLUEBERRY",
      color: "#6366f1",
      light: "#a5b4fc",
      glow: "rgba(99, 102, 241, 0.34)",
      tint: "rgba(79, 70, 229, 0.65)",
      slowMul: 0.72,
      tickDmg: 4,
      slippery: true,
    },
    granat: {
      name: "GRANAT",
      color: "#dc2626",
      light: "#fca5a5",
      glow: "rgba(220, 38, 38, 0.36)",
      tint: "rgba(220, 38, 38, 0.7)",
      slowMul: 0.7,
      tickDmg: 7,
    },
    cola: {
      name: "COLA",
      color: "#92400e",
      light: "#fbbf24",
      glow: "rgba(180, 83, 9, 0.35)",
      tint: "rgba(101, 46, 14, 0.76)",
      slowMul: 0.65,
      tickDmg: 5,
      fizzy: true,
    },
    peach: {
      name: "PEACH",
      color: "#fb923c",
      light: "#fed7aa",
      glow: "rgba(251, 146, 60, 0.32)",
      tint: "rgba(251, 113, 60, 0.55)",
      slowMul: 0.5,
      tickDmg: 4,
    },
    strawberry: {
      name: "STRAWBERRY",
      color: "#ec4899",
      light: "#f9a8d4",
      glow: "rgba(236, 72, 153, 0.34)",
      tint: "rgba(236, 72, 153, 0.65)",
      slowMul: 0.65,
      tickDmg: 6,
    },
    original: {
      name: "ORIGINAL",
      color: "#10b981",
      light: "#6ee7b7",
      glow: "rgba(16, 185, 129, 0.38)",
      tint: "rgba(16, 185, 129, 0.65)",
      slowMul: 0.62,
      tickDmg: 6,
    },
  };

  function getFlavorMeta(flavor) {
    return FLAVOR_META[flavor] || FLAVOR_META.mango;
  }

  // Offscreen tinted puddle cache
  const puddleCache = new Map();
  let cachedImgRef = null;

  function getTintedPuddle(mangoImg, flavor) {
    if (!mangoImg || !mangoImg.complete || mangoImg.naturalWidth <= 0) return null;
    if (cachedImgRef !== mangoImg) {
      puddleCache.clear();
      cachedImgRef = mangoImg;
    }
    const key = FLAVOR_META[flavor] ? flavor : "mango";
    if (key === "mango") return mangoImg;
    if (puddleCache.has(key)) return puddleCache.get(key);

    const meta = getFlavorMeta(key);
    const c = document.createElement("canvas");
    c.width = mangoImg.naturalWidth;
    c.height = mangoImg.naturalHeight;
    const cctx = c.getContext("2d");

    cctx.drawImage(mangoImg, 0, 0);
    // Desaturate slightly then apply vibrant flavor tint while keeping highlights/alpha
    cctx.globalCompositeOperation = "source-atop";
    cctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    cctx.fillRect(0, 0, c.width, c.height);
    cctx.fillStyle = meta.tint;
    cctx.fillRect(0, 0, c.width, c.height);
    cctx.globalCompositeOperation = "color";
    cctx.fillStyle = meta.color;
    cctx.fillRect(0, 0, c.width, c.height);

    // Mask back to exact original alpha
    cctx.globalCompositeOperation = "destination-in";
    cctx.drawImage(mangoImg, 0, 0);
    cctx.globalCompositeOperation = "source-over";

    puddleCache.set(key, c);
    return c;
  }

  // Offscreen blood splatter overlay (generated once)
  let bloodOverlayCanvas = null;

  function ensureBloodOverlay(w, h) {
    if (bloodOverlayCanvas && bloodOverlayCanvas.width === w && bloodOverlayCanvas.height === h) {
      return bloodOverlayCanvas;
    }
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const bctx = c.getContext("2d");

    // Soft crimson edge wash
    const edgeGrad = bctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      w * 0.27,
      w * 0.5,
      h * 0.5,
      w * 0.72
    );
    edgeGrad.addColorStop(0, "rgba(127, 29, 29, 0)");
    edgeGrad.addColorStop(0.65, "rgba(153, 27, 27, 0.22)");
    edgeGrad.addColorStop(1, "rgba(127, 29, 29, 0.84)");
    bctx.fillStyle = edgeGrad;
    bctx.fillRect(0, 0, w, h);

    let seed = 90421;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const drawSplatter = (sx, sy, baseR, drips) => {
      const g = bctx.createRadialGradient(sx, sy, baseR * 0.1, sx, sy, baseR);
      g.addColorStop(0, "rgba(127, 15, 15, 0.85)");
      g.addColorStop(0.55, "rgba(185, 28, 28, 0.58)");
      g.addColorStop(1, "rgba(127, 29, 29, 0)");
      bctx.fillStyle = g;
      bctx.beginPath();
      const lobes = 9;
      for (let i = 0; i <= lobes; i++) {
        const ang = (i / lobes) * Math.PI * 2;
        const r = baseR * (0.65 + rand() * 0.55);
        const px = sx + Math.cos(ang) * r;
        const py = sy + Math.sin(ang) * r * (0.7 + rand() * 0.5);
        if (i === 0) bctx.moveTo(px, py);
        else bctx.lineTo(px, py);
      }
      bctx.closePath();
      bctx.fill();

      // Droplets & vertical drips
      for (let d = 0; d < drips; d++) {
        const ang = rand() * Math.PI * 2;
        const dist = baseR * (0.6 + rand() * 0.85);
        const dx = sx + Math.cos(ang) * dist;
        const dy = sy + Math.sin(ang) * dist;
        const dr = 3 + rand() * 9;
        bctx.fillStyle = `rgba(${130 + Math.floor(rand() * 55)}, 18, 18, ${0.42 + rand() * 0.35})`;
        bctx.beginPath();
        bctx.arc(dx, dy, dr, 0, Math.PI * 2);
        bctx.fill();
        if (rand() < 0.45 && dy < h * 0.88) {
          const dripLen = 18 + rand() * 52;
          bctx.fillRect(dx - dr * 0.35, dy, dr * 0.7, dripLen);
          bctx.beginPath();
          bctx.arc(dx, dy + dripLen, dr * 0.55, 0, Math.PI * 2);
          bctx.fill();
        }
      }
    };

    // Place clusters strictly along borders & corners
    const clusters = 26;
    for (let i = 0; i < clusters; i++) {
      const side = i % 4;
      let sx, sy;
      if (side === 0) {
        sx = rand() * 175;
        sy = rand() * h;
      } else if (side === 1) {
        sx = w - rand() * 175;
        sy = rand() * h;
      } else if (side === 2) {
        sx = rand() * w;
        sy = rand() * 125;
      } else {
        sx = rand() * w;
        sy = h - rand() * 125;
      }
      drawSplatter(sx, sy, 26 + rand() * 44, 5 + Math.floor(rand() * 5));
    }

    bloodOverlayCanvas = c;
    return c;
  }

  function drawBloodScreenOverlay(ctx, w, h, damageFlash, hpRatio) {
    const lowHpFactor =
      hpRatio < 0.55
        ? ((0.55 - hpRatio) / 0.55) * (0.28 + Math.abs(Math.sin(performance.now() * 0.0055)) * 0.28)
        : 0;
    const alpha = Math.min(0.95, Math.max(damageFlash, lowHpFactor));
    if (alpha <= 0.01) return;
    const overlay = ensureBloodOverlay(w, h);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(overlay, 0, 0);
    ctx.restore();
  }

  // Unified lightweight particle & combat FX pool
  const slashes = [];
  const particles = [];
  const casings = [];
  const muzzleFlashes = [];

  function spawnSlash(x, y, angle, color = "#fef08a", radius = 58, thickness = 11) {
    slashes.push({
      x,
      y,
      angle,
      color,
      radius,
      thickness,
      age: 0,
      maxAge: 0.22,
    });
  }

  function spawnHitSparks(x, y, color = "#fde047", count = 9) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 95 + Math.random() * 210;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        gravity: 340,
        r: 2.2 + Math.random() * 3.2,
        color,
        age: 0,
        maxAge: 0.24 + Math.random() * 0.16,
      });
    }
  }

  function spawnSodaSpray(x, y, flavor = "mango", count = 16, speed = 220) {
    const meta = getFlavorMeta(flavor);
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8 + (Math.random() - 0.5) * 0.8;
      const spd = speed * (0.45 + Math.random() * 0.75);
      particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(ang) * spd * (Math.random() < 0.5 ? -1 : 1),
        vy: -Math.abs(Math.sin(ang) * spd) - 35,
        gravity: 520,
        r: 2.5 + Math.random() * 4.5,
        color: i % 3 === 0 ? meta.light : meta.color,
        age: 0,
        maxAge: 0.35 + Math.random() * 0.3,
      });
    }
  }

  function spawnPuddleBubble(x, y, rx, ry, flavor = "mango") {
    const meta = getFlavorMeta(flavor);
    const a = Math.random() * Math.PI * 2;
    const d = Math.sqrt(Math.random());
    particles.push({
      x: x + Math.cos(a) * rx * d * 0.78,
      y: y + Math.sin(a) * ry * d * 0.72,
      vx: (Math.random() - 0.5) * 14,
      vy: -28 - Math.random() * 34,
      gravity: -8,
      r: 2.0 + Math.random() * 3.2,
      color: meta.light,
      ring: true,
      age: 0,
      maxAge: 0.38 + Math.random() * 0.25,
    });
  }

  function spawnLaserChargeParticle(tx, ty, color = "#6ee7b7") {
    const ang = Math.random() * Math.PI * 2;
    const dist = 56 + Math.random() * 48;
    const sx = tx + Math.cos(ang) * dist;
    const sy = ty + Math.sin(ang) * dist;
    particles.push({
      x: sx,
      y: sy,
      vx: (tx - sx) * 3.2,
      vy: (ty - sy) * 3.2,
      gravity: 0,
      r: 2.2 + Math.random() * 2.5,
      color,
      age: 0,
      maxAge: 0.32,
    });
  }

  function spawnMuzzleFlash(x, y, angle, color = "#fde047") {
    muzzleFlashes.push({
      x,
      y,
      angle,
      color,
      age: 0,
      maxAge: 0.09,
    });
  }

  function spawnShellCasing(x, y, dirX = 1) {
    casings.push({
      x,
      y,
      z: 52,
      vx: -dirX * (55 + Math.random() * 65),
      vy: (Math.random() - 0.5) * 28,
      vz: 105 + Math.random() * 65,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 24,
      age: 0,
      maxAge: 1.4,
    });
  }

  function clearAll() {
    slashes.length = 0;
    particles.length = 0;
    casings.length = 0;
    muzzleFlashes.length = 0;
  }

  function update(dt) {
    for (let i = slashes.length - 1; i >= 0; i--) {
      slashes[i].age += dt;
      if (slashes[i].age >= slashes[i].maxAge) slashes.splice(i, 1);
    }
    for (let i = muzzleFlashes.length - 1; i >= 0; i--) {
      muzzleFlashes[i].age += dt;
      if (muzzleFlashes[i].age >= muzzleFlashes[i].maxAge) muzzleFlashes.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dt;
      if (pt.age >= pt.maxAge) {
        particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.gravity * dt;
    }
    for (let i = casings.length - 1; i >= 0; i--) {
      const cs = casings[i];
      cs.age += dt;
      if (cs.age >= cs.maxAge) {
        casings.splice(i, 1);
        continue;
      }
      if (cs.z > 0 || cs.vz !== 0) {
        cs.x += cs.vx * dt;
        cs.y += cs.vy * dt;
        cs.z += cs.vz * dt;
        cs.vz -= 520 * dt;
        cs.rot += cs.rotSpeed * dt;
        if (cs.z <= 0) {
          cs.z = 0;
          if (Math.abs(cs.vz) > 45) {
            cs.vz = -cs.vz * 0.35;
            cs.vx *= 0.45;
            cs.vy *= 0.45;
          } else {
            cs.vz = 0;
            cs.vx = 0;
            cs.vy = 0;
            cs.rotSpeed = 0;
          }
        }
      }
    }
  }

  function drawWorld(ctx, camX) {
    // Brass shell casings
    for (const cs of casings) {
      const sx = cs.x - camX;
      const alpha = cs.age > cs.maxAge - 0.35 ? Math.max(0, (cs.maxAge - cs.age) / 0.35) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sx, cs.y - cs.z);
      ctx.rotate(cs.rot);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-3.5, -1.5, 7, 3);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(1.5, -1.5, 2, 3);
      ctx.restore();
    }

    // Muzzle flashes
    for (const mf of muzzleFlashes) {
      const sx = mf.x - camX;
      const k = 1 - mf.age / mf.maxAge;
      ctx.save();
      ctx.translate(sx, mf.y);
      ctx.rotate(mf.angle);
      ctx.globalAlpha = k;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(10 * k, 0, 14 * k, 5 * k, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mf.color;
      ctx.beginPath();
      ctx.moveTo(0, -6 * k);
      ctx.lineTo(24 * k, 0);
      ctx.lineTo(0, 6 * k);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Melee slash arcs
    for (const sl of slashes) {
      const sx = sl.x - camX;
      const prog = sl.age / sl.maxAge;
      const alpha = Math.max(0, 1 - prog);
      ctx.save();
      ctx.translate(sx, sl.y);
      ctx.rotate(sl.angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sl.color;
      ctx.lineCap = "round";
      ctx.lineWidth = sl.thickness * (1 - prog * 0.65);
      ctx.beginPath();
      ctx.arc(0, 0, sl.radius + prog * 12, -0.78, 0.78);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.5, (sl.thickness * 0.35) * (1 - prog));
      ctx.beginPath();
      ctx.arc(0, 0, sl.radius + prog * 12, -0.58, 0.58);
      ctx.stroke();
      ctx.restore();
    }

    // Sparks, soda spray & bubble particles
    for (const pt of particles) {
      const sx = pt.x - camX;
      const alpha = Math.max(0, 1 - pt.age / pt.maxAge);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.ring) {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sx, pt.y, pt.r * (0.8 + (pt.age / pt.maxAge) * 0.7), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(sx, pt.y, pt.r * (0.5 + alpha * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Animated Lit Energy Factory Backdrop (wide 2400px arena)
  function drawLitFactoryBackdrop(ctx, camX, canvasW, canvasH, zone, sprites, state) {
    const bg = sprites.litFactoryBg && sprites.litFactoryBg.complete && sprites.litFactoryBg.naturalWidth > 0
      ? sprites.litFactoryBg
      : sprites.litArenaBg;

    const segW = 1200;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      for (let i = 0; i < 2; i++) {
        const wx = i * segW;
        const sx = wx - camX;
        if (sx + segW < -20 || sx > canvasW + 20) continue;
        ctx.save();
        if (i % 2 === 1) {
          ctx.translate(sx + segW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(bg, 0, 0, segW + 2, canvasH);
        } else {
          ctx.drawImage(bg, sx, 0, segW + 2, canvasH);
        }
        ctx.restore();
      }
    } else {
      ctx.fillStyle = "#091310";
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    const now = performance.now();
    const t = now * 0.001;
    const isPhase2 = state.litBoss && state.litBoss.phase === 2;

    // Steel structural I-beam pillar hiding the mirrored seam at x = 1200
    const seamX = 1200 - camX;
    if (seamX > -80 && seamX < canvasW + 80) {
      ctx.fillStyle = "#16201d";
      ctx.fillRect(seamX - 24, 0, 48, 455);
      ctx.fillStyle = "#263530";
      ctx.fillRect(seamX - 10, 0, 20, 455);
      ctx.strokeStyle = "#0b110f";
      ctx.lineWidth = 2;
      ctx.strokeRect(seamX - 24, 0, 48, 455);

      // Vertical neon Lit Energy tube on central pillar
      const pulse = 0.65 + Math.sin(t * 4.5) * 0.35;
      ctx.fillStyle = isPhase2
        ? `rgba(239, 68, 68, ${0.75 * pulse})`
        : `rgba(16, 185, 129, ${0.8 * pulse})`;
      ctx.fillRect(seamX - 3, 70, 6, 330);
    }

    // Animated factory conveyor belt in background carrying real Lit Energy cans
    const beltY = 432;
    ctx.fillStyle = "#141d1a";
    for (let legX = 160; legX < 2360; legX += 220) {
      const lx = legX - camX;
      if (lx < -20 || lx > canvasW + 20) continue;
      ctx.fillRect(lx - 4, beltY + 22, 8, 22);
    }
    ctx.fillStyle = "#111816";
    ctx.fillRect(0, beltY, canvasW, 22);
    ctx.fillStyle = "#1f2b27";
    ctx.fillRect(0, beltY + 3, canvasW, 13);
    ctx.strokeStyle = "#33413d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, beltY);
    ctx.lineTo(canvasW, beltY);
    ctx.moveTo(0, beltY + 22);
    ctx.lineTo(canvasW, beltY + 22);
    ctx.stroke();

    const rollerOffset = (t * 70) % 44;
    ctx.fillStyle = "#475569";
    for (let rx = -rollerOffset; rx < canvasW + 44; rx += 44) {
      ctx.beginPath();
      ctx.arc(rx, beltY + 17, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    const beltKeys = ["original", "mango", "blueberry", "granat", "cola", "peach", "strawberry"];
    const canSpacing = 125;
    const scrollShift = (t * 78) % (canSpacing * beltKeys.length);
    for (let idx = -2; idx < 24; idx++) {
      const worldCanX = idx * canSpacing + scrollShift;
      const sx = worldCanX - camX;
      if (sx < -40 || sx > canvasW + 40) continue;
      const ck = beltKeys[((idx % beltKeys.length) + beltKeys.length) % beltKeys.length];
      const cImg = sprites.cans && sprites.cans[ck];
      if (cImg && cImg.complete && cImg.naturalWidth > 0) {
        const ch = 36;
        const cw = (cImg.naturalWidth / cImg.naturalHeight) * ch;
        ctx.drawImage(cImg, sx - cw / 2, beltY - ch + 5, cw, ch);
      }
    }

    // Illuminated industrial banner above central arena
    const signX = 1200 - camX;
    if (signX > -320 && signX < canvasW + 320) {
      ctx.save();
      ctx.fillStyle = "rgba(6, 18, 15, 0.9)";
      ctx.fillRect(signX - 185, 42, 370, 34);
      ctx.strokeStyle = isPhase2 ? "#ef4444" : "#10b981";
      ctx.lineWidth = 2;
      ctx.strokeRect(signX - 185, 42, 370, 34);
      ctx.fillStyle = isPhase2 ? "#fecaca" : "#a7f3d0";
      ctx.font = "bold 14px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("⚡ ЗАВОД LIT ENERGY • ЦЕХ РОЗЛИВА №1", signX, 64);
      ctx.restore();
    }

    // Left exit door back to yard
    const leftDoorX = 135 - camX;
    if (leftDoorX > -140 && leftDoorX < canvasW + 140) {
      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(leftDoorX - 63, 476, 126, 24);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(leftDoorX - 63, 476, 126, 24);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("ВО ДВОР (E)", leftDoorX, 492);
      ctx.restore();
    }

    // Portal to Mytishchi on far right (unlocked once boss defeated)
    const rightPortalX = 2245 - camX;
    if (state.litBossDefeated && rightPortalX > -160 && rightPortalX < canvasW + 160) {
      ctx.save();
      const pulse = 0.72 + Math.sin(t * 3.0) * 0.28;
      const py = 545;
      const pg = ctx.createRadialGradient(rightPortalX, py - 25, 10, rightPortalX, py - 25, 105);
      pg.addColorStop(0, `rgba(16, 185, 129, ${0.75 * pulse})`);
      pg.addColorStop(0.5, `rgba(52, 211, 153, ${0.3 * pulse})`);
      pg.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(rightPortalX, py - 25, 66, 105, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(rightPortalX, py - 25, 40, 74, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(6, 24, 18, 0.92)";
      ctx.fillRect(rightPortalX - 84, py - 124, 168, 24);
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rightPortalX - 84, py - 124, 168, 24);
      ctx.fillStyle = "#a7f3d0";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("В МЫТИЩИ → (E)", rightPortalX, py - 108);
      ctx.restore();
    }

    // Respawn countdown banner near boss spawn area
    if (!state.litBoss && state.litBossRespawnAt > Date.now()) {
      const bx = 1620 - camX;
      if (bx > -220 && bx < canvasW + 220) {
        const rem = Math.max(1, Math.ceil((state.litBossRespawnAt - Date.now()) / 1000));
        ctx.save();
        ctx.fillStyle = "rgba(6, 18, 15, 0.9)";
        ctx.fillRect(bx - 140, 210, 280, 32);
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx - 140, 210, 280, 32);
        ctx.fillStyle = "#6ee7b7";
        ctx.font = "bold 14px Courier New";
        ctx.textAlign = "center";
        ctx.fillText(`⏳ РЕСПАВН ЛИТВИНА: ${rem}с`, bx, 231);
        ctx.restore();
      }
    }
  }

  function drawDetailedLamp(ctx, sx, idx, flicker, t) {
    // Ground reflection pool
    const light = ctx.createRadialGradient(sx + 16, 452, 10, sx + 16, 452, 225);
    light.addColorStop(0, `rgba(245, 168, 76, ${0.27 * flicker})`);
    light.addColorStop(0.55, `rgba(180, 105, 40, ${0.1 * flicker})`);
    light.addColorStop(1, "rgba(180, 105, 40, 0)");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.ellipse(sx + 16, 456, 225, 134, 0, 0, Math.PI * 2);
    ctx.fill();

    // Base plinth + tapered iron pole
    const poleGrad = ctx.createLinearGradient(sx - 5, 210, sx + 5, 420);
    poleGrad.addColorStop(0, "#1e293b");
    poleGrad.addColorStop(0.5, "#0f172a");
    poleGrad.addColorStop(1, "#090c10");
    ctx.fillStyle = poleGrad;
    ctx.beginPath();
    ctx.moveTo(sx - 8, 422);
    ctx.lineTo(sx + 8, 422);
    ctx.lineTo(sx + 5, 386);
    ctx.lineTo(sx + 3.2, 222);
    ctx.lineTo(sx - 3.2, 222);
    ctx.lineTo(sx - 5, 386);
    ctx.closePath();
    ctx.fill();

    // Collar rings
    ctx.fillStyle = "#334155";
    ctx.fillRect(sx - 6, 384, 12, 5);
    ctx.fillRect(sx - 4, 290, 8, 4);

    // Snow cap on plinth
    ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
    ctx.beginPath();
    ctx.ellipse(sx, 422, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Curved bracket arm & hood
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(sx, 224);
    ctx.quadraticCurveTo(sx + 10, 206, sx + 26, 214);
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.ellipse(sx + 26, 216, 13, 5, 0.12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Bulb glow cone
    const cone = ctx.createRadialGradient(sx + 26, 222, 2, sx + 26, 275, 115);
    cone.addColorStop(0, `rgba(254, 240, 138, ${0.42 * flicker})`);
    cone.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(sx + 16, 220);
    ctx.lineTo(sx + 36, 220);
    ctx.lineTo(sx + 85, 380);
    ctx.lineTo(sx - 35, 380);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(255, 220, 140, ${0.95 * flicker})`;
    ctx.beginPath();
    ctx.ellipse(sx + 26, 220, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDetailedBench(ctx, bx, by, bw, drawOccupantsFn) {
    // Contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.beginPath();
    ctx.ellipse(bx, by + 11, bw * 0.56, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cast iron rear posts
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(bx - bw / 2 + 6, by - 56, 6, 48);
    ctx.fillRect(bx + bw / 2 - 12, by - 56, 6, 48);

    // Backrest wooden planks with grain & bolts
    for (const py of [by - 56, by - 41]) {
      const plankGrad = ctx.createLinearGradient(0, py, 0, py + 12);
      plankGrad.addColorStop(0, "#4b3322");
      plankGrad.addColorStop(1, "#26180f");
      ctx.fillStyle = plankGrad;
      ctx.fillRect(bx - bw / 2, py, bw, 11);
      ctx.strokeStyle = "#160e08";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(bx - bw / 2, py, bw, 11);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(bx - bw / 2 + 8, py + 4, 2, 2);
      ctx.fillRect(bx + bw / 2 - 10, py + 4, 2, 2);
    }

    // Snow crust along top plank
    ctx.fillStyle = "rgba(226, 232, 240, 0.52)";
    ctx.fillRect(bx - bw / 2 + 3, by - 58, bw - 6, 3.5);

    if (drawOccupantsFn) drawOccupantsFn();

    // Seat plank
    const seatGrad = ctx.createLinearGradient(0, by - 13, 0, by + 2);
    seatGrad.addColorStop(0, "#5c3d28");
    seatGrad.addColorStop(1, "#2e1d12");
    ctx.fillStyle = seatGrad;
    ctx.fillRect(bx - bw / 2 - 4, by - 13, bw + 8, 14);
    ctx.strokeStyle = "#160e08";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx - bw / 2 - 4, by - 13, bw + 8, 14);

    // Cast iron scrolled armrests & legs
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(bx - bw / 2 + 4, by + 1, 7, 14);
    ctx.fillRect(bx + bw / 2 - 11, by + 1, 7, 14);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx - bw / 2 - 2, by - 1);
    ctx.lineTo(bx - bw / 2 - 2, by - 25);
    ctx.arc(bx - bw / 2 + 4, by - 25, 6, Math.PI, 0);
    ctx.moveTo(bx + bw / 2 + 2, by - 1);
    ctx.lineTo(bx + bw / 2 + 2, by - 25);
    ctx.arc(bx + bw / 2 - 4, by - 25, 6, 0, Math.PI, true);
    ctx.stroke();
  }

  function drawDetailedPlayground(ctx, camX, canvasW) {
    // Swings with A-frame shadow, chains & snow caps
    const sx1 = 820 - camX;
    if (sx1 > -300 && sx1 < canvasW + 300) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(sx1, 378, 72, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(sx1 - 66, 376);
      ctx.lineTo(sx1 - 46, 244);
      ctx.lineTo(sx1 + 46, 244);
      ctx.lineTo(sx1 + 66, 376);
      ctx.stroke();

      // Crossbar snow
      ctx.fillStyle = "rgba(226, 232, 240, 0.65)";
      ctx.fillRect(sx1 - 44, 240, 88, 4);

      const swingAng = Math.sin(performance.now() * 0.0022) * 0.06;
      ctx.save();
      ctx.translate(sx1, 244);
      ctx.rotate(swingAng);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(-20, 92);
      ctx.moveTo(20, 0);
      ctx.lineTo(20, 92);
      ctx.stroke();
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(-30, 90, 60, 9);
      ctx.strokeStyle = "#7f1d1d";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-30, 90, 60, 9);
      ctx.restore();
    }

    // Slide with ladder rungs, roof & snow
    const sx2 = 1090 - camX;
    if (sx2 > -280 && sx2 < canvasW + 280) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(sx2 + 20, 378, 92, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(sx2 - 42, 260, 44, 116);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx2 - 42, 260, 44, 116);

      // Ladder rungs on left side
      ctx.fillStyle = "#94a3b8";
      for (let ry = 280; ry <= 360; ry += 20) {
        ctx.fillRect(sx2 - 52, ry, 12, 4);
      }

      // Pitched roof
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(sx2 - 52, 262);
      ctx.lineTo(sx2 - 20, 224);
      ctx.lineTo(sx2 + 12, 262);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(226, 232, 240, 0.65)";
      ctx.beginPath();
      ctx.moveTo(sx2 - 54, 262);
      ctx.lineTo(sx2 - 20, 221);
      ctx.lineTo(sx2 + 14, 262);
      ctx.lineTo(sx2 - 20, 229);
      ctx.closePath();
      ctx.fill();

      // Slide chute
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx2 + 2, 282);
      ctx.quadraticCurveTo(sx2 + 46, 346, sx2 + 96, 372);
      ctx.stroke();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx2 + 2, 279);
      ctx.quadraticCurveTo(sx2 + 46, 343, sx2 + 96, 369);
      ctx.stroke();
    }

    // Wooden sandbox with snow rims
    const sx3 = 1280 - camX;
    if (sx3 > -200 && sx3 < canvasW + 200) {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(sx3 - 72, 354, 144, 26);
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx3 - 72, 354, 144, 26);
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(sx3 - 64, 358, 128, 13);
      ctx.fillStyle = "rgba(226, 232, 240, 0.65)";
      ctx.fillRect(sx3 - 74, 351, 148, 4);
    }
  }

  function getFeatheredCanvas(img, cropW, cropH, sideFade, bottomFade) {
    const key = `${cropW}x${cropH}_${sideFade}_${bottomFade}`;
    if (img._featheredKey === key && img._featheredCanvas) return img._featheredCanvas;
    const off = document.createElement("canvas");
    off.width = cropW;
    off.height = cropH;
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0, cropW, cropH, 0, 0, cropW, cropH);

    // Horizontal edge feathering so illustrated backdrops melt into tiled terrain
    octx.globalCompositeOperation = "destination-in";
    const hMask = octx.createLinearGradient(0, 0, cropW, 0);
    const sf = Math.min(0.4, sideFade / cropW);
    hMask.addColorStop(0, "rgba(0,0,0,0)");
    hMask.addColorStop(sf, "rgba(0,0,0,1)");
    hMask.addColorStop(1 - sf, "rgba(0,0,0,1)");
    hMask.addColorStop(1, "rgba(0,0,0,0)");
    octx.fillStyle = hMask;
    octx.fillRect(0, 0, cropW, cropH);

    if (bottomFade > 0) {
      const bf = Math.min(0.4, bottomFade / cropH);
      const vMask = octx.createLinearGradient(0, 0, 0, cropH);
      vMask.addColorStop(0, "rgba(0,0,0,1)");
      vMask.addColorStop(1 - bf, "rgba(0,0,0,1)");
      vMask.addColorStop(1, "rgba(0,0,0,0)");
      octx.fillStyle = vMask;
      octx.fillRect(0, 0, cropW, cropH);
    }

    img._featheredKey = key;
    img._featheredCanvas = off;
    return off;
  }

  function drawDormYardBackdrop(ctx, camX, canvasW, zone, sprites) {
    const sky = ctx.createLinearGradient(0, 0, 0, 380);
    sky.addColorStop(0, "#10161e");
    sky.addColorStop(1, "#1e2936");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvasW, 380);

    // Continuous neighboring apartment wings behind feathered dormitory edges (zero gaps)
    const fac = sprites.mytishchiFacade && sprites.mytishchiFacade.complete && sprites.mytishchiFacade.naturalWidth > 0
      ? sprites.mytishchiFacade
      : sprites.facade;
    if (fac && fac.complete && fac.naturalWidth > 0) {
      const wingSrcX = 567;
      const wingSrcW = 294;
      const wingDrawW = Math.round(wingSrcW * (376 / 768));
      for (let wx = 0; wx < zone.width; wx += wingDrawW) {
        if (wx >= 760 && wx + wingDrawW <= 1640) continue;
        const sx = wx - camX;
        if (sx + wingDrawW < -10 || sx > canvasW + 10) continue;
        ctx.drawImage(fac, wingSrcX, 0, wingSrcW, 768, sx, 0, wingDrawW + 1, 376);
        ctx.fillStyle = "rgba(8, 10, 14, 0.65)";
        ctx.fillRect(sx, 0, 2, 376);
      }
    }

    // Center Dormitory building facade (feathered smoothly into flanking apartments)
    const dImg = sprites.dormFacade;
    const drawW = 1140;
    const drawH = 382;
    const dx = Math.round(1200 - drawW / 2 - camX);
    if (dImg && dImg.complete && dImg.naturalWidth > 0) {
      const src = getFeatheredCanvas(dImg, dImg.naturalWidth, 610, 130, 36);
      ctx.drawImage(src, 0, 0, src.width, src.height, dx, 0, drawW, drawH);
    }
    // Soft warm glow from dorm porch
    const porchX = 1200 - camX;
    if (porchX > -200 && porchX < canvasW + 200) {
      const g = ctx.createRadialGradient(porchX, 330, 10, porchX, 355, 160);
      g.addColorStop(0, "rgba(251, 191, 36, 0.25)");
      g.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(porchX - 160, 240, 320, 150);

      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(porchX - 88, 174, 176, 22);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(porchX - 88, 174, 176, 22);
      ctx.fillStyle = "#fde68a";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("ОБЩЕЖИТИЕ №3 (E)", porchX, 189);
    }
  }

  function drawArmyBaseBackdrop(ctx, camX, canvasW, zone, sprites) {
    // Night winter sky matched to base backdrop palette
    const sky = ctx.createLinearGradient(0, 0, 0, 380);
    sky.addColorStop(0, "#121922");
    sky.addColorStop(0.7, "#1e2935");
    sky.addColorStop(1, "#27333e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvasW, 380);

    // Continuous concrete PO-2 military fence running underneath feathered KPP vista
    const drawFenceSpan = (startX, endX) => {
      const segW = 86;
      for (let fx = startX; fx < endX; fx += segW) {
        const sx = fx - camX;
        if (sx + segW < -20 || sx > canvasW + 20) continue;
        // Concrete slab
        ctx.fillStyle = "#333d45";
        ctx.fillRect(sx, 210, segW - 2, 166);
        ctx.strokeStyle = "#1e262d";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx, 210, segW - 2, 166);
        // Diamond reliefs
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 2; c++) {
            const cx = sx + 22 + c * 40;
            const cy = 248 + r * 58;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 20);
            ctx.lineTo(cx + 15, cy);
            ctx.lineTo(cx, cy + 20);
            ctx.lineTo(cx - 15, cy);
            ctx.closePath();
            ctx.stroke();
          }
        }
        // Coiled barbed wire on top
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.4;
        for (let wx = sx + 6; wx < sx + segW - 6; wx += 14) {
          ctx.beginPath();
          ctx.ellipse(wx, 198, 9, 12, 0.25, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };
    drawFenceSpan(0, 780);
    drawFenceSpan(1620, zone.width);

    // Center KPP checkpoint & base vista (feathered so left/right edges melt seamlessly)
    const aImg = sprites.armyBaseBg;
    const drawW = 1140;
    const drawH = 382;
    const dx = Math.round(1200 - drawW / 2 - camX);
    if (aImg && aImg.complete && aImg.naturalWidth > 0) {
      const src = getFeatheredCanvas(aImg, aImg.naturalWidth, 610, 145, 42);
      ctx.drawImage(src, 0, 0, src.width, src.height, dx, 0, drawW, drawH);
    }

    // Sweeping watchtower searchlight beam on right
    const t = performance.now() * 0.001;
    const towerX = dx + 1015;
    if (towerX > -300 && towerX < canvasW + 300) {
      const sweep = Math.sin(t * 0.9) * 140;
      ctx.save();
      const beam = ctx.createLinearGradient(towerX, 95, towerX - 240 + sweep, 380);
      beam.addColorStop(0, "rgba(226, 232, 240, 0.24)");
      beam.addColorStop(1, "rgba(226, 232, 240, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(towerX, 95);
      ctx.lineTo(towerX - 310 + sweep, 380);
      ctx.lineTo(towerX - 160 + sweep, 380);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // KPP entrance label
    const kppX = 1045 - camX;
    if (kppX > -200 && kppX < canvasW + 200) {
      ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
      ctx.fillRect(kppX - 78, 178, 156, 22);
      ctx.strokeStyle = "#84cc16";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(kppX - 78, 178, 156, 22);
      ctx.fillStyle = "#d9f99d";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("КПП • В КАЗАРМУ (E)", kppX, 193);
    }
  }

  function drawDormInteriorBackdrop(ctx, camX, canvasW, zone) {
    const t = performance.now() * 0.001;
    // Upper painted plaster + classic Soviet turquoise-green lower corridor wall
    ctx.fillStyle = "#4b4a3e";
    ctx.fillRect(0, 0, canvasW, 190);
    ctx.fillStyle = "#1d3b36";
    ctx.fillRect(0, 190, canvasW, 190);
    ctx.fillStyle = "#10221f";
    ctx.fillRect(0, 188, canvasW, 5);

    // Fluorescent ceiling lamps
    for (const lxWorld of [320, 800, 1280]) {
      const lx = lxWorld - camX;
      if (lx < -260 || lx > canvasW + 260) continue;
      const flick = lxWorld === 800 && Math.sin(t * 21) > 0.93 ? 0.35 : 1.0;
      const cone = ctx.createRadialGradient(lx, 40, 10, lx, 220, 290);
      cone.addColorStop(0, `rgba(224, 242, 254, ${0.28 * flick})`);
      cone.addColorStop(1, "rgba(224, 242, 254, 0)");
      ctx.fillStyle = cone;
      ctx.fillRect(lx - 290, 0, 580, 380);
      ctx.fillStyle = `rgba(240, 249, 255, ${0.95 * flick})`;
      ctx.fillRect(lx - 48, 22, 96, 8);
    }

    // Exit door (left)
    const dx1 = 185 - camX;
    if (dx1 > -120 && dx1 < canvasW + 120) {
      ctx.fillStyle = "#3f2618";
      ctx.fillRect(dx1 - 46, 176, 92, 200);
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 3;
      ctx.strokeRect(dx1 - 46, 176, 92, 200);
      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(dx1 - 54, 144, 108, 22);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("НА УЛИЦУ (E)", dx1, 159);
    }

    // Vahta / Komendant booth (x = 470)
    const vx = 470 - camX;
    if (vx > -220 && vx < canvasW + 220) {
      ctx.fillStyle = "#2b1d14";
      ctx.fillRect(vx - 88, 255, 176, 122);
      ctx.fillStyle = "#172523";
      ctx.fillRect(vx - 72, 145, 144, 110);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 3;
      ctx.strokeRect(vx - 72, 145, 144, 110);
      // Komendant Zina behind window (kerchief, glasses, cardigan)
      ctx.fillStyle = "#5b21b6";
      ctx.beginPath();
      ctx.arc(vx, 194, 24, Math.PI, Math.PI * 2);
      ctx.lineTo(vx + 26, 224);
      ctx.lineTo(vx - 26, 224);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fcd9b6";
      ctx.beginPath();
      ctx.arc(vx, 198, 16, 0, Math.PI * 2);
      ctx.fill();
      // Glasses & smile
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(vx - 10, 192, 8, 6);
      ctx.strokeRect(vx + 2, 192, 8, 6);
      ctx.beginPath();
      ctx.moveTo(vx - 2, 195);
      ctx.lineTo(vx + 2, 195);
      ctx.stroke();
      ctx.fillStyle = "#9f1239";
      ctx.fillRect(vx - 28, 218, 56, 37);

      ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
      ctx.fillRect(vx - 92, 112, 184, 22);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(vx - 92, 112, 184, 22);
      ctx.fillStyle = "#fde68a";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("ВАХТА • ДОШИКИ (E)", vx, 127);
    }

    // Dorm room doors (№101 - №103)
    const rooms = [
      { x: 740, num: "101" },
      { x: 960, num: "102" },
    ];
    for (const r of rooms) {
      const rx = r.x - camX;
      if (rx < -120 || rx > canvasW + 120) continue;
      ctx.fillStyle = "#452818";
      ctx.fillRect(rx - 42, 182, 84, 194);
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 3;
      ctx.strokeRect(rx - 42, 182, 84, 194);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(rx - 18, 210, 36, 18);
      ctx.fillStyle = "#1c1917";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(r.num, rx, 223);
    }

    // Shared dorm kitchen zone (x = 1180..1490)
    const kx = 1320 - camX;
    if (kx > -260 && kx < canvasW + 260) {
      // Stove
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(kx - 110, 268, 92, 108);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.strokeRect(kx - 110, 268, 92, 108);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(kx - 96, 294, 64, 58);
      // Boiling pot on stove
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(kx - 84, 242, 40, 26);
      // Shared fridge
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(kx + 20, 165, 86, 211);
      ctx.strokeStyle = "#64748b";
      ctx.strokeRect(kx + 20, 165, 86, 211);
      ctx.beginPath();
      ctx.moveTo(kx + 20, 250);
      ctx.lineTo(kx + 106, 250);
      ctx.stroke();

      ctx.fillStyle = "#86efac";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("ОБЩАЯ КУХНЯ • ХИЛ (+HP)", kx, 146);
    }
  }

  function drawArmyBarracksBackdrop(ctx, camX, canvasW) {
    // Khaki / military olive upper & dark green lower barracks walls
    ctx.fillStyle = "#36402f";
    ctx.fillRect(0, 0, canvasW, 195);
    ctx.fillStyle = "#1c281b";
    ctx.fillRect(0, 195, canvasW, 185);
    ctx.fillStyle = "#111a10";
    ctx.fillRect(0, 193, canvasW, 5);

    // Exit door back to parade ground (left)
    const dx1 = 185 - camX;
    if (dx1 > -120 && dx1 < canvasW + 120) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(dx1 - 46, 176, 92, 200);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.strokeRect(dx1 - 46, 176, 92, 200);
      ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
      ctx.fillRect(dx1 - 54, 144, 108, 22);
      ctx.fillStyle = "#d9f99d";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("НА ПЛАЦ (E)", dx1, 159);
    }

    // Poster "НЕ БОЛТАЙ!" / Daily schedule
    const px = 385 - camX;
    if (px > -120 && px < canvasW + 120) {
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(px - 36, 110, 72, 95);
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 36, 110, 72, 95);
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 11px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("УСТАВ", px, 146);
      ctx.fillText("ЧАСТИ", px, 164);
    }

    // Double bunk beds + nightstands
    for (const bxWorld of [610, 865]) {
      const bx = bxWorld - camX;
      if (bx < -160 || bx > canvasW + 160) continue;
      // Steel frame
      ctx.fillStyle = "#334155";
      ctx.fillRect(bx - 75, 175, 6, 200);
      ctx.fillRect(bx + 69, 175, 6, 200);
      // Lower & upper mattresses with neat blue army blankets
      for (const by of [235, 320]) {
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(bx - 69, by, 138, 16);
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(bx - 66, by - 7, 26, 9);
      }
      // Nightstand
      ctx.fillStyle = "#4b3621";
      ctx.fillRect(bx + 84, 305, 38, 70);
      ctx.strokeStyle = "#1c1209";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx + 84, 305, 38, 70);
    }

    // Armory / Prapor counter (x = 1320)
    const ax = 1320 - camX;
    if (ax > -240 && ax < canvasW + 240) {
      // Barred armory window
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(ax - 95, 135, 190, 135);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 3;
      ctx.strokeRect(ax - 95, 135, 190, 135);
      for (let gx = ax - 75; gx <= ax + 75; gx += 25) {
        ctx.beginPath();
        ctx.moveTo(gx, 135);
        ctx.lineTo(gx, 270);
        ctx.stroke();
      }
      // Prapor Shmatko figure (face, eyes, mustache, peaked cap with visor & badge)
      ctx.fillStyle = "#fcd9b6";
      ctx.beginPath();
      ctx.arc(ax, 196, 17, 0, Math.PI * 2);
      ctx.fill();
      // Mustache & stern eyes
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(ax - 7, 191, 3, 3);
      ctx.fillRect(ax + 4, 191, 3, 3);
      ctx.fillStyle = "#451a03";
      ctx.fillRect(ax - 8, 200, 16, 4);
      // Uniform shoulders & collar
      ctx.fillStyle = "#3f6212";
      ctx.fillRect(ax - 28, 214, 56, 56);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(ax - 12, 216, 6, 10);
      ctx.fillRect(ax + 6, 216, 6, 10);
      // Officer peaked cap
      ctx.fillStyle = "#365314";
      ctx.beginPath();
      ctx.moveTo(ax - 22, 174);
      ctx.lineTo(ax + 22, 174);
      ctx.lineTo(ax + 18, 185);
      ctx.lineTo(ax - 18, 185);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(ax - 16, 183, 32, 4);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(ax, 179, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Counter
      ctx.fillStyle = "#365314";
      ctx.fillRect(ax - 105, 270, 210, 106);

      ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
      ctx.fillRect(ax - 104, 104, 208, 24);
      ctx.strokeStyle = "#84cc16";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ax - 104, 104, 208, 24);
      ctx.fillStyle = "#bef264";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("ПРАПОР • ОРУЖЕЙКА (E)", ax, 120);
    }
  }

  // ===== MYTISHCHI FRUTIGER AERO & BACKROOMS BACKDROPS =====
  function drawMirrorTiledHorizon(ctx, img, camX, canvasW, horizonH, srcHRatio = 0.66) {
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    const sw = img.naturalWidth;
    const sh = Math.round(img.naturalHeight * srcHRatio);
    const tileW = Math.round(horizonH * (sw / sh));
    const startIdx = Math.floor(camX / tileW);
    const endIdx = Math.ceil((camX + canvasW) / tileW);
    for (let i = startIdx; i <= endIdx; i++) {
      const sx = Math.round(i * tileW - camX);
      ctx.save();
      if (Math.abs(i) % 2 === 1) {
        ctx.translate(sx + tileW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, sw, sh, 0, 0, tileW + 2, horizonH);
      } else {
        ctx.drawImage(img, 0, 0, sw, sh, sx, 0, tileW + 2, horizonH);
      }
      ctx.restore();
    }
  }

  function drawGlassSign(ctx, x, y, title, sub, borderCol = "#38bdf8") {
    ctx.save();
    const w = Math.max(180, title.length * 9 + 34);
    const h = sub ? 44 : 28;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    g.addColorStop(0.5, "rgba(224, 247, 255, 0.72)");
    g.addColorStop(1, "rgba(186, 230, 253, 0.88)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Top Frutiger Aero gloss highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.beginPath();
    ctx.roundRect(x - w / 2 + 4, y + 3, w - 8, h * 0.42, 7);
    ctx.fill();
    ctx.fillStyle = "#0369a1";
    ctx.font = "900 12px Tahoma, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, x, y + 18);
    if (sub) {
      ctx.fillStyle = "#047857";
      ctx.font = "bold 10px Tahoma, Arial, sans-serif";
      ctx.fillText(sub, x, y + 34);
    }
    ctx.restore();
  }

  function drawPoolChromeLadder(ctx, sx, topY) {
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    for (const dx of [-11, 11]) {
      ctx.beginPath();
      ctx.moveTo(sx + dx, topY + 28);
      ctx.lineTo(sx + dx, topY - 12);
      ctx.quadraticCurveTo(sx + dx, topY - 28, sx + dx - 8, topY - 26);
      ctx.stroke();
    }
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2;
    for (const dy of [4, 16]) {
      ctx.beginPath();
      ctx.moveTo(sx - 10, topY + dy);
      ctx.lineTo(sx + 10, topY + dy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWrapTiledHorizon(ctx, img, scrollX, canvasW, horizonH, srcHRatio = 0.90) {
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    const sw = img.naturalWidth;
    const sh = Math.round(img.naturalHeight * srcHRatio);
    const tileW = Math.round(horizonH * (sw / sh));
    const ox = -((scrollX % tileW + tileW) % tileW);
    for (let sx = ox; sx < canvasW; sx += tileW) {
      ctx.drawImage(img, 0, 0, sw, sh, Math.round(sx), 0, tileW + 2, horizonH);
    }
  }

  function getHimGradCanalY(wx) {
    return 486 + Math.sin(wx * 0.0046) * 32 + Math.cos(wx * 0.0020) * 12;
  }

  function drawWholeMeadowGrass(ctx, camX, canvasW, canvasH, zone, sprites) {
    const isHimGrad = zone && zone.id === "him_grad";
    const grImg =
      isHimGrad && sprites.himGradGrass && sprites.himGradGrass.complete && sprites.himGradGrass.naturalWidth > 0
        ? sprites.himGradGrass
        : sprites.mytRealGrass;
    if (grImg && grImg.complete && grImg.naturalWidth > 0) {
      const gw = grImg.naturalWidth;
      const gh = grImg.naturalHeight;
      if (gw >= canvasW) {
        const srcX = Math.max(0, Math.min(gw - canvasW, Math.round(camX)));
        ctx.drawImage(grImg, srcX, 0, canvasW, gh, 0, 338, canvasW, canvasH - 338);
      } else {
        ctx.drawImage(grImg, 0, 338, canvasW, canvasH - 338);
      }
    } else {
      ctx.fillStyle = isHimGrad ? "#6cb721" : "#56a422";
      ctx.fillRect(0, 338, canvasW, canvasH - 338);
    }
  }

  function drawAeroLounger(ctx, sx, y, colorScheme = "blue", flip = false) {
    ctx.save();
    ctx.translate(sx, y);
    if (flip) ctx.scale(-1, 1);
    ctx.fillStyle = "rgba(18, 52, 16, 0.30)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const cMain = colorScheme === "lime" ? "#84cc16" : "#38bdf8";
    const cLight = colorScheme === "lime" ? "#d9f99d" : "#bae6fd";
    const cDark = colorScheme === "lime" ? "#4d7c0f" : "#0284c7";
    ctx.strokeStyle = cDark;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-26, -2);
    ctx.lineTo(14, -4);
    ctx.lineTo(28, -22);
    ctx.stroke();
    ctx.strokeStyle = cMain;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, -3);
    ctx.lineTo(14, -5);
    ctx.lineTo(27, -21);
    ctx.stroke();
    ctx.strokeStyle = cLight;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.lineTo(12, -6);
    ctx.stroke();
    ctx.restore();
  }

  function drawChemDispenserBottle(ctx, sx, y, colA, colB, h = 92) {
    ctx.save();
    ctx.fillStyle = "rgba(18, 52, 16, 0.30)";
    ctx.beginPath();
    ctx.ellipse(sx, y + 3, h * 0.28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const w = Math.round(h * 0.44);
    const g = ctx.createLinearGradient(sx - w / 2, y - h, sx + w / 2, y);
    g.addColorStop(0, colA);
    g.addColorStop(1, colB);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(sx - w / 2, y - h * 0.78, w, h * 0.78, [w * 0.45, w * 0.45, 8, 8]);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Pump neck & nozzle
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(sx - 6, y - h * 0.90, 12, h * 0.14);
    ctx.beginPath();
    ctx.roundRect(sx - 7, y - h * 0.96, 20, 6, 3);
    ctx.fill();

    // Glossy water droplet badge on front
    ctx.fillStyle = "rgba(186, 230, 253, 0.88)";
    ctx.beginPath();
    ctx.moveTo(sx, y - h * 0.56);
    ctx.quadraticCurveTo(sx + w * 0.26, y - h * 0.34, sx, y - h * 0.24);
    ctx.quadraticCurveTo(sx - w * 0.26, y - h * 0.34, sx, y - h * 0.56);
    ctx.fill();
    ctx.restore();
  }

  function drawGlassCapsuleTable(ctx, sx, y) {
    ctx.save();
    ctx.fillStyle = "rgba(18, 52, 16, 0.28)";
    ctx.beginPath();
    ctx.ellipse(sx, y + 3, 28, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(56, 189, 248, 0.62)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx - 24, y - 18, 48, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(sx - 20, y - 4, 4, 6);
    ctx.fillRect(sx + 16, y - 4, 4, 6);
    ctx.restore();
  }

  function drawAeroWashingMachine(ctx, sx, y, t, active) {
    ctx.save();
    // Soft shadow
    ctx.fillStyle = "rgba(15, 42, 18, 0.30)";
    ctx.beginPath();
    ctx.ellipse(sx, y + 4, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    const w = 78;
    const h = 104;
    const topY = y - h;
    // Glossy white & aqua Frutiger Aero cabinet
    const bodyG = ctx.createLinearGradient(sx - w / 2, topY, sx + w / 2, y);
    bodyG.addColorStop(0, "#ffffff");
    bodyG.addColorStop(0.55, "#e0f2fe");
    bodyG.addColorStop(1, "#bae6fd");
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.roundRect(sx - w / 2, topY, w, h, 11);
    ctx.fill();
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Top control strip & glossy reflection
    ctx.fillStyle = "rgba(14, 165, 233, 0.18)";
    ctx.beginPath();
    ctx.roundRect(sx - w / 2 + 4, topY + 4, w - 8, 22, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.fillRect(sx - w / 2 + 6, topY + 5, w - 12, 6);

    // Detergent drawer & digital status LED
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(sx - w / 2 + 8, topY + 9, 24, 12, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? "#22c55e" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(sx + 16, topY + 15, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.arc(sx + 27, topY + 15, 3, 0, Math.PI * 2);
    ctx.fill();

    // Circular glass porthole drum
    const cx = sx;
    const cy = y - 42;
    const r = 26;
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const drumG = ctx.createRadialGradient(cx - 5, cy - 6, 3, cx, cy, r);
    drumG.addColorStop(0, "#bae6fd");
    drumG.addColorStop(0.6, "#38bdf8");
    drumG.addColorStop(1, "#0369a1");
    ctx.fillStyle = drumG;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Swirling soap foam & spinning drum paddles
    const spinSpeed = active ? 8.5 : 1.6;
    const ang = t * spinSpeed;
    for (let k = 0; k < 6; k++) {
      const a = ang + (k * Math.PI * 2) / 6;
      const dist = 10 + Math.sin(t * 3 + k) * 5;
      const bx = cx + Math.cos(a) * dist;
      const by = cy + Math.sin(a) * dist;
      ctx.fillStyle = k % 2 === 0 ? "rgba(255, 255, 255, 0.78)" : "rgba(224, 242, 254, 0.55)";
      ctx.beginPath();
      ctx.arc(bx, by, 5 + (k % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Gloss glass arc
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - 9, 16, 8, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawLaundryBathtub(ctx, sx, y, tub, sprites, t, idx) {
    ctx.save();
    // Shadow
    ctx.fillStyle = "rgba(15, 42, 18, 0.30)";
    ctx.beginPath();
    ctx.ellipse(sx, y + 6, 68, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chrome faucet & showerhead behind tub rim
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx - 44, y - 42);
    ctx.lineTo(sx - 44, y - 64);
    ctx.quadraticCurveTo(sx - 44, y - 78, sx - 28, y - 72);
    ctx.stroke();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Tub interior water & foam (visible at top rim)
    ctx.fillStyle = tub.done ? "#6ee7b7" : tub.occupant ? "#7dd3fc" : "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(sx, y - 40, 56, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // If a Gryazen is inside washing, draw him bobbing in soap bubbles!
    if (tub.occupant) {
      const occ = tub.occupant;
      const gImg =
        occ.kind === "big"
          ? sprites.gryazenBig
          : (sprites.gryazny && sprites.gryazny[occ.variant % sprites.gryazny.length]);
      if (gImg && gImg.complete && gImg.naturalWidth > 0) {
        const gh = occ.kind === "big" ? 78 : 66;
        const gw = (gImg.naturalWidth / gImg.naturalHeight) * gh;
        const bob = Math.sin(t * 7 + idx) * 2.5;
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx - 56, y - 115, 112, 82);
        ctx.clip();
        ctx.drawImage(gImg, sx - gw / 2, y - 34 - gh * 0.72 + bob, gw, gh);
        ctx.restore();
      }
      // Bubbling foam puffs across tub surface
      for (let b = 0; b < 7; b++) {
        const bx = sx - 42 + b * 14 + Math.sin(t * 4 + b * 1.3) * 3;
        const by = y - 41 + Math.cos(t * 5 + b) * 3;
        ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
        ctx.beginPath();
        ctx.arc(bx, by, 7 + (b % 3) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Glossy white Frutiger Aero porcelain tub shell (covers bottom half of occupant!)
    const tubG = ctx.createLinearGradient(sx, y - 44, sx, y + 4);
    tubG.addColorStop(0, "#ffffff");
    tubG.addColorStop(0.45, "#e0f2fe");
    tubG.addColorStop(1, "#bae6fd");
    ctx.fillStyle = tubG;
    ctx.beginPath();
    ctx.moveTo(sx - 60, y - 40);
    ctx.lineTo(sx + 60, y - 40);
    ctx.quadraticCurveTo(sx + 56, y + 2, sx + 32, y + 2);
    ctx.lineTo(sx - 32, y + 2);
    ctx.quadraticCurveTo(sx - 56, y + 2, sx - 60, y - 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Upper rim highlight
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx - 58, y - 38);
    ctx.lineTo(sx + 58, y - 38);
    ctx.stroke();

    // Status pill / timer bar above tub
    if (tub.occupant) {
      if (tub.done) {
        drawGlassSign(ctx, sx, y - 122, `✨ ОТМЫТ! +${tub.occupant.reward} $F (E)`, null, "#10b981");
      } else {
        const rem = Math.max(0, tub.timer);
        const prog = Math.max(0, Math.min(1, 1 - rem / (tub.dur || 15)));
        ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
        ctx.beginPath();
        ctx.roundRect(sx - 54, y - 124, 108, 28, 8);
        ctx.fill();
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(sx - 46, y - 106, 92, 6);
        ctx.fillStyle = "#10b981";
        ctx.fillRect(sx - 46, y - 106, 92 * prog, 6);
        ctx.fillStyle = "#0369a1";
        ctx.font = "900 10px Tahoma, Arial";
        ctx.textAlign = "center";
        ctx.fillText(`🫧 МОЙКА: ${rem.toFixed(1)}с`, sx, y - 111);
      }
    } else {
      drawGlassSign(ctx, sx, y - 82, `🛁 ВАННА №${idx + 1} (E)`, null, "#38bdf8");
    }
    ctx.restore();
  }

  function drawPoolAeroBar(ctx, camX, canvasW, sprites, t) {
    const bx = 2160 - camX;
    if (bx < -320 || bx > canvasW + 320) return;
    const groundY = 440; // Sits naturally on green meadow right behind pool rim (437)
    ctx.save();

    if (sprites.aeroBar && sprites.aeroBar.complete && sprites.aeroBar.naturalWidth > 0) {
      const drawW = 470;
      const drawH = (sprites.aeroBar.naturalHeight / sprites.aeroBar.naturalWidth) * drawW;
      const leftX = bx - drawW / 2;
      const topY = groundY - drawH;
      const scale = drawW / 860;

      // Soft ambient meadow shadow beneath bar base
      const shG = ctx.createRadialGradient(bx, groundY - 1, 20, bx, groundY - 1, drawW * 0.48);
      shG.addColorStop(0, "rgba(12, 36, 12, 0.42)");
      shG.addColorStop(0.7, "rgba(12, 36, 12, 0.18)");
      shG.addColorStop(1, "rgba(12, 36, 12, 0)");
      ctx.fillStyle = shG;
      ctx.beginPath();
      ctx.ellipse(bx, groundY, drawW * 0.48, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // 1. Rear & canopy layer of redesigned Frutiger Aero bar pavilion
      ctx.drawImage(sprites.aeroBar, leftX, topY, drawW, drawH);

      // 2. Bartender standing behind the illuminated front glass counter
      if (sprites.barBarmen && sprites.barBarmen.complete && sprites.barBarmen.naturalWidth > 0) {
        const bmH = 160 * scale;
        const bmW = (sprites.barBarmen.naturalWidth / sprites.barBarmen.naturalHeight) * bmH;
        const bob = Math.sin(t * 2.8) * 2.2;
        ctx.drawImage(
          sprites.barBarmen,
          bx - bmW / 2,
          topY + 356 * scale - bmH + bob,
          bmW,
          bmH
        );
      }

      // 3. Front glossy glass tabletop & glowing acrylic counter overlapping bartender bottom
      if (sprites.aeroBarFront && sprites.aeroBarFront.complete && sprites.aeroBarFront.naturalWidth > 0) {
        ctx.drawImage(sprites.aeroBarFront, leftX, topY, drawW, drawH);
      }

      // Subtle living cyan LED sheen sweeping across acrylic front panel
      const sheenX = leftX + drawW * 0.15 + ((Math.sin(t * 1.4) + 1) * 0.5) * drawW * 0.55;
      const sheenG = ctx.createRadialGradient(sheenX, groundY - 28 * scale, 4, sheenX, groundY - 28 * scale, 65 * scale);
      sheenG.addColorStop(0, "rgba(125, 211, 252, 0.24)");
      sheenG.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = sheenG;
      ctx.fillRect(leftX + 55 * scale, groundY - 68 * scale, drawW - 110 * scale, 56 * scale);

      drawGlassSign(ctx, bx, topY - 22, "🍹 АЭРО-БАР «МЫТИЩИ» (E)", "Коктейли • Хилы • Свежесть", "#0ea5e9");
      ctx.restore();
      return;
    }

    // Fallback while sprite finishes loading
    const baseY = 444;
    ctx.fillStyle = "rgba(18, 52, 16, 0.28)";
    ctx.beginPath();
    ctx.ellipse(bx, baseY + 4, 155, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGlassSign(ctx, bx, baseY - 220, "🍹 АЭРО-БАР «МЫТИЩИ» (E)", "Коктейли • Хилы • Свежесть", "#0ea5e9");
    ctx.restore();
  }

  function drawLaundryStation(ctx, camX, baseY, tubs, sprites, t) {
    const stnLeftWorld = 2810;
    const stnW = 900;
    const sx = stnLeftWorld - camX;
    if (sx > 1400 || sx + stnW < -140) return;

    const stnImg = sprites.laundryStation;
    if (!stnImg || !stnImg.complete || stnImg.naturalWidth <= 0) {
      if (tubs) {
        tubs.forEach((tb, idx) => drawLaundryBathtub(ctx, tb.x - camX, tb.y, tb, sprites, t, idx));
      }
      return;
    }

    const stnH = (stnImg.naturalHeight / stnImg.naturalWidth) * stnW;
    const topY = baseY - stnH;
    const s = stnW / 1040;

    ctx.save();
    // Contact shadow & glossy tile floor reflection directly below station plinth
    const shG = ctx.createLinearGradient(0, baseY - 4, 0, baseY + 22);
    shG.addColorStop(0, "rgba(15, 42, 68, 0.36)");
    shG.addColorStop(0.45, "rgba(14, 165, 233, 0.16)");
    shG.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.roundRect(sx + 18 * s, baseY - 3, stnW - 36 * s, 22, 10);
    ctx.fill();

    // Base realistic 3D Frutiger Aero station sprite
    ctx.drawImage(stnImg, sx, topY, stnW, stnH);

    // Animate 3 glass washing bathtubs & render washing Gryazny inside water!
    const tubOrigXs = [141, 332, 521];
    const anyWashing = tubs && tubs.some((tb) => tb.washing && !tb.done);

    if (tubs) {
      for (let idx = 0; idx < tubs.length; idx++) {
        const tub = tubs[idx];
        const origX = tubOrigXs[idx] !== undefined ? tubOrigXs[idx] : 141 + idx * 190;
        const bx = sx + origX * s;
        const bowlW = 126 * s;
        const waterTopY = topY + 240 * s;
        const bowlBotY = topY + 294 * s;

        if (tub.occupant) {
          const occ = tub.occupant;
          const gImg =
            occ.kind === "big"
              ? sprites.gryazenBig
              : (sprites.gryazny && sprites.gryazny[occ.variant % sprites.gryazny.length]);

          ctx.save();
          // Clip strictly inside the transparent U-shaped glass basin
          ctx.beginPath();
          ctx.roundRect(
            bx - bowlW / 2,
            topY + 206 * s,
            bowlW,
            bowlBotY - (topY + 206 * s),
            [4, 4, 24 * s, 24 * s]
          );
          ctx.clip();

          if (gImg && gImg.complete && gImg.naturalWidth > 0) {
            const gh = (occ.kind === "big" ? 86 : 74) * s;
            const gw = (gImg.naturalWidth / gImg.naturalHeight) * gh;
            const bob = Math.sin(t * 7.2 + idx * 1.4) * 2.6;
            const tilt = Math.sin(t * 4.5 + idx) * 0.045;
            ctx.save();
            ctx.translate(bx, bowlBotY - gh * 0.36 + bob);
            ctx.rotate(tilt);
            ctx.drawImage(gImg, -gw / 2, -gh * 0.65, gw, gh);
            ctx.restore();
          }

          // Translucent front aqua water glaze over submerged Gryazen inside glass tub
          const waterG = ctx.createLinearGradient(0, waterTopY, 0, bowlBotY);
          waterG.addColorStop(0, "rgba(56, 189, 248, 0.24)");
          waterG.addColorStop(1, "rgba(14, 165, 233, 0.42)");
          ctx.fillStyle = waterG;
          ctx.fillRect(bx - bowlW / 2, waterTopY, bowlW, bowlBotY - waterTopY);

          // Bubbling foam line across water surface
          for (let b = 0; b < 8; b++) {
            const fx = bx - bowlW * 0.42 + b * (bowlW * 0.12) + Math.sin(t * 4.4 + b * 1.2) * 2.5;
            const fy = waterTopY + Math.cos(t * 5.2 + b) * 2.2;
            ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
            ctx.beginPath();
            ctx.arc(fx, fy, (5.5 + (b % 3) * 1.8) * s, 0, Math.PI * 2);
            ctx.fill();
          }

          // Front glass sheen reflection
          ctx.fillStyle = "rgba(255, 255, 255, 0.20)";
          ctx.beginPath();
          ctx.moveTo(bx - bowlW * 0.42, topY + 214 * s);
          ctx.lineTo(bx - bowlW * 0.12, topY + 214 * s);
          ctx.lineTo(bx - bowlW * 0.32, bowlBotY);
          ctx.lineTo(bx - bowlW * 0.46, bowlBotY);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Timer / Done pill cleanly floating above faucet without blocking dispensers
          const uiY = topY + 186 * s;
          if (tub.done) {
            drawGlassSign(ctx, bx, uiY, `✨ ОТМЫТ! +${occ.reward} $F (E)`, null, "#10b981");
          } else {
            const rem = Math.max(0, tub.timer);
            const prog = Math.max(0, Math.min(1, 1 - rem / (tub.dur || 15)));
            ctx.save();
            ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
            ctx.beginPath();
            ctx.roundRect(bx - 52, uiY - 14, 104, 28, 8);
            ctx.fill();
            ctx.strokeStyle = "#0284c7";
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.fillStyle = "#e0f2fe";
            ctx.fillRect(bx - 44, uiY + 4, 88, 5);
            ctx.fillStyle = "#10b981";
            ctx.fillRect(bx - 44, uiY + 4, 88 * prog, 5);
            ctx.fillStyle = "#0369a1";
            ctx.font = "900 10px Tahoma, Arial";
            ctx.textAlign = "center";
            ctx.fillText(`🫧 МОЙКА: ${rem.toFixed(1)}с`, bx, uiY - 1);
            ctx.restore();
          }
        } else {
          // Gentle water sparkle inside idle tub + compact glass badge
          ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
          const spX = bx + Math.sin(t * 2.1 + idx * 2) * 26 * s;
          ctx.beginPath();
          ctx.ellipse(spX, waterTopY + 3 * s, 9 * s, 2.2 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          drawGlassSign(ctx, bx, topY + 206 * s, `🛁 ВАННА №${idx + 1} (E)`, null, "#38bdf8");
        }
      }
    }

    // Animate 2 spinning Frutiger Aero washing machine drums & LED controls inside the station doors!
    const drumSpecs = [
      { cx: 740, cy: 323, rx: 43, ry: 45, ledX: 786 },
      { cx: 908, cy: 325, rx: 40, ry: 44, ledX: 954 },
    ];
    for (let dIdx = 0; dIdx < drumSpecs.length; dIdx++) {
      const dr = drumSpecs[dIdx];
      const dcx = sx + dr.cx * s;
      const dcy = topY + dr.cy * s;
      const drx = dr.rx * s;
      const dry = dr.ry * s;
      const spinSpeed = anyWashing ? 9.6 : 2.8;
      const angle = t * spinSpeed + dIdx * 1.3;

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(dcx, dcy, drx, dry, 0, 0, Math.PI * 2);
      ctx.clip();

      // Tinted spinning water wash inside chrome drum (semi-transparent so real metal drum depth shows through!)
      const washG = ctx.createRadialGradient(dcx, dcy, drx * 0.1, dcx, dcy, drx);
      washG.addColorStop(0, "rgba(186, 230, 253, 0.22)");
      washG.addColorStop(0.75, anyWashing ? "rgba(14, 165, 233, 0.42)" : "rgba(56, 189, 248, 0.26)");
      washG.addColorStop(1, "rgba(2, 132, 199, 0.36)");
      ctx.fillStyle = washG;
      ctx.fillRect(dcx - drx - 2, dcy - dry - 2, drx * 2 + 4, dry * 2 + 4);

      // Rotating 3 drum agitator paddles & swirling foam trail
      for (let arm = 0; arm < 3; arm++) {
        const a = angle + (arm * Math.PI * 2) / 3;
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        const lx = dcx + cosA * drx * 0.78;
        const ly = dcy + sinA * dry * 0.78;

        ctx.strokeStyle = "rgba(255, 255, 255, 0.68)";
        ctx.lineWidth = Math.max(2, 3.6 * s);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(dcx + cosA * drx * 0.14, dcy + sinA * dry * 0.14);
        ctx.lineTo(lx, ly);
        ctx.stroke();

        // White suds / soap foam puffs spinning around rim
        const fx = dcx + Math.cos(a + 0.35) * drx * 0.56;
        const fy = dcy + Math.sin(a + 0.35) * dry * 0.56;
        ctx.fillStyle = anyWashing ? "rgba(255, 255, 255, 0.82)" : "rgba(240, 249, 255, 0.54)";
        ctx.beginPath();
        ctx.arc(fx, fy, (anyWashing ? 9.5 : 6.5) * s, 0, Math.PI * 2);
        ctx.fill();

        const fx2 = dcx + Math.cos(a - 0.4) * drx * 0.38;
        const fy2 = dcy + Math.sin(a - 0.4) * dry * 0.38;
        ctx.fillStyle = "rgba(224, 242, 254, 0.62)";
        ctx.beginPath();
        ctx.arc(fx2, fy2, 5.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stationary convex glass door highlight so glass stays realistic above spin
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.beginPath();
      ctx.ellipse(dcx - drx * 0.25, dcy - dry * 0.36, drx * 0.58, dry * 0.22, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Pulsing LED indicator glow on control panel
      const pulse = 0.55 + Math.sin(t * (anyWashing ? 8 : 2.5) + dIdx * 1.4) * 0.45;
      ctx.fillStyle = anyWashing
        ? `rgba(52, 211, 153, ${0.35 + pulse * 0.55})`
        : `rgba(56, 189, 248, ${0.28 + pulse * 0.35})`;
      ctx.beginPath();
      ctx.arc(sx + dr.ledX * s, topY + 245 * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawGranitsaBackdrop(ctx, camX, canvasW, canvasH, zone, sprites, t) {
    // 1. Sky transitions smoothly from bright Frutiger Aero blue (left) to murky dirty dorm smog (right)
    const sky = ctx.createLinearGradient(0, 0, 0, 380);
    sky.addColorStop(0, "#1d5fa3");
    sky.addColorStop(0.55, "#4c89b5");
    sky.addColorStop(1, "#a7c3cf");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvasW, 380);

    // Dirty industrial smog veil increasing toward right side of Granitsa
    const rightFactor = Math.max(0, Math.min(1, (camX + canvasW * 0.5) / zone.width));
    ctx.fillStyle = `rgba(38, 42, 34, ${0.15 + rightFactor * 0.56})`;
    ctx.fillRect(0, 0, canvasW, 380);

    // Ground: Frutiger grass on left blending into muddy dirty ground on right
    const grImg = sprites.himGradGrass && sprites.himGradGrass.complete && sprites.himGradGrass.naturalWidth > 0
      ? sprites.himGradGrass
      : sprites.mytRealGrass;
    if (grImg && grImg.complete && grImg.naturalWidth > 0) {
      const gw = grImg.naturalWidth;
      const gh = grImg.naturalHeight;
      const srcX = Math.max(0, Math.min(Math.max(0, gw - canvasW), Math.round(camX)));
      ctx.drawImage(grImg, srcX, 0, Math.min(canvasW, gw), gh, 0, 338, canvasW, canvasH - 338);
    } else {
      ctx.fillStyle = "#56a422";
      ctx.fillRect(0, 338, canvasW, canvasH - 338);
    }

    // Muddy dirt overlay starting after border gate (x = 460..2800)
    const mudStart = Math.max(0, 380 - camX);
    if (mudStart < canvasW) {
      const mudG = ctx.createLinearGradient(360 - camX, 0, 1280 - camX, 0);
      mudG.addColorStop(0, "rgba(74, 58, 38, 0)");
      mudG.addColorStop(0.45, "rgba(74, 55, 34, 0.72)");
      mudG.addColorStop(1, "rgba(56, 42, 27, 0.94)");
      ctx.fillStyle = mudG;
      ctx.fillRect(0, 338, canvasW, canvasH - 338);
    }

    // Mud puddles scattered along the border zone
    for (const mp of [
      { x: 760, y: 500, rx: 95, ry: 26 },
      { x: 1180, y: 590, rx: 120, ry: 32 },
      { x: 1580, y: 485, rx: 105, ry: 28 },
      { x: 2040, y: 575, rx: 130, ry: 34 },
      { x: 2420, y: 505, rx: 95, ry: 24 },
    ]) {
      const px = mp.x - camX;
      if (px < -160 || px > canvasW + 160) continue;
      const pg = ctx.createRadialGradient(px, mp.y, 10, px, mp.y, mp.rx);
      pg.addColorStop(0, "rgba(41, 29, 17, 0.88)");
      pg.addColorStop(0.7, "rgba(68, 49, 29, 0.78)");
      pg.addColorStop(1, "rgba(68, 49, 29, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(px, mp.y, mp.rx, mp.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Border chain-link / concrete fence along back edge (x = 460..2750)
    const segW = 90;
    for (let wx = 460; wx < zone.width; wx += segW) {
      const sx = wx - camX;
      if (sx + segW < -20 || sx > canvasW + 20) continue;
      ctx.fillStyle = "#3f3a34";
      ctx.fillRect(sx, 240, segW - 2, 118);
      ctx.strokeStyle = "#24201b";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, 240, segW - 2, 118);
      // Mud splatters on border wall
      ctx.fillStyle = "rgba(48, 35, 22, 0.65)";
      ctx.fillRect(sx + 10, 326, segW - 22, 28);
      // Coiled barbed wire
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.4;
      for (let bx = sx + 8; bx < sx + segW - 6; bx += 16) {
        ctx.beginPath();
        ctx.ellipse(bx, 228, 9, 11, 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Striped Border Checkpoint Pillar & Warning Sign at x = 420
    const postX = 420 - camX;
    if (postX > -220 && postX < canvasW + 220) {
      for (let s = 0; s < 6; s++) {
        ctx.fillStyle = s % 2 === 0 ? "#22c55e" : "#dc2626";
        ctx.fillRect(postX - 10, 210 + s * 28, 20, 28);
      }
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.strokeRect(postX - 10, 210, 20, 168);

      // Raised striped barrier arm
      ctx.save();
      ctx.translate(postX, 275);
      ctx.rotate(-0.22);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, -6, 128, 12);
      ctx.fillStyle = "#ef4444";
      for (let k = 0; k < 4; k++) ctx.fillRect(14 + k * 30, -6, 14, 12);
      ctx.restore();

      drawGlassSign(ctx, postX + 40, 154, "🚧 ГРАНИЦА • ЗОНА ГРЯЗНЕЙ", "Лови их в Чистолов и неси в Хим град!", "#f59e0b");
    }
  }

  function drawHimGradBackdrop(ctx, camX, canvasW, canvasH, zone, sprites, t) {
    // 1. Sky backdrop + Photo 2 grass drawn first, then blended alpha-feathered Photo 2 horizon over grass for zero seam!
    const sky = ctx.createLinearGradient(0, 0, 0, 405);
    sky.addColorStop(0, "#1d70b8");
    sky.addColorStop(0.55, "#4fa6e8");
    sky.addColorStop(1, "#cce8fa");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvasW, 405);

    drawWholeMeadowGrass(ctx, camX, canvasW, canvasH, zone, sprites);
    drawWrapTiledHorizon(ctx, sprites.himGradBg, camX * 0.42, canvasW, 364, 1.0);

    // 3. Decorative Chim Grad loungers & detergent bottles above canal along lawn
    for (const dec of [
      { type: "lounger", x: 340, y: 416, c: "lime", flip: false },
      { type: "bottle", x: 520, y: 422, a: "#38bdf8", b: "#0284c7", h: 78 },
      { type: "lounger", x: 890, y: 418, c: "blue", flip: true },
      { type: "bottle", x: 1210, y: 420, a: "#a3e635", b: "#65a30d", h: 86 },
      { type: "lounger", x: 1510, y: 416, c: "lime", flip: false },
      { type: "bottle", x: 1850, y: 424, a: "#e0f2fe", b: "#0ea5e9", h: 82 },
    ]) {
      const sx = dec.x - camX;
      if (sx < -90 || sx > canvasW + 90) continue;
      if (dec.type === "lounger") drawAeroLounger(ctx, sx, dec.y, dec.c, dec.flip);
      else drawChemDispenserBottle(ctx, sx, dec.y, dec.a, dec.b, dec.h);
    }

    // 4. Winding white-rimmed Frutiger Aero lazy-river canal across the left-mid grass (world x: 170..1920)
    const startWx = Math.max(170, Math.floor((camX - 40) / 16) * 16);
    const endWx = Math.min(1920, Math.ceil((camX + canvasW + 40) / 16) * 16);
    if (endWx > startWx) {
      const pts = [];
      for (let wx = startWx; wx <= endWx; wx += 16) {
        pts.push({ x: wx - camX, y: getHimGradCanalY(wx) });
      }
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = "rgba(18, 52, 16, 0.34)";
      ctx.lineWidth = 104;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y + 7) : ctx.lineTo(pt.x, pt.y + 7)));
      ctx.stroke();

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 98;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y + 3) : ctx.lineTo(pt.x, pt.y + 3)));
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 94;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const px = pts[i].x;
        const py = pts[i].y - 38;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        ctx.lineTo(pts[i].x, pts[i].y + 38);
      }
      ctx.closePath();
      ctx.clip();

      const waterImg = sprites.mytPoolWater;
      if (waterImg && waterImg.complete && waterImg.naturalWidth > 0) {
        const tileW = 620;
        const tileH = 165;
        const drift = Math.sin(t * 0.65) * 14 + t * 18;
        const wxBase = camX - drift;
        const startTile = Math.floor(wxBase / tileW) * tileW;
        for (let wx = startTile; wx < wxBase + canvasW + tileW; wx += tileW) {
          ctx.drawImage(waterImg, wx - wxBase, 395, tileW + 2, tileH);
        }
      } else {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(0, 400, canvasW, 170);
      }

      ctx.strokeStyle = "rgba(3, 105, 161, 0.25)";
      ctx.lineWidth = 9;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y - 36) : ctx.lineTo(pt.x, pt.y - 36)));
      ctx.stroke();
      ctx.restore();
    }

    // 5. Blue glass capsule tables & foreground loungers cleanly below canal (y ~ 605..640)
    for (const fg of [
      { type: "table", x: 420, y: 618 },
      { type: "lounger", x: 740, y: 635, c: "lime", flip: false },
      { type: "table", x: 1440, y: 605 },
      { type: "lounger", x: 1820, y: 638, c: "blue", flip: true },
    ]) {
      const sx = fg.x - camX;
      if (sx < -90 || sx > canvasW + 90) continue;
      if (fg.type === "table") drawGlassCapsuleTable(ctx, sx, fg.y);
      else drawAeroLounger(ctx, sx, fg.y, fg.c, fg.flip);
    }

    // 6. Frutiger Aero Laundry Base ("Прачечная Мойдодыра") tiled terrace on sunlit meadow x: 2560..3760!
    const lLeft = 2560 - camX;
    const lRight = 3760 - camX;
    if (lRight > -80 && lLeft < canvasW + 80) {
      const lw = 1200;
      ctx.save();
      // Glossy aqua tile terrace on meadow
      ctx.fillStyle = "rgba(18, 52, 16, 0.24)";
      ctx.beginPath();
      ctx.roundRect(lLeft - 6, 434, lw + 12, 134, 22);
      ctx.fill();

      const platG = ctx.createLinearGradient(0, 428, 0, 562);
      platG.addColorStop(0, "rgba(255, 255, 255, 0.96)");
      platG.addColorStop(0.42, "rgba(224, 242, 254, 0.93)");
      platG.addColorStop(1, "rgba(186, 230, 253, 0.96)");
      ctx.fillStyle = platG;
      ctx.beginPath();
      ctx.roundRect(lLeft, 428, lw, 134, 20);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Subtle glossy tile grid lines & specular glare across floor
      ctx.strokeStyle = "rgba(14, 165, 233, 0.16)";
      ctx.lineWidth = 1.5;
      for (let tx = 2620; tx < 3720; tx += 80) {
        const sx = tx - camX;
        if (sx < 0 || sx > canvasW) continue;
        ctx.beginPath();
        ctx.moveTo(sx, 430);
        ctx.lineTo(sx, 560);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lLeft + 16, 488);
      ctx.lineTo(lLeft + lw - 16, 488);
      ctx.stroke();

      drawGlassSign(
        ctx,
        lLeft + lw / 2,
        62,
        "🫧 ПРАЧЕЧНАЯ МОЙДОДЫРА • БАЗА ОТЛОВА ГРЯЗНЕЙ",
        "3 ванны (15с мойка) • 2 стиральные машины • +20 $F обычный • +40 $F большой",
        "#0284c7"
      );
      ctx.restore();
    }

    // 7. Decorative border warning signpost near right exit to Granitsa (x = 4145)
    const signX = 4145 - camX;
    if (signX > -180 && signX < canvasW + 180) {
      ctx.save();
      ctx.fillStyle = "#64748b";
      ctx.fillRect(signX - 4, 340, 8, 92);
      drawGlassSign(ctx, signX, 298, "🚧 ПОСТ «ГРАНИЦА» →", "Поговори с Мытей!", "#f59e0b");
      ctx.restore();
    }
  }

  function drawMytishchiAeroBackdrop(ctx, camX, canvasW, canvasH, zone, sprites, t) {
    // 1. Frutiger Aero Photo 1 sky + continuous Photo 1 lawn grass + alpha-feathered Photo 1 horizon over grass (zero seam!)
    const sky = ctx.createLinearGradient(0, 0, 0, 405);
    sky.addColorStop(0, "#0b60c2");
    sky.addColorStop(0.55, "#3b9de8");
    sky.addColorStop(1, "#bae6fd");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvasW, 405);

    // Continuous manicured velvet lawn grass (3800x385, zero semi-transparent grass overlay!)
    drawWholeMeadowGrass(ctx, camX, canvasW, canvasH, zone, sprites);
    drawWrapTiledHorizon(ctx, sprites.mytRealBg, camX * 0.40, canvasW, 360, 1.0);

    // 3. Realistic swimming pool with 4th-photo crystalline turquoise caustic water + metal frame!
    const pL = Math.max(-20, 210 - camX);
    const pR = Math.min(canvasW + 20, 2750 - camX);
    if (pR > pL) {
      const pw = pR - pL;
      ctx.save();
      // Grass shadow around outer wall of pool
      ctx.fillStyle = "rgba(18, 45, 16, 0.36)";
      ctx.fillRect(pL - 10, 444, pw + 20, 128);

      // Corrugated steel outer skirt at front edge (reference 3 frame!)
      const skirtG = ctx.createLinearGradient(0, 545, 0, 566);
      skirtG.addColorStop(0, "#e2e8f0");
      skirtG.addColorStop(0.5, "#cbd5e1");
      skirtG.addColorStop(1, "#94a3b8");
      ctx.fillStyle = skirtG;
      ctx.fillRect(pL - 8, 544, pw + 16, 20);
      ctx.strokeStyle = "rgba(71, 85, 105, 0.32)";
      ctx.lineWidth = 1.5;
      for (let rx = Math.floor((camX + pL) / 14) * 14; rx < camX + pR; rx += 14) {
        const sx = rx - camX;
        ctx.beginPath();
        ctx.moveTo(sx, 546);
        ctx.lineTo(sx, 563);
        ctx.stroke();
      }

      // Crisp metal top rim around water
      const rimG = ctx.createLinearGradient(0, 437, 0, 550);
      rimG.addColorStop(0, "#f8fafc");
      rimG.addColorStop(0.5, "#e2e8f0");
      rimG.addColorStop(1, "#f1f5f9");
      ctx.fillStyle = rimG;
      ctx.fillRect(pL - 8, 437, pw + 16, 114);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.strokeRect(pL - 8, 437, pw + 16, 114);

      // Clipped water basin filled with seamless photo texture from 4th uploaded image!
      ctx.beginPath();
      ctx.rect(pL, 446, pw, 99);
      ctx.clip();

      const waterImg = sprites.mytPoolWater;
      if (waterImg && waterImg.complete && waterImg.naturalWidth > 0) {
        const tileW = 660;
        const tileH = 128;
        const drift = Math.sin(t * 0.65) * 14 + t * 14;
        const wxBase = camX - drift;
        const startTile = Math.floor(wxBase / tileW) * tileW;
        for (let wx = startTile; wx < wxBase + canvasW + tileW; wx += tileW) {
          const sx = wx - wxBase;
          const bobY = Math.sin(t * 1.8 + wx * 0.01) * 2.5;
          ctx.drawImage(waterImg, sx, 434 + bobY, tileW + 2, tileH);
        }
      } else {
        ctx.fillStyle = "#0ea5e9";
        ctx.fillRect(pL, 446, pw, 99);
      }

      // Inner top rim water shadow + bright sunlight shimmer strip
      ctx.fillStyle = "rgba(3, 55, 110, 0.30)";
      ctx.fillRect(pL, 446, pw, 8);
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.fillRect(pL, 539, pw, 4);
      ctx.restore();

      // Chrome pool ladders along the rim (just like reference 3!)
      for (const lxWorld of [465, 1180, 1900, 2520]) {
        const lxs = lxWorld - camX;
        if (lxs > -40 && lxs < canvasW + 40) {
          drawPoolChromeLadder(ctx, lxs, 445);
        }
      }
    }

    // 5. Realistic concrete porch & doorway to Dormitory ("ОБЩАГА") at x=3420
    const dx = 3420 - camX;
    if (dx > -130 && dx < canvasW + 130) {
      ctx.save();
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(dx - 44, 326, 88, 102);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.strokeRect(dx - 44, 326, 88, 102);
      ctx.fillStyle = "#334155";
      ctx.fillRect(dx - 30, 338, 60, 88);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(dx - 38, 304, 76, 20);
      ctx.strokeRect(dx - 38, 304, 76, 20);
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 10px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText("ОБЩАГА (E)", dx, 318);
      ctx.restore();
    }

    // 6. Frutiger Aero Aqua Bar next to the pool at x=2160
    drawPoolAeroBar(ctx, camX, canvasW, sprites, t);
  }

  window.MurinoEffects = {
    FLAVOR_META,
    getFlavorMeta,
    getTintedPuddle,
    drawBloodScreenOverlay,
    spawnSlash,
    spawnHitSparks,
    spawnSodaSpray,
    spawnPuddleBubble,
    spawnLaserChargeParticle,
    spawnMuzzleFlash,
    spawnShellCasing,
    clearAll,
    update,
    drawWorld,
    drawLitFactoryBackdrop,
    drawDetailedLamp,
    drawDetailedBench,
    drawDetailedPlayground,
    drawDormYardBackdrop,
    drawArmyBaseBackdrop,
    drawDormInteriorBackdrop,
    drawArmyBarracksBackdrop,
    drawMytishchiAeroBackdrop,
    drawHimGradBackdrop,
    drawGranitsaBackdrop,
    drawAeroWashingMachine,
    drawLaundryBathtub,
    drawLaundryStation,
    getHimGradCanalY,
  };
})();
