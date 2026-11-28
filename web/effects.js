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
  };
})();
