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
  };
})();
