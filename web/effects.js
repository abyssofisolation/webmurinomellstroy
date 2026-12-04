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

  function drawDormInteriorBackdrop(ctx, camX, canvasW, zone, npcAlphas) {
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
      const zinaAlpha = npcAlphas && typeof npcAlphas.dorm === "number" ? npcAlphas.dorm : 1;
      if (zinaAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = zinaAlpha;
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
        ctx.restore();
      }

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

  function drawArmyBarracksBackdrop(ctx, camX, canvasW, npcAlphas, sprites, milkState) {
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

    // Special Barracks Door with tram controller lever handle (x = 1090, visible ONLY while Milk Quest active)
    const cxDoor = 1090 - camX;
    if (cxDoor > -140 && cxDoor < canvasW + 140) {
      const taken = Boolean(milkState && milkState.parts && milkState.parts.controller);
      const questOn = Boolean(milkState && milkState.stage === "active" && !taken);
      const doorImg = sprites && sprites.questControllerDoor;
      if (questOn && doorImg && doorImg.complete && doorImg.naturalWidth > 0) {
        ctx.drawImage(doorImg, cxDoor - 58, 174, 116, 202);
      } else {
        ctx.fillStyle = "#2d3b2b";
        ctx.fillRect(cxDoor - 52, 178, 104, 198);
        ctx.strokeStyle = "#1a2419";
        ctx.lineWidth = 4;
        ctx.strokeRect(cxDoor - 52, 178, 104, 198);
        ctx.fillStyle = taken ? "#fbbf24" : "#94a3b8";
        ctx.beginPath();
        ctx.arc(cxDoor + 34, 276, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (questOn) {
        ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
        ctx.fillRect(cxDoor - 98, 142, 196, 22);
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cxDoor - 98, 142, 196, 22);
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 11px Courier New";
        ctx.textAlign = "center";
        ctx.fillText("🚪 ДВЕРЬ С РУКОЯТКОЙ (E)", cxDoor, 157);
      }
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
      const praporAlpha = npcAlphas && typeof npcAlphas.prapor === "number" ? npcAlphas.prapor : 1;
      if (praporAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = praporAlpha;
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
        ctx.restore();
      }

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
        ctx.fillText(`✨ МОЙКА: ${rem.toFixed(1)}с`, sx, y - 111);
      }
    } else {
      drawGlassSign(ctx, sx, y - 82, `🛁 ВАННА №${idx + 1} (E)`, null, "#38bdf8");
    }
    ctx.restore();
  }

  function drawPoolAeroBar(ctx, camX, canvasW, sprites, t, npcAlphas) {
    const bx = 1920 - camX;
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

      // 2. Bartender standing behind the illuminated front glass counter (with smooth NPC fade!)
      const barAlpha = npcAlphas && typeof npcAlphas.bar_myt === "number" ? npcAlphas.bar_myt : 1;
      if (barAlpha > 0.01 && sprites.barBarmen && sprites.barBarmen.complete && sprites.barBarmen.naturalWidth > 0) {
        const bmH = 160 * scale;
        const bmW = (sprites.barBarmen.naturalWidth / sprites.barBarmen.naturalHeight) * bmH;
        const bob = Math.sin(t * 2.8) * 2.2;
        ctx.save();
        ctx.globalAlpha = barAlpha;
        ctx.drawImage(
          sprites.barBarmen,
          bx - bmW / 2,
          topY + 356 * scale - bmH + bob,
          bmW,
          bmH
        );
        ctx.restore();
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

  function drawIridescentBubble(ctx, bx, by, br, t, seed = 0, alphaMul = 1) {
    if (br <= 0.5 || alphaMul <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alphaMul));

    // Soft internal iridescent soap-film fill
    const shift = Math.sin(t * 2.1 + seed * 1.7) * 0.25;
    const bg = ctx.createRadialGradient(bx - br * 0.28, by - br * 0.30, br * 0.08, bx, by, br);
    bg.addColorStop(0.0, "rgba(255, 255, 255, 0.58)");
    bg.addColorStop(0.45, "rgba(207, 250, 254, 0.08)");
    bg.addColorStop(0.78, seed % 2 === 0 ? "rgba(103, 232, 249, 0.34)" : "rgba(244, 114, 182, 0.28)");
    bg.addColorStop(0.92, shift > 0 ? "rgba(192, 132, 252, 0.42)" : "rgba(56, 189, 248, 0.46)");
    bg.addColorStop(1.0, "rgba(255, 255, 255, 0.88)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rainbow rim sheen
    const rim = ctx.createLinearGradient(bx - br, by - br, bx + br, by + br);
    rim.addColorStop(0.0, "rgba(255, 255, 255, 0.92)");
    rim.addColorStop(0.35, "rgba(56, 189, 248, 0.72)");
    rim.addColorStop(0.68, "rgba(244, 114, 182, 0.62)");
    rim.addColorStop(1.0, "rgba(167, 243, 208, 0.85)");
    ctx.strokeStyle = rim;
    ctx.lineWidth = Math.max(1.1, br * 0.085);
    ctx.stroke();

    // Upper-left Frutiger Aero specular crescent highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = Math.max(1.2, br * 0.12);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(bx, by, br * 0.72, Math.PI * 1.12, Math.PI * 1.46);
    ctx.stroke();

    // Tiny lower-right secondary bounce highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    ctx.ellipse(bx + br * 0.36, by + br * 0.38, Math.max(1.1, br * 0.15), Math.max(0.8, br * 0.09), -0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawMytStyleSoapBubble(ctx, bx, by, br, alphaMul = 1) {
    if (br <= 0.5 || alphaMul <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alphaMul));
    const g = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, 1, bx, by, br);
    g.addColorStop(0.0, "rgba(255, 255, 255, 0.58)");
    g.addColorStop(0.55, "rgba(186, 230, 253, 0.14)");
    g.addColorStop(0.86, "rgba(125, 211, 252, 0.38)");
    g.addColorStop(1.0, "rgba(255, 255, 255, 0.75)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.82)";
    ctx.lineWidth = Math.max(1.3, br * 0.065);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = Math.max(1.1, br * 0.08);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(bx, by, br * 0.72, Math.PI * 1.14, Math.PI * 1.44);
    ctx.stroke();
    ctx.restore();
  }

  function drawLifeguardTower(ctx, camX, canvasW, sprites, t, npcAlphas) {
    const tx = 1220 - camX;
    if (tx < -280 || tx > canvasW + 280) return;
    const groundY = 428;
    ctx.save();

    const twImg = sprites.lifeguardTower;
    const drawH = 336;
    const drawW = twImg && twImg.complete && twImg.naturalWidth > 0
      ? (twImg.naturalWidth / twImg.naturalHeight) * drawH
      : 176;
    const leftX = tx - drawW / 2;
    const topY = groundY - drawH;

    // Ground & pool-rim contact shadow
    const shG = ctx.createRadialGradient(tx, groundY, 14, tx, groundY, drawW * 0.56);
    shG.addColorStop(0, "rgba(12, 36, 18, 0.44)");
    shG.addColorStop(0.7, "rgba(12, 36, 18, 0.16)");
    shG.addColorStop(1, "rgba(12, 36, 18, 0)");
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 1, drawW * 0.54, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (twImg && twImg.complete && twImg.naturalWidth > 0) {
      ctx.drawImage(twImg, leftX, topY, drawW, drawH);
    }

    // Lifeguard NPC (from uploaded photo 1) standing centered behind the translucent cyan balcony!
    const lgAlpha = npcAlphas && typeof npcAlphas.lifeguard_myt === "number" ? npcAlphas.lifeguard_myt : 1;
    if (lgAlpha > 0.01 && sprites.lifeguardMyt && sprites.lifeguardMyt.complete && sprites.lifeguardMyt.naturalWidth > 0) {
      const mh = 68;
      const mw = (sprites.lifeguardMyt.naturalWidth / sprites.lifeguardMyt.naturalHeight) * mh;
      const bob = Math.sin(t * 2.8) * 1.4;
      const bx = leftX + drawW * 0.5057;
      const by = topY + drawH * 0.5385 + bob;
      ctx.save();
      ctx.globalAlpha = lgAlpha;
      ctx.drawImage(sprites.lifeguardMyt, bx - mw / 2, by - mh, mw, mh);
      ctx.restore();
    }

    // Front translucent turquoise glass balcony railing overlapping lower lifeguard basin
    const fwImg = sprites.lifeguardTowerFront;
    if (fwImg && fwImg.complete && fwImg.naturalWidth > 0) {
      ctx.drawImage(fwImg, leftX, topY, drawW, drawH);
    }

    // Continuous silky pouring white soap-foam stream pouring straight out of the chrome nozzle mouth into pool water!
    const pourX0 = leftX + drawW * 0.786;
    const pourY0 = topY + drawH * 0.061;
    const waterHitY = 466;
    const splashX = leftX + drawW * 0.94;
    const segs = 24;

    // 1) Soft pearlescent outer mist halo along stream
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let pass = 0; pass < 3; pass++) {
      const leftPts = [];
      const rightPts = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const wobbleDamp = Math.min(1, f * 5.0);
        // Slanted spout-mouth emergence curving naturally under gravity into the pool water
        const cxPt =
          pourX0 +
          (splashX - pourX0) * Math.pow(f, 0.62) +
          Math.sin(t * 6.0 - f * 8.5) * (1.6 + f * 3.8) * wobbleDamp;
        const cyPt = pourY0 + (waterHitY - pourY0) * Math.pow(f, 1.06);
        const baseHalfW =
          pass === 0
            ? (3.4 + Math.pow(f, 1.25) * 13.0)
            : pass === 1
            ? (2.3 + Math.pow(f, 1.25) * 9.0)
            : (1.0 + Math.sin(f * Math.PI) * 2.2);
        const swell = Math.sin(t * 9.5 - f * 12.0) * (0.9 + f * 2.1) * Math.min(1, f * 4.5);
        const hw = Math.max(1.0, baseHalfW + (pass < 2 ? swell * 0.65 : swell * 0.25));
        const off = pass === 2 ? -hw * 0.85 : 0;
        leftPts.push({ x: cxPt - hw + off, y: cyPt });
        rightPts.push({ x: cxPt + hw + off, y: cyPt });
      }
      ctx.beginPath();
      leftPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      for (let i = rightPts.length - 1; i >= 0; i--) {
        ctx.lineTo(rightPts[i].x, rightPts[i].y);
      }
      ctx.closePath();

      if (pass === 0) {
        const fg0 = ctx.createLinearGradient(0, pourY0, 0, waterHitY);
        fg0.addColorStop(0.0, "rgba(224, 247, 255, 0.62)");
        fg0.addColorStop(0.45, "rgba(240, 249, 255, 0.78)");
        fg0.addColorStop(1.0, "rgba(255, 255, 255, 0.42)");
        ctx.fillStyle = fg0;
        ctx.fill();
      } else if (pass === 1) {
        const fg1 = ctx.createLinearGradient(pourX0 - 8, pourY0, splashX + 12, waterHitY);
        fg1.addColorStop(0.0, "rgba(255, 255, 255, 0.98)");
        fg1.addColorStop(0.55, "rgba(248, 252, 255, 0.94)");
        fg1.addColorStop(1.0, "rgba(232, 249, 255, 0.86)");
        ctx.fillStyle = fg1;
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.98)";
        ctx.fill();
      }
    }

    // 2) Flowing silky foam folds traveling down inside the white stream
    for (let k = 0; k < 5; k++) {
      const f = ((t * 0.95 + k * 0.2) % 1);
      const fy = pourY0 + (waterHitY - pourY0) * Math.pow(f, 1.06);
      const fx =
        pourX0 +
        (splashX - pourX0) * Math.pow(f, 0.62) +
        Math.sin(t * 6.0 - f * 8.5) * (1.6 + f * 3.8) * Math.min(1, f * 5.0);
      const rxF = (2.2 + f * 6.5) * Math.min(1, f * 4.5 + 0.15);
      const ryF = 7.0 + f * 8.0;
      const fgFold = ctx.createRadialGradient(fx - rxF * 0.25, fy - ryF * 0.2, 0.5, fx, fy, Math.max(rxF, ryF));
      fgFold.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      fgFold.addColorStop(0.6, "rgba(224, 247, 255, 0.35)");
      fgFold.addColorStop(1, "rgba(224, 247, 255, 0)");
      ctx.fillStyle = fgFold;
      ctx.beginPath();
      ctx.ellipse(fx, fy, rxF, ryF, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Overhanging upper chrome nozzle visor clipped cleanly so soap visibly pours straight out of the hollow rim
    if (twImg && twImg.complete && twImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(leftX + drawW * 0.66, topY);
      ctx.lineTo(leftX + drawW * 0.86, topY);
      ctx.lineTo(leftX + drawW * 0.835, topY + drawH * 0.051);
      ctx.lineTo(leftX + drawW * 0.790, topY + drawH * 0.055);
      ctx.lineTo(leftX + drawW * 0.745, topY + drawH * 0.078);
      ctx.lineTo(leftX + drawW * 0.66, topY + drawH * 0.082);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(twImg, leftX, topY, drawW, drawH);
      ctx.restore();
    }

    // 3) Soft airy whipped-foam cloud pillow & spreading milky froth waves on pool water (no bubbles!)
    for (let w = 0; w < 6; w++) {
      const ph = ((t * 0.42 + w * 0.166) % 1);
      const spreadX = splashX + (w % 2 === 0 ? 1 : -1) * ph * 58 + Math.sin(t * 2.2 + w) * 6;
      const spreadY = waterHitY + 1 + Math.cos(w * 1.4 + t * 1.8) * 3.5;
      const rxW = 16 + ph * 34;
      const ryW = 5.5 + ph * 6.5;
      const alW = Math.sin(ph * Math.PI) * 0.58;
      const pg = ctx.createRadialGradient(spreadX, spreadY, 2, spreadX, spreadY, rxW);
      pg.addColorStop(0.0, `rgba(255, 255, 255, ${alW})`);
      pg.addColorStop(0.55, `rgba(235, 250, 255, ${alW * 0.52})`);
      pg.addColorStop(1.0, "rgba(224, 247, 255, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(spreadX, spreadY, rxW, ryW, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Center glossy foam cushion right at stream impact
    const impactG = ctx.createRadialGradient(splashX, waterHitY - 2, 3, splashX, waterHitY, 34);
    impactG.addColorStop(0.0, "rgba(255, 255, 255, 0.94)");
    impactG.addColorStop(0.55, "rgba(240, 251, 255, 0.68)");
    impactG.addColorStop(1.0, "rgba(224, 247, 255, 0)");
    ctx.fillStyle = impactG;
    ctx.beginPath();
    ctx.ellipse(splashX, waterHitY, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft water ripple rings fading out on pool surface
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      const rp = ((t * 0.65 + rIdx * 0.5) % 1);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - rp) * 0.45})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(splashX, waterHitY + 3, 24 + rp * 48, 6 + rp * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Overhead Frutiger Aero glass sign placed in open upper-left sky so pump head & silky foam stay 100% uncovered
    if (lgAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.15, lgAlpha);
      drawGlassSign(ctx, tx - 176, Math.max(98, topY + 2), "🚨 ВЫШКА СПАСАТЕЛЯ (E)", "Спасатель • Мыльная пена в бассейн", "#ef4444");
      ctx.restore();
    } else {
      drawGlassSign(ctx, tx - 176, Math.max(98, topY + 2), "🧴 ВЫШКА-ДОЗАТОР БАССЕЙНА", "Шелковистая пена Frutiger Aero", "#0ea5e9");
    }
    ctx.restore();
  }

  function drawFoamStation(ctx, camX, canvasW, sprites, t, burstTimer = 0) {
    const fx = 2500 - camX;
    if (fx < -240 || fx > canvasW + 240) return;
    const groundY = 424;
    const isBurst = burstTimer > 0;
    ctx.save();

    const fsImg = sprites.foamStation;
    const drawH = 332;
    const drawW = fsImg && fsImg.complete && fsImg.naturalWidth > 0
      ? (fsImg.naturalWidth / fsImg.naturalHeight) * drawH
      : 146;
    const leftX = fx - drawW / 2;
    const topY = groundY - drawH;

    // Ground contact shadow + luminous cyan pool-side aura cleanly on grass above pool edge
    const shG = ctx.createRadialGradient(fx, groundY - 2, 10, fx, groundY - 2, drawW * 0.56);
    shG.addColorStop(0, "rgba(12, 42, 24, 0.42)");
    shG.addColorStop(0.65, "rgba(6, 182, 212, 0.16)");
    shG.addColorStop(1, "rgba(6, 182, 212, 0)");
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(fx, groundY - 1, drawW * 0.54, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (fsImg && fsImg.complete && fsImg.naturalWidth > 0) {
      ctx.drawImage(fsImg, leftX, topY, drawW, drawH);
    }

    // 1) Animated shimmering cyan fluid pulses & tiny rising micro-bubbles inside BOTH glass side handles & central oval capsule
    const speedMul = isBurst ? 2.5 : 1.0;
    for (const side of [-1, 1]) {
      for (let d = 0; d < 5; d++) {
        const prog = ((t * 0.50 * speedMul + d * 0.2 + (side > 0 ? 0.1 : 0)) % 1);
        const py = topY + drawH * (0.76 - prog * 0.36);
        const bulge = Math.sin(prog * Math.PI);
        const px = fx + side * drawW * (0.31 + bulge * 0.14);
        const g = ctx.createRadialGradient(px, py, 0.5, px, py, 8.5);
        g.addColorStop(0, "rgba(255, 255, 255, 0.92)");
        g.addColorStop(0.45, "rgba(34, 211, 238, 0.68)");
        g.addColorStop(1, "rgba(6, 182, 212, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Central oval cyan glass capsule micro-bubbles rising upwards
    for (let m = 0; m < 6; m++) {
      const mp = ((t * 0.42 * speedMul + m * 0.167) % 1);
      const my = topY + drawH * (0.68 - mp * 0.22);
      const mx = fx + Math.sin(t * 3.1 + m * 1.9) * (drawW * 0.06);
      const mr = 2.0 + (m % 3) * 1.1;
      drawMytStyleSoapBubble(ctx, mx, my, mr, Math.sin(mp * Math.PI) * 0.88);
    }

    // 2) Soft white foam mist shimmering right around upper foam crown
    const nozzleY = topY + drawH * 0.15;
    for (let f = 0; f < (isBurst ? 7 : 4); f++) {
      const fp = ((t * (isBurst ? 0.85 : 0.45) + f * 0.22) % 1);
      const fyy = nozzleY - fp * (isBurst ? 56 : 28);
      const fxx = fx + Math.sin(t * 2.7 + f * 1.5) * (10 + fp * 18);
      const fr = 12 + fp * 14;
      const fa = Math.sin(fp * Math.PI) * (isBurst ? 0.55 : 0.34);
      const fg = ctx.createRadialGradient(fxx, fyy, 2, fxx, fyy, fr);
      fg.addColorStop(0, `rgba(255, 255, 255, ${fa})`);
      fg.addColorStop(1, "rgba(224, 247, 255, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fxx, fyy, fr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3) Myt-style crystal soap bubbles (without Myt faces) floating smoothly upward & sideways!
    const bubCount = isBurst ? 18 : 9;
    const emitY = topY + drawH * 0.12;
    for (let b = 0; b < bubCount; b++) {
      const prog = ((t * (isBurst ? 0.44 : 0.24) + b / bubCount) % 1);
      const by = emitY - 6 - prog * (isBurst ? 225 : 165);
      const sideDir = b % 2 === 0 ? 1 : -1;
      const bx = fx + sideDir * (14 + prog * 78) + Math.sin(t * 2.0 + b * 2.1) * 14;
      const br = (13.0 + (b % 4) * 4.2 + prog * 4.5) * (isBurst ? 1.18 : 1.0);
      const fadeA = Math.min(1, prog * 4.5) * Math.min(1, (1 - prog) * 1.8);
      drawMytStyleSoapBubble(ctx, bx, by, br, fadeA);
    }

    drawGlassSign(
      ctx,
      fx,
      Math.max(92, topY - 12),
      isBurst ? "✨ ПУЗЫРЕГЕНЕРАТОР НА МАКСИМУМЕ!" : "✨ ПУЗЫРЕГЕНЕРАТОР (E)",
      "Мыльные пузыри • Бирюзовая энергия (+25 HP)",
      "#06b6d4"
    );
    ctx.restore();
  }

  function getHumanCarwashBounds(cx, sprites) {
    const baseY = 550;
    const drawW = 640;
    const cwImg = sprites.humanCarwash;
    const drawH = cwImg && cwImg.complete && cwImg.naturalWidth > 0
      ? (cwImg.naturalHeight / cwImg.naturalWidth) * drawW
      : 235;
    return { baseY, drawW, drawH, leftX: cx - drawW / 2, topY: baseY - drawH };
  }

  function drawHumanCarwash(ctx, camX, canvasW, sprites, t, washTimer = 0) {
    const cx = 3078 - camX;
    if (cx < -400 || cx > canvasW + 400) return;
    const isWashing = washTimer > 0;
    ctx.save();

    const cwImg = sprites.humanCarwash;
    const { baseY, drawW, drawH, leftX, topY } = getHumanCarwashBounds(cx, sprites);

    // Subtle ground contact shadow flush up against pool edge
    const shG = ctx.createRadialGradient(cx, baseY - 2, 28, cx, baseY - 2, drawW * 0.52);
    shG.addColorStop(0, "rgba(12, 42, 24, 0.36)");
    shG.addColorStop(0.72, "rgba(14, 165, 233, 0.14)");
    shG.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 1, drawW * 0.52, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    if (cwImg && cwImg.complete && cwImg.naturalWidth > 0) {
      ctx.drawImage(cwImg, leftX, topY, drawW, drawH);
    }

    // 4 Realistic spinning 3D blue-white cylindrical brushes inside tunnel (using sharpened brush bristles + chrome ceiling hubs!)
    const spinSpeed = isWashing ? 3.2 : 0.75; // full cylinder revolutions per sec
    const brushBays = [
      { rx: 0.258, ry: 0.66, bh: 0.44, bw: 0.088, dir: 1 },
      { rx: 0.394, ry: 0.66, bh: 0.44, bw: 0.092, dir: -1 },
      { rx: 0.598, ry: 0.66, bh: 0.44, bw: 0.092, dir: 1 },
      { rx: 0.742, ry: 0.66, bh: 0.44, bw: 0.088, dir: -1 },
    ];
    const brTex = sprites.carwashBrush;
    for (let i = 0; i < brushBays.length; i++) {
      const b = brushBays[i];
      const wobbleX = isWashing ? Math.sin(t * 7.2 + i * 1.4) * 3.5 : Math.sin(t * 2.0 + i) * 0.8;
      const bx = leftX + drawW * b.rx + wobbleX;
      const by = topY + drawH * b.ry;
      const bw = drawW * b.bw;
      const bh = drawH * b.bh;
      const x0 = bx - bw * 0.5;
      const y0 = by - bh * 0.5;

      // Overhead metallic chrome rotary hub collar & vertical drive spindle connecting cleanly to ceiling manifold
      const spindleTop = topY + drawH * 0.30;
      const spindleG = ctx.createLinearGradient(bx - 5, 0, bx + 5, 0);
      spindleG.addColorStop(0.0, "#64748b");
      spindleG.addColorStop(0.38, "#f8fafc");
      spindleG.addColorStop(0.72, "#94a3b8");
      spindleG.addColorStop(1.0, "#475569");
      ctx.fillStyle = spindleG;
      ctx.fillRect(bx - 4, spindleTop, 8, Math.max(8, y0 - spindleTop + 4));

      // Chrome ceiling rotary bearing cap
      const hubG = ctx.createLinearGradient(bx - bw * 0.32, 0, bx + bw * 0.32, 0);
      hubG.addColorStop(0.0, "#64748b");
      hubG.addColorStop(0.42, "#ffffff");
      hubG.addColorStop(1.0, "#475569");
      ctx.fillStyle = hubG;
      ctx.beginPath();
      ctx.roundRect(bx - bw * 0.28, y0 - 8, bw * 0.56, 10, 4);
      ctx.fill();
      ctx.strokeStyle = "#0ea5e9";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Chrome ceiling manifold socket
      ctx.fillStyle = hubG;
      ctx.beginPath();
      ctx.roundRect(bx - 9, spindleTop - 3, 18, 8, 3);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x0, y0, bw, bh, 12);
      ctx.clip();

      if (brTex && brTex.complete && brTex.naturalWidth > 0) {
        // Horizontal cylinder-wrap scroll for true 3D spinning motion!
        const ph = (((t * spinSpeed * b.dir + i * 0.27) % 1) + 1) % 1;
        const shiftPx = ph * bw;
        ctx.drawImage(brTex, x0 + shiftPx - bw, y0, bw + 1.5, bh);
        ctx.drawImage(brTex, x0 + shiftPx, y0, bw + 1.5, bh);
        if (shiftPx > 0) {
          ctx.drawImage(brTex, x0 + shiftPx - bw * 2, y0, bw + 1.5, bh);
        }
      } else {
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(x0, y0, bw, bh);
      }

      // Orbiting fluffy bristle highlights racing left-to-right across the spinning cylinder face
      for (let w = 0; w < 6; w++) {
        const angle = ((t * spinSpeed * 6.283 * b.dir + w * (Math.PI / 3) + i) % (Math.PI * 2));
        if (Math.cos(angle) > 0) {
          const fxPos = bx + Math.sin(angle) * (bw * 0.44);
          const wy = y0 + bh * (0.14 + (w % 3) * 0.34);
          const bandCol = w % 3 === 1 ? "rgba(255, 255, 255, 0.72)" : "rgba(14, 165, 233, 0.55)";
          ctx.fillStyle = bandCol;
          ctx.beginPath();
          ctx.ellipse(fxPos, wy, 3.2 * Math.cos(angle), bh * 0.14, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Cylindrical 3D edge shading + glossy center sheen
      const cylG = ctx.createLinearGradient(x0, 0, x0 + bw, 0);
      cylG.addColorStop(0.0, "rgba(7, 46, 82, 0.42)");
      cylG.addColorStop(0.25, "rgba(255, 255, 255, 0.12)");
      cylG.addColorStop(0.45, "rgba(255, 255, 255, 0.24)");
      cylG.addColorStop(0.78, "rgba(7, 46, 82, 0.08)");
      cylG.addColorStop(1.0, "rgba(7, 46, 82, 0.44)");
      ctx.fillStyle = cylG;
      ctx.fillRect(x0, y0, bw, bh);
      ctx.restore();

      // Fluffy outer spinning bristle tufts fluttering past cylinder edges
      if (isWashing) {
        for (let sp = 0; sp < 4; sp++) {
          const spPh = ((t * 4.5 + sp * 0.25 + i * 0.3) % 1);
          const side = (sp % 2 === 0 ? 1 : -1) * b.dir;
          const px = bx + side * (bw * 0.42 + spPh * 18);
          const py = y0 + bh * (0.2 + ((sp * 0.23) % 0.65)) + spPh * 12;
          const rF = (1 - spPh) * 5.2 + 1.2;
          ctx.fillStyle = `rgba(255, 255, 255, ${(1 - spPh) * 0.85})`;
          ctx.beginPath();
          ctx.arc(px, py, rF, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Pressurized clean water spray jets from upper overhead nozzles
    const sprayCount = isWashing ? 22 : 9;
    ctx.strokeStyle = isWashing ? "rgba(224, 247, 255, 0.82)" : "rgba(186, 230, 253, 0.40)";
    ctx.lineWidth = isWashing ? 1.9 : 1.1;
    for (let j = 0; j < sprayCount; j++) {
      const prog = ((t * (isWashing ? 2.6 : 1.1) + j / sprayCount) % 1);
      const jx = leftX + drawW * (0.22 + ((j * 0.61) % 0.60));
      const jy0 = topY + drawH * (0.26 + prog * 0.56);
      ctx.beginPath();
      ctx.moveTo(jx, jy0);
      ctx.lineTo(jx + (j % 2 === 0 ? 3.5 : -3.5), jy0 + 16);
      ctx.stroke();
    }

    // Animated sparkling pressurized water spray fans shooting upward/inward from the 3 clean chrome floor nozzles
    const floorNozzles = [0.20, 0.50, 0.82];
    const baseNozY = topY + drawH * 0.72;
    const floorPlateY = topY + drawH * 0.89;
    const jetsPerNozzle = isWashing ? 6 : 3;
    for (let nIdx = 0; nIdx < floorNozzles.length; nIdx++) {
      const nx = leftX + drawW * floorNozzles[nIdx];
      // Sleek vector chrome standpipe & base flange (replaces pixelated source cutout)
      const colW = nIdx === 1 ? 12 : 9;
      const colG = ctx.createLinearGradient(nx - colW / 2, 0, nx + colW / 2, 0);
      colG.addColorStop(0.0, "#475569");
      colG.addColorStop(0.35, "#f8fafc");
      colG.addColorStop(0.75, "#94a3b8");
      colG.addColorStop(1.0, "#334155");
      ctx.fillStyle = colG;
      ctx.beginPath();
      ctx.roundRect(nx - colW * 0.85, floorPlateY - 5, colW * 1.7, 7, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(nx - colW * 0.48, baseNozY + 2, colW * 0.96, Math.max(8, floorPlateY - baseNozY - 4), 3);
      ctx.fill();
      // Nozzle chrome-aqua head cap
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.roundRect(nx - colW * 0.62, baseNozY - 3, colW * 1.24, 7, 3);
      ctx.fill();
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      for (let f = 0; f < jetsPerNozzle; f++) {
        const sp = ((t * (isWashing ? 2.4 : 1.15) + f / jetsPerNozzle + nIdx * 0.17) % 1);
        const angle = -Math.PI * 0.5 + (f - (jetsPerNozzle - 1) * 0.5) * 0.24 + Math.sin(t * 7 + nIdx + f) * 0.04;
        const dist0 = sp * (isWashing ? 56 : 36);
        const dist1 = dist0 + (isWashing ? 14 : 9);
        const xA = nx + Math.cos(angle) * dist0;
        const yA = baseNozY + Math.sin(angle) * dist0;
        const xB = nx + Math.cos(angle) * dist1;
        const yB = baseNozY + Math.sin(angle) * dist1;
        ctx.strokeStyle = `rgba(224, 247, 255, ${(1 - sp) * (isWashing ? 0.88 : 0.48)})`;
        ctx.lineWidth = isWashing ? 1.8 : 1.15;
        ctx.beginPath();
        ctx.moveTo(xA, yA);
        ctx.lineTo(xB, yB);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawHumanCarwashFront(ctx, camX, canvasW, sprites, t, washTimer = 0) {
    const cx = 3078 - camX;
    if (cx < -400 || cx > canvasW + 400) return;
    const isWashing = washTimer > 0;
    ctx.save();

    const { drawW, drawH, leftX, topY } = getHumanCarwashBounds(cx, sprites);

    // Swirling translucent white soap-foam clouds & mist inside the glass tunnel
    const foamCount = isWashing ? 14 : 5;
    for (let f = 0; f < foamCount; f++) {
      const prog = ((t * (isWashing ? 0.95 : 0.35) + f / foamCount) % 1);
      const fx = leftX + drawW * (0.22 + ((f * 0.14 + Math.sin(t * 2.1 + f) * 0.05) % 0.58));
      const fy = topY + drawH * (0.72 + Math.cos(t * 3.1 + f) * 0.12) - prog * 28;
      const fr = (isWashing ? 22 : 13) + (f % 3) * 6;
      const fa = (1 - prog * 0.65) * (isWashing ? 0.58 : 0.28);
      const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, fr);
      fg.addColorStop(0, `rgba(255, 255, 255, ${fa})`);
      fg.addColorStop(0.65, `rgba(224, 247, 255, ${fa * 0.45})`);
      fg.addColorStop(1, "rgba(224, 247, 255, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Translucent curved front glass panels, chrome ribs, entrance arches & LED roof
    const cwFront = sprites.humanCarwashFront;
    if (cwFront && cwFront.complete && cwFront.naturalWidth > 0) {
      ctx.drawImage(cwFront, leftX, topY, drawW, drawH);
    }

    drawGlassSign(
      ctx,
      cx,
      topY - 34,
      isWashing ? "🚿 МОЙКА В ПРОЦЕССЕ • СВЕЖЕСТЬ 100%!" : "🚿 АВТОМОЙКА ДЛЯ ЛЮДЕЙ (E)",
      "Крутящиеся мочалки • Чистая вода • Пена (+100 HP)",
      "#0ea5e9"
    );
    ctx.restore();
  }

  function getShowerLiftBounds(sx, groundY, sprites) {
    const drawH = 266;
    const slImg = sprites.showerLift;
    const drawW = slImg && slImg.complete && slImg.naturalWidth > 0
      ? (slImg.naturalWidth / slImg.naturalHeight) * drawH
      : 156;
    return { groundY, drawW, drawH, leftX: sx - drawW / 2, topY: groundY - drawH };
  }

  function drawShowerLift(ctx, worldX, camX, groundY, sprites, t, liftActive = false) {
    const sx = worldX - camX;
    if (sx < -220 || sx > 1500) return;
    const { drawW, drawH, leftX, topY } = getShowerLiftBounds(sx, groundY, sprites);
    ctx.save();

    // Soft glass shadow on tiled platform
    const shG = ctx.createRadialGradient(sx, groundY + 2, 12, sx, groundY + 2, drawW * 0.62);
    shG.addColorStop(0, "rgba(8, 47, 73, 0.34)");
    shG.addColorStop(0.7, "rgba(14, 165, 233, 0.16)");
    shG.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(sx, groundY + 2, drawW * 0.58, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle elevator floor light aura
    const auraAlpha = liftActive ? 0.55 : (0.18 + Math.sin(t * 2.6) * 0.06);
    const lG = ctx.createRadialGradient(sx, groundY - 10, 4, sx, groundY - 10, drawW * 0.65);
    lG.addColorStop(0, `rgba(103, 232, 249, ${auraAlpha})`);
    lG.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = lG;
    ctx.beginPath();
    ctx.ellipse(sx, groundY - 6, drawW * 0.62, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    if (sprites.showerLift && sprites.showerLift.complete && sprites.showerLift.naturalWidth > 0) {
      ctx.drawImage(sprites.showerLift, leftX, topY, drawW, drawH);
    }

    // Active teleport beam shimmer inside rear cabin
    if (liftActive) {
      const beamG = ctx.createLinearGradient(0, topY + 24, 0, groundY - 22);
      beamG.addColorStop(0, "rgba(165, 243, 252, 0.52)");
      beamG.addColorStop(0.5, "rgba(255, 255, 255, 0.42)");
      beamG.addColorStop(1, "rgba(56, 189, 248, 0.62)");
      ctx.fillStyle = beamG;
      ctx.fillRect(leftX + drawW * 0.22, topY + 24, drawW * 0.56, drawH - 52);
    }
    ctx.restore();
  }

  function drawShowerLiftFront(ctx, worldX, camX, groundY, sprites, t, labelTitle, labelSub, liftActive = false) {
    const sx = worldX - camX;
    if (sx < -220 || sx > 1500) return;
    const { drawW, drawH, leftX, topY } = getShowerLiftBounds(sx, groundY, sprites);
    ctx.save();

    // Rising sky-mist & sparkling droplets inside shower cabin lift
    const pCount = liftActive ? 14 : 4;
    for (let i = 0; i < pCount; i++) {
      const ph = ((t * (liftActive ? 1.8 : 0.45) + i / pCount) % 1);
      const px = sx + Math.sin(t * 3.4 + i * 2.1) * (drawW * 0.20);
      const py = groundY - 34 - ph * (drawH - 68);
      drawIridescentBubble(ctx, px, py, liftActive ? 3.8 : 2.3, t, i, (1 - ph) * (liftActive ? 0.9 : 0.45));
    }

    if (sprites.showerLiftFront && sprites.showerLiftFront.complete && sprites.showerLiftFront.naturalWidth > 0) {
      ctx.drawImage(sprites.showerLiftFront, leftX, topY, drawW, drawH);
    }

    drawGlassSign(ctx, sx, topY - 24, labelTitle, labelSub, "#06b6d4");
    ctx.restore();
  }

  const AERO_PLANT_CACHE = {};

  function getAeroPlantSprite(kind) {
    if (AERO_PLANT_CACHE[kind]) return AERO_PLANT_CACHE[kind];
    const cw = 210;
    const ch = 260;
    const oc = document.createElement("canvas");
    oc.width = cw;
    oc.height = ch;
    const g = oc.getContext("2d");
    const cx = cw * 0.5;
    const botY = ch - 12;

    const drawPlanter = (wTop, wBot, hPot, metallic = true) => {
      const topY = botY - hPot;
      // Soft floor reflection shadow under planter
      const sg = g.createRadialGradient(cx, botY + 1, 6, cx, botY + 1, wBot * 0.8);
      sg.addColorStop(0, "rgba(15, 58, 92, 0.30)");
      sg.addColorStop(0.65, "rgba(14, 165, 233, 0.12)");
      sg.addColorStop(1, "rgba(14, 165, 233, 0)");
      g.fillStyle = sg;
      g.beginPath();
      g.ellipse(cx, botY + 1, wBot * 0.78, 9, 0, 0, Math.PI * 2);
      g.fill();

      // Planter body (sleek brushed steel vs modern matte ceramic grey)
      const pg = g.createLinearGradient(cx - wTop / 2, 0, cx + wTop / 2, 0);
      if (metallic) {
        pg.addColorStop(0.0, "#64748b");
        pg.addColorStop(0.24, "#cbd5e1");
        pg.addColorStop(0.46, "#ffffff");
        pg.addColorStop(0.76, "#94a3b8");
        pg.addColorStop(1.0, "#475569");
      } else {
        pg.addColorStop(0.0, "#6b7280");
        pg.addColorStop(0.32, "#e5e7eb");
        pg.addColorStop(0.54, "#f9fafb");
        pg.addColorStop(0.84, "#9ca3af");
        pg.addColorStop(1.0, "#4b5563");
      }
      g.fillStyle = pg;
      g.beginPath();
      g.moveTo(cx - wTop / 2, topY);
      g.lineTo(cx + wTop / 2, topY);
      g.quadraticCurveTo(cx + wTop / 2 + 2, botY - hPot * 0.28, cx + wBot / 2, botY - 4);
      g.quadraticCurveTo(cx, botY + 5, cx - wBot / 2, botY - 4);
      g.quadraticCurveTo(cx - wTop / 2 - 2, botY - hPot * 0.28, cx - wTop / 2, topY);
      g.closePath();
      g.fill();
      g.strokeStyle = metallic ? "#64748b" : "#9ca3af";
      g.lineWidth = 1.6;
      g.stroke();

      // Chrome top lip + potting soil rim
      g.fillStyle = metallic ? "#f1f5f9" : "#ffffff";
      g.beginPath();
      g.ellipse(cx, topY, wTop / 2 + 2, 7.5, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#94a3b8";
      g.lineWidth = 1.4;
      g.stroke();

      g.fillStyle = "#3f2e22";
      g.beginPath();
      g.ellipse(cx, topY + 1, wTop / 2 - 4, 5.2, 0, 0, Math.PI * 2);
      g.fill();
      return topY;
    };

    const drawLeaflet = (x0, y0, x1, y1, width, cDark, cLight, shine = true) => {
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5;
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * width;
      const ny = (dx / len) * width;
      const lg = g.createLinearGradient(x0, y0, x1, y1);
      lg.addColorStop(0.0, cDark);
      lg.addColorStop(0.65, cLight);
      lg.addColorStop(1.0, "#bef264");
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(mx + nx, my + ny, x1, y1);
      g.quadraticCurveTo(mx - nx, my - ny, x0, y0);
      g.closePath();
      g.fill();
      if (shine) {
        g.strokeStyle = "rgba(255, 255, 255, 0.28)";
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(x0 + dx * 0.14, y0 + dy * 0.14);
        g.lineTo(x0 + dx * 0.84, y0 + dy * 0.84);
        g.stroke();
      }
    };

    if (kind === "palm") {
      const topY = drawPlanter(58, 44, 68, true);
      const fronds = [
        { ang: -2.28, len: 118, curve: -24, w: 4.5, back: true },
        { ang: -0.86, len: 118, curve: 24, w: 4.5, back: true },
        { ang: -1.92, len: 138, curve: -18, w: 5.0, back: true },
        { ang: -1.22, len: 138, curve: 18, w: 5.0, back: true },
        { ang: -1.57, len: 148, curve: 4, w: 5.2, back: false },
        { ang: -2.52, len: 98, curve: -26, w: 4.2, back: false },
        { ang: -0.62, len: 98, curve: 26, w: 4.2, back: false },
        { ang: -2.08, len: 122, curve: -14, w: 4.8, back: false },
        { ang: -1.06, len: 122, curve: 14, w: 4.8, back: false },
      ];
      for (const f of fronds) {
        const sx0 = cx + Math.cos(f.ang + 0.1) * 4;
        const sy0 = topY + 2;
        const ex = sx0 + Math.cos(f.ang) * f.len;
        const ey = sy0 + Math.sin(f.ang) * f.len + Math.abs(f.curve) * 0.35;
        const cpx = (sx0 + ex) * 0.5 + f.curve * 0.35;
        const cpy = (sy0 + ey) * 0.5 - 24;
        g.strokeStyle = f.back ? "#14532d" : "#15803d";
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(sx0, sy0);
        g.quadraticCurveTo(cpx, cpy, ex, ey);
        g.stroke();

        const pairs = 9;
        for (let p = 2; p <= pairs; p++) {
          const u = p / pairs;
          const mu = 1 - u;
          const bx = mu * mu * sx0 + 2 * mu * u * cpx + u * u * ex;
          const by = mu * mu * sy0 + 2 * mu * u * cpy + u * u * ey;
          const tx = 2 * mu * (cpx - sx0) + 2 * u * (ex - cpx);
          const ty = 2 * mu * (cpy - sy0) + 2 * u * (ey - cpy);
          const tAng = Math.atan2(ty, tx);
          const leafLen = (18 + Math.sin(u * Math.PI) * 20) * (1 - u * 0.25);
          for (const side of [-1, 1]) {
            const la = tAng + side * (0.72 + u * 0.22);
            const lx = bx + Math.cos(la) * leafLen;
            const ly = by + Math.sin(la) * leafLen + 4;
            drawLeaflet(
              bx, by, lx, ly,
              f.w * (1 - u * 0.35),
              f.back ? "#14532d" : "#166534",
              f.back ? "#16a34a" : "#4ade80",
              !f.back
            );
          }
        }
      }
    } else if (kind === "fern") {
      const topY = drawPlanter(72, 54, 52, false);
      for (let i = 0; i < 15; i++) {
        const back = i < 7;
        const uIdx = i / 14;
        const ang = -2.65 + uIdx * 2.16 + ((i % 2) * 0.08 - 0.04);
        const len = 74 + (i % 3) * 14 + (back ? 12 : 0);
        const sx0 = cx + (uIdx - 0.5) * 26;
        const sy0 = topY + 2;
        const ex = sx0 + Math.cos(ang) * len;
        const ey = sy0 + Math.sin(ang) * len + 18;
        const cpx = (sx0 + ex) * 0.5;
        const cpy = Math.min(sy0, ey) - 24;
        g.strokeStyle = back ? "#14532d" : "#166534";
        g.lineWidth = 2.0;
        g.beginPath();
        g.moveTo(sx0, sy0);
        g.quadraticCurveTo(cpx, cpy, ex, ey);
        g.stroke();
        for (let s = 2; s <= 8; s++) {
          const t = s / 8;
          const mt = 1 - t;
          const bx = mt * mt * sx0 + 2 * mt * t * cpx + t * t * ex;
          const by = mt * mt * sy0 + 2 * mt * t * cpy + t * t * ey;
          const leafL = 10 + Math.sin(t * Math.PI) * 11;
          for (const side of [-1, 1]) {
            const la = ang + side * 1.05;
            drawLeaflet(
              bx, by,
              bx + Math.cos(la) * leafL, by + Math.sin(la) * leafL + 2,
              3.2,
              back ? "#14532d" : "#15803d",
              back ? "#22c55e" : "#86efac",
              false
            );
          }
        }
      }
    } else {
      // Peace lily (spathiphyllum) with lush broad glossy leaves & crisp white spathe blooms
      const topY = drawPlanter(62, 46, 58, true);
      const leaves = [
        [-2.35, 86, 13], [-0.79, 86, 13], [-2.05, 106, 15], [-1.09, 106, 15],
        [-1.78, 118, 16], [-1.36, 118, 16], [-2.55, 68, 12], [-0.59, 68, 12],
        [-1.57, 112, 16],
      ];
      leaves.forEach(([ang, len, lw], idx) => {
        const back = idx < 4;
        const sx0 = cx + Math.cos(ang + 1.57) * 8;
        const sy0 = topY + 2;
        const ex = sx0 + Math.cos(ang) * len;
        const ey = sy0 + Math.sin(ang) * len + 12;
        drawLeaflet(sx0, sy0, ex, ey, lw, back ? "#064e3b" : "#14532d", back ? "#15803d" : "#22c55e", true);
      });
      // 3 snowy-white peace lily blooms rising cleanly above foliage
      for (const bl of [
        { dx: -24, dy: -94, tilt: -0.25, sc: 0.92 },
        { dx: 4, dy: -116, tilt: 0.08, sc: 1.05 },
        { dx: 28, dy: -88, tilt: 0.28, sc: 0.88 },
      ]) {
        const fx = cx + bl.dx;
        const fy = topY + bl.dy;
        g.strokeStyle = "#16a34a";
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(cx + bl.dx * 0.25, topY);
        g.quadraticCurveTo(fx - bl.dx * 0.2, (topY + fy) * 0.5, fx, fy + 10);
        g.stroke();

        g.save();
        g.translate(fx, fy);
        g.rotate(bl.tilt);
        g.scale(bl.sc, bl.sc);
        const wg = g.createLinearGradient(-12, -22, 12, 14);
        wg.addColorStop(0.0, "#ffffff");
        wg.addColorStop(0.7, "#f0f9ff");
        wg.addColorStop(1.0, "#cbd5e1");
        g.fillStyle = wg;
        g.beginPath();
        g.moveTo(0, -24);
        g.bezierCurveTo(18, -10, 16, 12, 0, 14);
        g.bezierCurveTo(-16, 12, -18, -10, 0, -24);
        g.closePath();
        g.fill();
        g.strokeStyle = "rgba(148, 163, 184, 0.55)";
        g.lineWidth = 1.2;
        g.stroke();
        // Creamy-gold spadix
        g.fillStyle = "#fde047";
        g.beginPath();
        g.ellipse(0, -2, 3.2, 9.5, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }

    AERO_PLANT_CACHE[kind] = oc;
    return oc;
  }

  function drawAeroPottedPlant(ctx, worldX, camX, baseY, kind, scale = 1.0, t = 0) {
    const sx = worldX - camX;
    if (sx < -160 || sx > 1440) return;
    const spr = getAeroPlantSprite(kind);
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    const sway = Math.sin(t * 1.15 + worldX * 0.02) * 0.012;
    ctx.save();
    ctx.translate(sx, baseY);
    ctx.rotate(sway);
    ctx.drawImage(spr, -dw / 2, -dh + 12 * scale, dw, dh);
    ctx.restore();
  }

  function drawCloudOfficeChair(ctx, worldX, camX, baseY, sprites) {
    const sx = worldX - camX;
    if (sx < -220 || sx > 1500) return;
    const img = sprites && sprites.cloudChairBack;
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    const dh = 236;
    const dw = (img.naturalWidth / img.naturalHeight) * dh;
    ctx.save();
    ctx.drawImage(img, sx - dw / 2, baseY - dh + 6, dw, dh);
    ctx.restore();
  }

  function drawCloudOfficeBackdrop(ctx, camX, canvasW, canvasH, zone, sprites, t) {
    const wallW = (zone && zone.width) || 1600;
    const floorY = 438;
    const soffitH = 22;
    ctx.save();

    // 1. High-altitude sky beyond panoramic glass windows (NO ground/trees — only endless sky & moving clouds!)
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0.0, "#055ac0");
    sky.addColorStop(0.36, "#1f8ee8");
    sky.addColorStop(0.72, "#74cbf8");
    sky.addColorStop(1.0, "#e2f5ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvasW, floorY);

    // Subtle sunlit upper-right atmospheric bloom
    const sunG = ctx.createRadialGradient(canvasW * 0.82 - camX * 0.12, 48, 12, canvasW * 0.82 - camX * 0.12, 48, 340);
    sunG.addColorStop(0.0, "rgba(255, 255, 255, 0.55)");
    sunG.addColorStop(0.35, "rgba(224, 247, 255, 0.24)");
    sunG.addColorStop(1.0, "rgba(224, 247, 255, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, canvasW, floorY);

    // 2. Live Multi-Layer Drifting Clouds behind the panoramic windows!
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, soffitH, canvasW, floorY - soffitH);
    ctx.clip();

    const clImg = sprites && sprites.cloudLayerCumulus;
    const hasCloudImg = Boolean(clImg && clImg.complete && clImg.naturalWidth > 0);
    const wrapSpan = wallW + 900;

    // Layer A: Continuous billowing cloud sea hugging the lower horizon outside the windows (y = 305..442)
    for (let i = 0; i < 8; i++) {
      const span = wrapSpan;
      const wx = ((i * (span / 8) + t * 9.5) % span) - 420;
      const sx = wx - camX * 0.18;
      if (sx < -420 || sx > canvasW + 420) continue;
      const by = 365 + (i % 3) * 16 + Math.sin(t * 0.45 + i * 1.3) * 2.5;
      if (hasCloudImg) {
        const cw = 540 + (i % 2) * 110;
        const ch = (clImg.naturalHeight / clImg.naturalWidth) * cw;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.drawImage(clImg, sx - cw / 2, by - ch * 0.62, cw, ch);
        ctx.restore();
      } else {
        const cg = ctx.createRadialGradient(sx, by, 18, sx, by, 190);
        cg.addColorStop(0, "rgba(255, 255, 255, 0.88)");
        cg.addColorStop(0.65, "rgba(224, 242, 254, 0.45)");
        cg.addColorStop(1, "rgba(224, 242, 254, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(sx, by, 210, 74, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft bright white-blue cloud sea mist band blurring horizon cleanly
    const seaMist = ctx.createLinearGradient(0, floorY - 115, 0, floorY);
    seaMist.addColorStop(0.0, "rgba(224, 247, 255, 0)");
    seaMist.addColorStop(0.55, "rgba(224, 247, 255, 0.46)");
    seaMist.addColorStop(1.0, "rgba(248, 252, 255, 0.88)");
    ctx.fillStyle = seaMist;
    ctx.fillRect(0, floorY - 115, canvasW, 115);

    // Layer B: Tall mid-altitude volumetric Frutiger Aero cumulus banks drifting visibly rightward
    const midClouds = [
      { base: 140, y: 245, w: 460, spd: 15, alpha: 0.94, flip: false },
      { base: 560, y: 215, w: 520, spd: 14, alpha: 0.92, flip: true },
      { base: 1030, y: 252, w: 470, spd: 16, alpha: 0.95, flip: false },
      { base: 1510, y: 222, w: 510, spd: 14.5, alpha: 0.92, flip: true },
      { base: 1990, y: 242, w: 440, spd: 15.5, alpha: 0.90, flip: false },
    ];
    for (let i = 0; i < midClouds.length; i++) {
      const mc = midClouds[i];
      const wx = ((mc.base + t * mc.spd) % wrapSpan) - 420;
      const sx = wx - camX * 0.34;
      if (sx < -440 || sx > canvasW + 440) continue;
      const cy = mc.y + Math.sin(t * 0.5 + i * 1.7) * 3.0;
      if (hasCloudImg) {
        const ch = (clImg.naturalHeight / clImg.naturalWidth) * mc.w;
        ctx.save();
        ctx.globalAlpha = mc.alpha;
        ctx.translate(sx, cy);
        if (mc.flip) ctx.scale(-1, 1);
        ctx.drawImage(clImg, -mc.w / 2, -ch / 2, mc.w, ch);
        ctx.restore();
      }
    }

    // Layer C: Higher faster light sky clouds gliding smoothly above (t * 23 px/s)
    const highClouds = [
      { base: 80, y: 104, w: 280, spd: 23, flip: true },
      { base: 640, y: 88, w: 310, spd: 21, flip: false },
      { base: 1220, y: 112, w: 265, spd: 24, flip: true },
      { base: 1780, y: 94, w: 295, spd: 22, flip: false },
    ];
    for (let i = 0; i < highClouds.length; i++) {
      const hc = highClouds[i];
      const wx = ((hc.base + t * hc.spd) % wrapSpan) - 360;
      const sx = wx - camX * 0.48;
      if (sx < -360 || sx > canvasW + 360) continue;
      const cy = hc.y + Math.sin(t * 0.65 + i * 2.1) * 2.2;
      if (hasCloudImg) {
        const ch = (clImg.naturalHeight / clImg.naturalWidth) * hc.w;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.translate(sx, cy);
        if (hc.flip) ctx.scale(-1, 1);
        ctx.drawImage(clImg, -hc.w / 2, -ch / 2, hc.w, ch);
        ctx.restore();
      }
    }

    // 3. Soft diagonal sunbeams & floating ambient dust motes
    for (let b = 0; b < 4; b++) {
      const bx = 260 + b * 360 - camX * 0.28;
      const rayG = ctx.createLinearGradient(bx, soffitH, bx + 160, floorY);
      rayG.addColorStop(0, "rgba(255, 255, 255, 0.20)");
      rayG.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(bx, soffitH);
      ctx.lineTo(bx + 125, soffitH);
      ctx.lineTo(bx + 290, floorY);
      ctx.lineTo(bx + 115, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Ambient Frutiger Aero bubbles outside/on glass
    for (let i = 0; i < 8; i++) {
      const bx = 170 + i * 195 - camX * 0.55 + Math.sin(t * 0.95 + i * 1.4) * 16;
      const by = 240 - ((t * 11 + i * 38) % 190);
      drawIridescentBubble(ctx, bx, by, 10 + (i % 3) * 4.5, t, i + 2, 0.48);
    }

    // 4. Glossy translucent blue-cyan Frutiger Aero wave ribbons etched smoothly across the panoramic glass
    ctx.save();
    const oxW = -camX;
    // Lower deep azure translucent wave ribbon
    const waveG1 = ctx.createLinearGradient(0, 225, 0, floorY);
    waveG1.addColorStop(0.0, "rgba(2, 132, 199, 0.34)");
    waveG1.addColorStop(0.55, "rgba(14, 165, 233, 0.22)");
    waveG1.addColorStop(1.0, "rgba(186, 230, 253, 0.08)");
    ctx.fillStyle = waveG1;
    ctx.beginPath();
    ctx.moveTo(oxW - 40, floorY);
    ctx.lineTo(oxW - 40, 290);
    ctx.bezierCurveTo(oxW + 260, 225, oxW + 520, 345, oxW + 810, 275);
    ctx.bezierCurveTo(oxW + 1090, 205, oxW + 1360, 325, oxW + wallW + 40, 258);
    ctx.lineTo(oxW + wallW + 40, floorY);
    ctx.closePath();
    ctx.fill();

    // Upper bright cyan Aero wave ribbon crossing smoothly
    const waveG2 = ctx.createLinearGradient(0, 205, 0, floorY);
    waveG2.addColorStop(0.0, "rgba(103, 232, 249, 0.36)");
    waveG2.addColorStop(0.5, "rgba(56, 189, 248, 0.20)");
    waveG2.addColorStop(1.0, "rgba(224, 242, 254, 0.04)");
    ctx.fillStyle = waveG2;
    ctx.beginPath();
    ctx.moveTo(oxW - 40, floorY);
    ctx.lineTo(oxW - 40, 335);
    ctx.bezierCurveTo(oxW + 290, 365, oxW + 510, 220, oxW + 830, 285);
    ctx.bezierCurveTo(oxW + 1140, 350, oxW + 1390, 228, oxW + wallW + 40, 292);
    ctx.lineTo(oxW + wallW + 40, floorY);
    ctx.closePath();
    ctx.fill();

    // Glossy white edge highlight along upper wave crest
    ctx.strokeStyle = "rgba(255, 255, 255, 0.56)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(oxW - 40, 290);
    ctx.bezierCurveTo(oxW + 260, 225, oxW + 520, 345, oxW + 810, 275);
    ctx.bezierCurveTo(oxW + 1090, 205, oxW + 1360, 325, oxW + wallW + 40, 258);
    ctx.stroke();

    // Etched translucent glass bubble circles printed on the panoramic windows
    const glassCircles = [
      { x: 185, y: 120, r: 22 }, { x: 475, y: 175, r: 30 }, { x: 540, y: 132, r: 12 },
      { x: 785, y: 98, r: 26 }, { x: 910, y: 245, r: 18 }, { x: 1410, y: 142, r: 28 },
      { x: 1490, y: 215, r: 14 },
    ];
    for (const gc of glassCircles) {
      const gx = gc.x - camX;
      if (gx < -40 || gx > canvasW + 40) continue;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(gx, gc.y, gc.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(224, 247, 255, 0.10)";
      ctx.fill();
    }
    ctx.restore();
    ctx.restore(); // end glass clip

    // 5. Flat 2D Architectural Panoramic Mullions, Ceiling Soffit & Chrome Windowsill (exact flat plane like Mytishchi/Chim Grad!)
    // Vertical aluminum/white mullions every 300px (frame shower lift at 220, bubble tube at 660, desk at 1100!)
    for (const mxWorld of [60, 360, 660, 960, 1260, 1560]) {
      const mx = mxWorld - camX;
      if (mx < -24 || mx > canvasW + 24) continue;
      const mG = ctx.createLinearGradient(mx - 8, 0, mx + 8, 0);
      mG.addColorStop(0.0, "#cbd5e1");
      mG.addColorStop(0.32, "#ffffff");
      mG.addColorStop(0.68, "#e2e8f0");
      mG.addColorStop(1.0, "#94a3b8");
      ctx.fillStyle = mG;
      ctx.fillRect(mx - 8, soffitH - 2, 16, floorY - soffitH + 4);
      ctx.strokeStyle = "rgba(15, 76, 129, 0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(mx - 8, soffitH - 2, 16, floorY - soffitH + 4);
    }

    // Recessed white ceiling cornice + LED cyan trim at top (y = 0..22)
    const cefG = ctx.createLinearGradient(0, 0, 0, soffitH);
    cefG.addColorStop(0.0, "#f8fafc");
    cefG.addColorStop(0.75, "#e2e8f0");
    cefG.addColorStop(1.0, "#94a3b8");
    ctx.fillStyle = cefG;
    ctx.fillRect(0, 0, canvasW, soffitH);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, soffitH - 2, canvasW, 2.5);

    // Sleek silver-white windowsill ledge separating window wall from checkerboard floor (y = 428..440)
    const sillG = ctx.createLinearGradient(0, floorY - 10, 0, floorY + 2);
    sillG.addColorStop(0.0, "#ffffff");
    sillG.addColorStop(0.55, "#e2e8f0");
    sillG.addColorStop(1.0, "#94a3b8");
    ctx.fillStyle = sillG;
    ctx.fillRect(0, floorY - 10, canvasW, 12);
    ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
    ctx.fillRect(0, floorY + 1, canvasW, 2);

    // 6. Flat 2D Glossy White & Sky-Blue Checkered Tile Floor (y = 440..720, crisp orthographic grid scrolling 1:1 with -camX!)
    const tileW = 84;
    const tileRows = [440, 478, 518, 560, 604, 650, 720];
    const startCol = Math.floor(camX / tileW) - 1;
    const endCol = Math.ceil((camX + canvasW) / tileW) + 1;
    for (let r = 0; r < tileRows.length - 1; r++) {
      const y0 = tileRows[r];
      const y1 = tileRows[r + 1];
      const rh = y1 - y0;
      for (let c = startCol; c <= endCol; c++) {
        const tx = c * tileW - camX;
        const isBlue = ((c + r) & 1) === 1;
        const tg = ctx.createLinearGradient(0, y0, 0, y1);
        if (isBlue) {
          tg.addColorStop(0, "#d2effe");
          tg.addColorStop(1, "#bae5fb");
        } else {
          tg.addColorStop(0, "#ffffff");
          tg.addColorStop(1, "#f0f9ff");
        }
        ctx.fillStyle = tg;
        ctx.fillRect(tx, y0, tileW + 1, rh + 1);
      }
    }

    // Crisp glossy floor grout grid lines & soft sky-window reflection sheen near wall
    ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
    ctx.lineWidth = 1.5;
    for (let r = 1; r < tileRows.length - 1; r++) {
      const ry = tileRows[r];
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(canvasW, ry);
      ctx.stroke();
    }
    for (let c = startCol; c <= endCol; c++) {
      const lx = c * tileW - camX;
      ctx.beginPath();
      ctx.moveTo(lx, floorY);
      ctx.lineTo(lx, canvasH);
      ctx.stroke();
    }
    const reflG = ctx.createLinearGradient(0, floorY, 0, floorY + 76);
    reflG.addColorStop(0.0, "rgba(255, 255, 255, 0.38)");
    reflG.addColorStop(1.0, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = reflG;
    ctx.fillRect(0, floorY, canvasW, 76);

    // 7. Central Floor-to-Ceiling Transparent Water-Bubble Tube (x = 660, right between Lift & Desk!)
    const tubeX = 660 - camX;
    if (tubeX > -120 && tubeX < canvasW + 120) {
      const tw = 74;
      const tTop = soffitH;
      const tBot = 456;
      const tLeft = tubeX - tw / 2;
      ctx.save();

      // Floor pedestal shadow & aqua glow aura
      const pGlow = ctx.createRadialGradient(tubeX, tBot + 2, 10, tubeX, tBot + 2, 68);
      pGlow.addColorStop(0, "rgba(14, 165, 233, 0.34)");
      pGlow.addColorStop(1, "rgba(14, 165, 233, 0)");
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.ellipse(tubeX, tBot + 2, 68, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Luminous turquoise water column gradient
      const colG = ctx.createLinearGradient(tLeft, 0, tLeft + tw, 0);
      colG.addColorStop(0.0, "rgba(14, 116, 194, 0.42)");
      colG.addColorStop(0.24, "rgba(103, 232, 249, 0.56)");
      colG.addColorStop(0.50, "rgba(224, 247, 255, 0.72)");
      colG.addColorStop(0.76, "rgba(56, 189, 248, 0.50)");
      colG.addColorStop(1.0, "rgba(2, 132, 199, 0.44)");
      ctx.fillStyle = colG;
      ctx.fillRect(tLeft, tTop, tw, tBot - tTop);

      // Rising bubbling water stream & aeration foam inside the glass column
      ctx.save();
      ctx.beginPath();
      ctx.rect(tLeft + 2, tTop + 2, tw - 4, tBot - tTop - 6);
      ctx.clip();
      for (let b = 0; b < 24; b++) {
        const spd = 0.24 + (b % 4) * 0.06;
        const ph = (t * spd + b * 0.097) % 1;
        const bx = tubeX + Math.sin(t * 2.4 + b * 1.8) * (tw * 0.30);
        const by = (tBot - 12) - ph * (tBot - tTop - 22);
        const br = 2.0 + (b % 4) * 1.4;
        drawIridescentBubble(ctx, bx, by, br, t, b, (1 - ph * 0.3) * 0.85);
      }
      // Swirling aeration foam pillow at tube base
      for (let f = 0; f < 5; f++) {
        const fx = tubeX - 20 + f * 10 + Math.sin(t * 5 + f) * 3;
        const fy = tBot - 12 + Math.cos(t * 4 + f) * 2.5;
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.beginPath();
        ctx.arc(fx, fy, 7 + (f % 2) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Glossy glass vertical reflections & crisp white chrome tube frame
      ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
      ctx.fillRect(tLeft + 7, tTop, 9, tBot - tTop);
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillRect(tLeft + tw - 12, tTop, 4, tBot - tTop);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.90)";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(tLeft, tTop, tw, tBot - tTop);

      // Brushed metallic ceiling & floor collars
      const capG = ctx.createLinearGradient(tLeft - 10, 0, tLeft + tw + 10, 0);
      capG.addColorStop(0.0, "#64748b");
      capG.addColorStop(0.35, "#f8fafc");
      capG.addColorStop(0.70, "#cbd5e1");
      capG.addColorStop(1.0, "#475569");
      ctx.fillStyle = capG;
      ctx.beginPath();
      ctx.roundRect(tLeft - 8, tTop - 2, tw + 16, 14, 4);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(tLeft - 10, tBot - 10, tw + 20, 16, 6);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // 8. Lush Flat-2D Frutiger Aero Potted Plants flanking the glass wall (palms, ferns & white-bloom peace lilies)
    drawAeroPottedPlant(ctx, 390, camX, 456, "palm", 0.78, t);
    drawAeroPottedPlant(ctx, 526, camX, 456, "fern", 0.62, t);
    drawAeroPottedPlant(ctx, 845, camX, 456, "lily", 0.68, t);
    drawAeroPottedPlant(ctx, 1368, camX, 456, "palm", 0.80, t);
    drawAeroPottedPlant(ctx, 1495, camX, 456, "fern", 0.64, t);

    // 9. Suspended Biomorphic Rounded Translucent Glass Panels above Reception Desk (x = 1100)
    const scrX = 1100 - camX;
    if (scrX > -260 && scrX < canvasW + 260) {
      const pw = 368;
      const ph = 116;
      const px = scrX - pw / 2;
      const py = 114;
      ctx.save();

      // Thin stainless suspension cables from ceiling soffit down to both panels
      ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
      ctx.lineWidth = 1.6;
      for (const wireDx of [-128, 128]) {
        ctx.beginPath();
        ctx.moveTo(scrX + wireDx, soffitH);
        ctx.lineTo(scrX + wireDx, py);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(scrX + wireDx * 0.82, py + ph);
        ctx.lineTo(scrX + wireDx * 0.82, py + ph + 10);
        ctx.stroke();
      }

      // Upper Glass Control Panel ("ЦЕНТР УПРАВЛЕНИЯ МЫТИЩАМИ")
      const hG = ctx.createLinearGradient(0, py, 0, py + ph);
      hG.addColorStop(0.0, "rgba(18, 134, 214, 0.56)");
      hG.addColorStop(0.48, "rgba(14, 165, 233, 0.44)");
      hG.addColorStop(1.0, "rgba(6, 182, 212, 0.52)");
      ctx.fillStyle = hG;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 20);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.90)";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Top glossy Aero glass highlight inside upper screen
      ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
      ctx.beginPath();
      ctx.roundRect(px + 6, py + 5, pw - 12, 30, 14);
      ctx.fill();

      ctx.shadowColor = "rgba(3, 55, 110, 0.65)";
      ctx.shadowBlur = 6;
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 13.5px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText("☁️ ЦЕНТР УПРАВЛЕНИЯ МЫТИЩАМИ", scrX, py + 26);

      ctx.font = "bold 12px Tahoma, Arial";
      ctx.fillStyle = "#f0f9ff";
      ctx.fillText("• Поток пены в бассейн: 100% ОК", scrX, py + 54);
      ctx.fillText("• Автомойка для мытей: АКТИВНА", scrX, py + 76);
      ctx.fillText("• Охрана Хим Града (Гига Мытя): НА ПОСТУ", scrX, py + 98);

      // Lower Suspended Glass Nameplate Pill ("СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ (E)")
      const pillW = 320;
      const pillH = 32;
      const pillY = py + ph + 10;
      const pillG = ctx.createLinearGradient(0, pillY, 0, pillY + pillH);
      pillG.addColorStop(0.0, "rgba(14, 165, 233, 0.58)");
      pillG.addColorStop(1.0, "rgba(2, 132, 199, 0.48)");
      ctx.fillStyle = pillG;
      ctx.beginPath();
      ctx.roundRect(scrX - pillW / 2, pillY, pillW, pillH, 16);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.beginPath();
      ctx.roundRect(scrX - pillW / 2 + 5, pillY + 3, pillW - 10, 13, 10);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 12.5px Tahoma, Arial";
      ctx.fillText("☁️ СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ (E)", scrX, pillY + 22);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawCloudOfficeDeskFront(ctx, camX, canvasW, t, sprites) {
    const dx = 1100 - camX;
    if (dx < -260 || dx > canvasW + 260) return;
    const baseY = 550;
    ctx.save();

    // Soft glass-reflection floor shadow beneath sleek Aero desk
    const shG = ctx.createRadialGradient(dx, baseY + 2, 24, dx, baseY + 2, 182);
    shG.addColorStop(0, "rgba(2, 102, 168, 0.26)");
    shG.addColorStop(0.7, "rgba(14, 165, 233, 0.12)");
    shG.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(dx, baseY + 2, 180, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    const dImg = sprites && sprites.cloudDeskFront;
    const deskW = 316;
    const deskH = dImg && dImg.complete && dImg.naturalWidth > 0
      ? Math.round((dImg.naturalHeight / dImg.naturalWidth) * deskW)
      : 148;
    const deskY = baseY - deskH;

    if (dImg && dImg.complete && dImg.naturalWidth > 0) {
      ctx.drawImage(dImg, dx - deskW / 2, deskY, deskW, deskH);
    } else {
      const deskX = dx - deskW / 2;
      const frontG = ctx.createLinearGradient(0, deskY + 14, 0, baseY);
      frontG.addColorStop(0, "#ffffff");
      frontG.addColorStop(0.45, "#cffafe");
      frontG.addColorStop(1, "#7dd3fc");
      ctx.fillStyle = frontG;
      ctx.beginPath();
      ctx.roundRect(deskX + 10, deskY + 14, deskW - 20, deskH - 14, 16);
      ctx.fill();
      ctx.strokeStyle = "#0ea5e9";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Crisp glowing white/cyan Frutiger Aero nameplate on desk front glass (zero AI text distortion!)
    const plaqueW = 248;
    const plaqueH = 30;
    const plaqueY = deskY + deskH * 0.50;
    ctx.save();
    ctx.shadowColor = "rgba(103, 232, 249, 0.92)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "rgba(3, 105, 161, 0.34)";
    ctx.beginPath();
    ctx.roundRect(dx - plaqueW / 2, plaqueY, plaqueW, plaqueH, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.shadowColor = "rgba(3, 72, 128, 0.72)";
    ctx.shadowBlur = 4;
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 10.5px Tahoma, Arial";
    ctx.textAlign = "center";
    ctx.fillText("КАБИНЕТ СВЕРХ ОБЛАЧНОЙ СУЩНОСТИ", dx, plaqueY + 19);
    ctx.restore();

    // Important document stack & crystal Frutiger Aero sphere resting neatly on desk top
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(dx - 98, deskY + 4, 40, 7);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(dx - 92, deskY + 1, 32, 4);
    drawIridescentBubble(ctx, dx + 104, deskY + 2 + Math.sin(t * 2.0) * 1.5, 11, t, 3, 0.96);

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
            ctx.fillText(`✨ МОЙКА: ${rem.toFixed(1)}с`, bx, uiY - 1);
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

    // 6. Frutiger Aero Laundry Base ("Прачечная Мойдодыра") tiled terrace extended left to x=2370 for Shower Lift + MoyDodyr!
    const lLeft = 2370 - camX;
    const lRight = 3760 - camX;
    if (lRight > -80 && lLeft < canvasW + 80) {
      const lw = 1390;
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
      for (let tx = 2440; tx < 3720; tx += 80) {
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
        "🧼 ПРАЧЕЧНАЯ МОЙДОДЫРА • БАЗА ОТЛОВА ГРЯЗНЕЙ",
        "Душевой лифт в Кабинет • 3 ванны (15с) • 2 стиральные машины",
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

  function drawMytishchiAeroBackdrop(ctx, camX, canvasW, canvasH, zone, sprites, t, fxState) {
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

      // Chrome pool ladders along the rim (placed cleanly between pool-side attractions)
      for (const lxWorld of [465, 960, 1540, 2240]) {
        const lxs = lxWorld - camX;
        if (lxs > -40 && lxs < canvasW + 40) {
          drawPoolChromeLadder(ctx, lxs, 445);
        }
      }
    }

    // 5. Pool-side attractions: Lifeguard Soap-Bottle Tower (with Lifeguard NPC), Aero-Bar & Bubble Generator!
    // (Dorm entrance removed cleanly — it lives on Granitsa; Human Car Wash renders in depth list flush next to pool at x=3078)
    const npcAlphas = fxState && fxState.npcAlphas ? fxState.npcAlphas : null;
    const foamBurst = fxState && fxState.foamBurstTimer ? fxState.foamBurstTimer : 0;
    drawLifeguardTower(ctx, camX, canvasW, sprites, t, npcAlphas);
    drawPoolAeroBar(ctx, camX, canvasW, sprites, t, npcAlphas);
    drawFoamStation(ctx, camX, canvasW, sprites, t, foamBurst);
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
    drawLifeguardTower,
    drawFoamStation,
    drawHumanCarwash,
    drawHumanCarwashFront,
    drawShowerLift,
    drawShowerLiftFront,
    drawCloudOfficeChair,
    drawCloudOfficeBackdrop,
    drawCloudOfficeDeskFront,
    drawIridescentBubble,
    drawMytStyleSoapBubble,
    getHimGradCanalY,
  };
})();
