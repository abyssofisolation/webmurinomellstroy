(() => {
  "use strict";

  let noiseBuffer = null;
  let lastBratvaSoundAt = 0;
  let lastStepSoundAt = 0;
  let lastHealTickAt = 0;
  let nextValveSoundAt = 0;

  const engine = {
    active: false,
    osc1: null,
    osc2: null,
    filter: null,
    gain: null,
    ctx: null,
  };

  const factory = {
    active: false,
    droneOsc: null,
    droneGain: null,
    noiseSrc: null,
    noiseFilter: null,
    noiseGain: null,
    ctx: null,
  };

  const streetWind = {
    active: false,
    noiseSrc: null,
    filter: null,
    lfo: null,
    lfoGain: null,
    gain: null,
    ctx: null,
  };

  const shopHum = {
    active: false,
    osc1: null,
    osc2: null,
    oscGain: null,
    noiseSrc: null,
    noiseFilter: null,
    noiseGain: null,
    ctx: null,
  };

  function ensureNoiseBuffer(ctx) {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = white * 0.65 + lastOut * 1.4;
    }
    noiseBuffer = buf;
    return buf;
  }

  function playNoiseBurst(ctx, sfxVol, {
    dur = 0.08,
    delay = 0,
    filterType = "bandpass",
    freq = 1200,
    endFreq = null,
    q = 2.0,
    vol = 0.12,
  } = {}) {
    if (!ctx || sfxVol <= 0.001) return;
    try {
      const t = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = ensureNoiseBuffer(ctx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, t);
      if (endFreq !== null) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
      }
      filter.Q.value = q;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol * sfxVol, t + Math.min(0.012, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t, Math.random() * 1.2);
      src.stop(t + dur + 0.02);
    } catch (_) {}
  }

  function playOsc(ctx, volMul, {
    freq = 220,
    endFreq = null,
    dur = 0.1,
    delay = 0,
    type = "sine",
    vol = 0.08,
  } = {}) {
    if (!ctx || volMul <= 0.001) return;
    try {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
      }
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol * volMul, t + Math.min(0.01, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.015);
    } catch (_) {}
  }

  function playMeleeHit(ctx, sfxVol, isHammer = false) {
    if (!ctx || sfxVol <= 0.001) return;
    if (isHammer) {
      playOsc(ctx, sfxVol, { freq: 145, endFreq: 48, dur: 0.14, type: "triangle", vol: 0.18 });
      playOsc(ctx, sfxVol, { freq: 520, endFreq: 210, dur: 0.18, type: "square", vol: 0.08 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.11, filterType: "bandpass", freq: 1650, q: 3.5, vol: 0.16 });
    } else {
      playOsc(ctx, sfxVol, { freq: 165, endFreq: 52, dur: 0.11, type: "sine", vol: 0.2 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.075, filterType: "bandpass", freq: 880, endFreq: 420, q: 1.4, vol: 0.17 });
    }
  }

  function playBulletHit(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol, { freq: 240, endFreq: 75, dur: 0.07, type: "triangle", vol: 0.11 });
    playNoiseBurst(ctx, sfxVol, { dur: 0.055, filterType: "highpass", freq: 1400, q: 1.2, vol: 0.12 });
  }

  function playPlayerHurt(ctx, sfxVol, kind = "hit") {
    if (!ctx || sfxVol <= 0.001) return;
    if (kind === "bite") {
      playOsc(ctx, sfxVol, { freq: 140, endFreq: 45, dur: 0.16, type: "sawtooth", vol: 0.13 });
      playOsc(ctx, sfxVol, { freq: 95, endFreq: 38, dur: 0.13, delay: 0.04, type: "square", vol: 0.09 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.09, filterType: "bandpass", freq: 980, q: 2.2, vol: 0.15 });
    } else if (kind === "bullet") {
      playOsc(ctx, sfxVol, { freq: 290, endFreq: 68, dur: 0.09, type: "sawtooth", vol: 0.14 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.07, filterType: "bandpass", freq: 1950, endFreq: 650, q: 1.5, vol: 0.18 });
    } else if (kind === "burn") {
      playOsc(ctx, sfxVol, { freq: 210, endFreq: 115, dur: 0.14, type: "sawtooth", vol: 0.09 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.16, filterType: "highpass", freq: 2200, endFreq: 950, q: 1.8, vol: 0.16 });
    } else {
      playOsc(ctx, sfxVol, { freq: 130, endFreq: 44, dur: 0.16, type: "triangle", vol: 0.19 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.1, filterType: "lowpass", freq: 750, q: 1.0, vol: 0.16 });
    }
  }

  function playBillRustle(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playNoiseBurst(ctx, sfxVol, { dur: 0.045, delay: 0, filterType: "bandpass", freq: 2800, endFreq: 3500, q: 2.4, vol: 0.14 });
    playNoiseBurst(ctx, sfxVol, { dur: 0.055, delay: 0.032, filterType: "bandpass", freq: 2400, endFreq: 1800, q: 2.0, vol: 0.12 });
    playOsc(ctx, sfxVol, { freq: 1046, endFreq: 1318, dur: 0.08, delay: 0.03, type: "triangle", vol: 0.045 });
  }

  function playHealTick(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    const now = performance.now();
    if (now - lastHealTickAt < 90) return;
    lastHealTickAt = now;
    playOsc(ctx, sfxVol, { freq: 440, endFreq: 660, dur: 0.09, type: "sine", vol: 0.065 });
  }

  function playFullHpChime(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol, { freq: 523.25, dur: 0.14, delay: 0, type: "triangle", vol: 0.09 });
    playOsc(ctx, sfxVol, { freq: 659.25, dur: 0.15, delay: 0.07, type: "triangle", vol: 0.09 });
    playOsc(ctx, sfxVol, { freq: 783.99, dur: 0.24, delay: 0.14, type: "sine", vol: 0.1 });
  }

  function playEatCrunch(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    const freqs = [1350, 1720, 1480];
    for (let i = 0; i < 3; i++) {
      const d = i * 0.078;
      playNoiseBurst(ctx, sfxVol, {
        dur: 0.055,
        delay: d,
        filterType: "bandpass",
        freq: freqs[i],
        endFreq: freqs[i] * 0.72,
        q: 2.6,
        vol: 0.22,
      });
      playOsc(ctx, sfxVol, { freq: 185 - i * 18, endFreq: 90, dur: 0.045, delay: d, type: "triangle", vol: 0.09 });
    }
  }

  function playDrinkSoda(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    // Pop-tab click + fizzy hiss + two gulps
    playOsc(ctx, sfxVol, { freq: 1850, endFreq: 3100, dur: 0.028, delay: 0, type: "square", vol: 0.09 });
    playNoiseBurst(ctx, sfxVol, { dur: 0.25, delay: 0.02, filterType: "highpass", freq: 2700, endFreq: 1900, q: 1.4, vol: 0.18 });
    playOsc(ctx, sfxVol, { freq: 230, endFreq: 430, dur: 0.09, delay: 0.22, type: "sine", vol: 0.12 });
    playOsc(ctx, sfxVol, { freq: 255, endFreq: 470, dur: 0.095, delay: 0.36, type: "sine", vol: 0.12 });
  }

  function playCashRegister(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    // Barcode scanner beep followed by cash register ding
    playOsc(ctx, sfxVol, { freq: 2480, dur: 0.055, delay: 0, type: "sine", vol: 0.065 });
    playOsc(ctx, sfxVol, { freq: 1760, dur: 0.06, delay: 0.075, type: "square", vol: 0.05 });
    playOsc(ctx, sfxVol, { freq: 2349, dur: 0.09, delay: 0.125, type: "triangle", vol: 0.07 });
  }

  function playDoorOpen(ctx, sfxVol, kind = "metal") {
    if (!ctx || sfxVol <= 0.001) return;
    if (kind === "shop") {
      // Glass shop door + pleasant store chime
      playNoiseBurst(ctx, sfxVol, { dur: 0.08, delay: 0, filterType: "bandpass", freq: 950, q: 1.5, vol: 0.07 });
      playOsc(ctx, sfxVol, { freq: 1318.5, dur: 0.16, delay: 0.03, type: "sine", vol: 0.075 });
      playOsc(ctx, sfxVol, { freq: 1046.5, dur: 0.22, delay: 0.13, type: "sine", vol: 0.07 });
    } else if (kind === "wood") {
      // Latch click + wooden creak + soft thud
      playOsc(ctx, sfxVol, { freq: 620, endFreq: 240, dur: 0.035, delay: 0, type: "triangle", vol: 0.08 });
      playOsc(ctx, sfxVol, { freq: 195, endFreq: 255, dur: 0.14, delay: 0.04, type: "sawtooth", vol: 0.045 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.07, delay: 0.15, filterType: "lowpass", freq: 520, q: 1.2, vol: 0.09 });
    } else if (kind === "heavy") {
      // Industrial / military gate clank
      playOsc(ctx, sfxVol, { freq: 135, endFreq: 52, dur: 0.2, delay: 0, type: "sawtooth", vol: 0.1 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.18, delay: 0.03, filterType: "bandpass", freq: 640, endFreq: 380, q: 2.0, vol: 0.12 });
    } else {
      // Heavy Murino stairwell iron door latch + creak + thud
      playOsc(ctx, sfxVol, { freq: 440, endFreq: 180, dur: 0.04, delay: 0, type: "square", vol: 0.05 });
      playOsc(ctx, sfxVol, { freq: 290, endFreq: 360, dur: 0.16, delay: 0.05, type: "sawtooth", vol: 0.035 });
      playOsc(ctx, sfxVol, { freq: 92, endFreq: 42, dur: 0.14, delay: 0.18, type: "triangle", vol: 0.11 });
    }
  }

  function playBratvaShout(ctx, voiceVol, mode = "attack") {
    if (!ctx || voiceVol <= 0.001) return;
    const now = performance.now();
    if (mode !== "summon" && now - lastBratvaSoundAt < 1050) return;
    lastBratvaSoundAt = now;

    if (mode === "summon") {
      // Pack howl/bark + aggressive grunt
      playOsc(ctx, voiceVol, { freq: 180, endFreq: 320, dur: 0.12, delay: 0, type: "sawtooth", vol: 0.09 });
      playOsc(ctx, voiceVol, { freq: 310, endFreq: 140, dur: 0.16, delay: 0.12, type: "sawtooth", vol: 0.09 });
      playOsc(ctx, voiceVol, { freq: 240, endFreq: 120, dur: 0.14, delay: 0.2, type: "sawtooth", vol: 0.08 });
      playNoiseBurst(ctx, voiceVol, { dur: 0.18, delay: 0.04, filterType: "bandpass", freq: 720, q: 2.5, vol: 0.15 });
    } else {
      const pitch = 145 + Math.random() * 95;
      playOsc(ctx, voiceVol, { freq: pitch, endFreq: pitch * 0.56, dur: 0.12, type: "sawtooth", vol: 0.08 });
      playNoiseBurst(ctx, voiceVol, { dur: 0.09, filterType: "bandpass", freq: 620 + Math.random() * 400, q: 2.8, vol: 0.14 });
    }
  }

  function playFootstep(ctx, sfxVol, surface = "snow") {
    if (!ctx || sfxVol <= 0.001) return;
    const now = performance.now();
    if (now - lastStepSoundAt < 185) return;
    lastStepSoundAt = now;

    if (surface === "metal") {
      playOsc(ctx, sfxVol, { freq: 195 + Math.random() * 25, endFreq: 95, dur: 0.065, type: "triangle", vol: 0.055 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.04, filterType: "bandpass", freq: 2100, q: 3.5, vol: 0.05 });
    } else if (surface === "tile") {
      playNoiseBurst(ctx, sfxVol, { dur: 0.035, filterType: "bandpass", freq: 1700, q: 2.5, vol: 0.06 });
    } else if (surface === "wood") {
      playOsc(ctx, sfxVol, { freq: 115, endFreq: 60, dur: 0.05, type: "sine", vol: 0.065 });
    } else if (surface === "concrete") {
      playNoiseBurst(ctx, sfxVol, { dur: 0.055, filterType: "bandpass", freq: 980, q: 1.8, vol: 0.065 });
    } else {
      playNoiseBurst(ctx, sfxVol, { dur: 0.058, filterType: "bandpass", freq: 920 + Math.random() * 200, q: 1.6, vol: 0.055 });
    }
  }

  function playPrioraStart(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    // Starter crank pulses + engine catch
    for (let i = 0; i < 3; i++) {
      const d = i * 0.11;
      playOsc(ctx, sfxVol, { freq: 110, endFreq: 145, dur: 0.08, delay: d, type: "sawtooth", vol: 0.07 });
      playNoiseBurst(ctx, sfxVol, { dur: 0.06, delay: d, filterType: "bandpass", freq: 450, q: 2.0, vol: 0.08 });
    }
    playOsc(ctx, sfxVol, { freq: 58, endFreq: 112, dur: 0.32, delay: 0.33, type: "sawtooth", vol: 0.11 });
    playOsc(ctx, sfxVol, { freq: 112, endFreq: 68, dur: 0.38, delay: 0.65, type: "sawtooth", vol: 0.09 });
  }

  function stopPrioraEngine() {
    if (!engine.active) return;
    engine.active = false;
    try {
      if (engine.gain && engine.ctx) {
        engine.gain.gain.setTargetAtTime(0.0001, engine.ctx.currentTime, 0.04);
      }
      setTimeout(() => {
        try { engine.osc1 && engine.osc1.stop(); } catch (_) {}
        try { engine.osc2 && engine.osc2.stop(); } catch (_) {}
        engine.osc1 = null;
        engine.osc2 = null;
        engine.filter = null;
        engine.gain = null;
      }, 180);
    } catch (_) {
      engine.osc1 = null;
      engine.osc2 = null;
    }
  }

  function updatePrioraEngine(ctx, active, speedRatio, paused, sfxVol) {
    if (!ctx || !active || paused || sfxVol <= 0.001) {
      stopPrioraEngine();
      return;
    }
    if (!engine.active) {
      try {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc1.type = "sawtooth";
        osc2.type = "triangle";
        osc1.frequency.value = 38;
        osc2.frequency.value = 76;
        filter.type = "lowpass";
        filter.frequency.value = 180;
        filter.Q.value = 2.4;
        gain.gain.value = 0.0001;
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        engine.active = true;
        engine.osc1 = osc1;
        engine.osc2 = osc2;
        engine.filter = filter;
        engine.gain = gain;
        engine.ctx = ctx;
      } catch (_) {
        return;
      }
    }
    try {
      const r = Math.max(0, Math.min(1, speedRatio));
      const baseHz = 36 + r * 52;
      const t = ctx.currentTime;
      engine.osc1.frequency.setTargetAtTime(baseHz, t, 0.06);
      engine.osc2.frequency.setTargetAtTime(baseHz * 2.01, t, 0.06);
      engine.filter.frequency.setTargetAtTime(175 + r * 360, t, 0.07);
      engine.gain.gain.setTargetAtTime((0.05 + r * 0.06) * sfxVol, t, 0.06);
    } catch (_) {}
  }

  function stopFactoryAmbience() {
    if (!factory.active) return;
    factory.active = false;
    try {
      if (factory.ctx) {
        const t = factory.ctx.currentTime;
        if (factory.droneGain) factory.droneGain.gain.setTargetAtTime(0.0001, t, 0.08);
        if (factory.noiseGain) factory.noiseGain.gain.setTargetAtTime(0.0001, t, 0.08);
      }
      setTimeout(() => {
        try { factory.droneOsc && factory.droneOsc.stop(); } catch (_) {}
        try { factory.noiseSrc && factory.noiseSrc.stop(); } catch (_) {}
        factory.droneOsc = null;
        factory.droneGain = null;
        factory.noiseSrc = null;
        factory.noiseFilter = null;
        factory.noiseGain = null;
      }, 240);
    } catch (_) {}
  }

  function updateFactoryAmbience(ctx, active, paused, sfxVol) {
    if (!ctx || !active || paused || sfxVol <= 0.001) {
      stopFactoryAmbience();
      return;
    }
    if (!factory.active) {
      try {
        const droneOsc = ctx.createOscillator();
        const droneGain = ctx.createGain();
        droneOsc.type = "sine";
        droneOsc.frequency.value = 54;
        droneGain.gain.value = 0.0001;
        droneOsc.connect(droneGain);
        droneGain.connect(ctx.destination);
        droneOsc.start();

        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = ensureNoiseBuffer(ctx);
        noiseSrc.loop = true;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.value = 240;
        noiseFilter.Q.value = 0.9;
        const noiseGain = ctx.createGain();
        noiseGain.gain.value = 0.0001;
        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noiseSrc.start();

        factory.active = true;
        factory.droneOsc = droneOsc;
        factory.droneGain = droneGain;
        factory.noiseSrc = noiseSrc;
        factory.noiseFilter = noiseFilter;
        factory.noiseGain = noiseGain;
        factory.ctx = ctx;
        nextValveSoundAt = performance.now() + 2200;
      } catch (_) {
        return;
      }
    }
    try {
      const t = ctx.currentTime;
      const pulse = 0.85 + Math.sin(performance.now() * 0.004) * 0.15;
      factory.droneGain.gain.setTargetAtTime(0.032 * sfxVol * pulse, t, 0.12);
      factory.noiseGain.gain.setTargetAtTime(0.028 * sfxVol, t, 0.12);

      const now = performance.now();
      if (now >= nextValveSoundAt) {
        nextValveSoundAt = now + 3800 + Math.random() * 2600;
        playNoiseBurst(ctx, sfxVol, {
          dur: 0.24,
          filterType: "highpass",
          freq: 2100,
          endFreq: 1100,
          q: 1.5,
          vol: 0.06,
        });
      }
    } catch (_) {}
  }

  function stopStreetAmbience() {
    if (!streetWind.active) return;
    streetWind.active = false;
    try {
      if (streetWind.gain && streetWind.ctx) {
        streetWind.gain.gain.setTargetAtTime(0.0001, streetWind.ctx.currentTime, 0.08);
      }
      setTimeout(() => {
        try { streetWind.noiseSrc && streetWind.noiseSrc.stop(); } catch (_) {}
        try { streetWind.lfo && streetWind.lfo.stop(); } catch (_) {}
        streetWind.noiseSrc = null;
        streetWind.filter = null;
        streetWind.lfo = null;
        streetWind.lfoGain = null;
        streetWind.gain = null;
      }, 240);
    } catch (_) {}
  }

  function updateStreetAmbience(ctx, active, fogDensity, paused, sfxVol) {
    if (!ctx || !active || paused || sfxVol <= 0.001) {
      stopStreetAmbience();
      return;
    }
    if (!streetWind.active) {
      try {
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = ensureNoiseBuffer(ctx);
        noiseSrc.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 380;
        filter.Q.value = 1.6;

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = "sine";
        lfo.frequency.value = 0.22;
        lfoGain.gain.value = 140;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        const gain = ctx.createGain();
        gain.gain.value = 0.0001;
        noiseSrc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noiseSrc.start();
        lfo.start();

        streetWind.active = true;
        streetWind.noiseSrc = noiseSrc;
        streetWind.filter = filter;
        streetWind.lfo = lfo;
        streetWind.lfoGain = lfoGain;
        streetWind.gain = gain;
        streetWind.ctx = ctx;
      } catch (_) {
        return;
      }
    }
    try {
      const t = ctx.currentTime;
      const fog = Math.max(0.1, Math.min(1.0, Number(fogDensity) || 0.45));
      streetWind.filter.frequency.setTargetAtTime(440 - fog * 150, t, 0.2);
      streetWind.gain.gain.setTargetAtTime((0.022 + fog * 0.025) * sfxVol, t, 0.15);
    } catch (_) {}
  }

  function stopShopAmbience() {
    if (!shopHum.active) return;
    shopHum.active = false;
    try {
      if (shopHum.ctx) {
        const t = shopHum.ctx.currentTime;
        if (shopHum.oscGain) shopHum.oscGain.gain.setTargetAtTime(0.0001, t, 0.08);
        if (shopHum.noiseGain) shopHum.noiseGain.gain.setTargetAtTime(0.0001, t, 0.08);
      }
      setTimeout(() => {
        try { shopHum.osc1 && shopHum.osc1.stop(); } catch (_) {}
        try { shopHum.osc2 && shopHum.osc2.stop(); } catch (_) {}
        try { shopHum.noiseSrc && shopHum.noiseSrc.stop(); } catch (_) {}
        shopHum.osc1 = null;
        shopHum.osc2 = null;
        shopHum.oscGain = null;
        shopHum.noiseSrc = null;
        shopHum.noiseFilter = null;
        shopHum.noiseGain = null;
      }, 240);
    } catch (_) {}
  }

  function updateShopAmbience(ctx, active, paused, sfxVol) {
    if (!ctx || !active || paused || sfxVol <= 0.001) {
      stopShopAmbience();
      return;
    }
    if (!shopHum.active) {
      try {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc1.type = "sine";
        osc2.type = "triangle";
        osc1.frequency.value = 50;
        osc2.frequency.value = 100;
        oscGain.gain.value = 0.0001;
        osc1.connect(oscGain);
        osc2.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc1.start();
        osc2.start();

        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = ensureNoiseBuffer(ctx);
        noiseSrc.loop = true;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.value = 390;
        noiseFilter.Q.value = 1.4;
        const noiseGain = ctx.createGain();
        noiseGain.gain.value = 0.0001;
        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noiseSrc.start();

        shopHum.active = true;
        shopHum.osc1 = osc1;
        shopHum.osc2 = osc2;
        shopHum.oscGain = oscGain;
        shopHum.noiseSrc = noiseSrc;
        shopHum.noiseFilter = noiseFilter;
        shopHum.noiseGain = noiseGain;
        shopHum.ctx = ctx;
      } catch (_) {
        return;
      }
    }
    try {
      const t = ctx.currentTime;
      shopHum.oscGain.gain.setTargetAtTime(0.022 * sfxVol, t, 0.12);
      shopHum.noiseGain.gain.setTargetAtTime(0.018 * sfxVol, t, 0.12);
    } catch (_) {}
  }

  function playRangeAkShot(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    // Crisp bolt snap + punchy indoor rifle crack + concrete range reverb + brass clink
    playOsc(ctx, sfxVol * 0.62, { type: "triangle", f0: 175, f1: 42, dur: 0.075, peak: 0.24 });
    playNoiseBurst(ctx, sfxVol * 0.95, { dur: 0.13, filterType: "lowpass", freq: 2400, freqEnd: 520, peak: 0.36 });
    playNoiseBurst(ctx, sfxVol * 0.45, { dur: 0.24, delay: 0.032, filterType: "bandpass", freq: 780, freqEnd: 340, q: 1.1, peak: 0.14 });
    playOsc(ctx, sfxVol * 0.35, { type: "sine", f0: 3350, f1: 2850, dur: 0.055, delay: 0.16, peak: 0.045 });
  }

  function playRangeTargetHit(ctx, sfxVol, zoneKind = "body") {
    if (!ctx || sfxVol <= 0.001) return;
    if (zoneKind === "bullseye" || zoneKind === "head") {
      playOsc(ctx, sfxVol * 0.72, { type: "triangle", f0: 1180, f1: 520, dur: 0.09, peak: 0.18 });
      playNoiseBurst(ctx, sfxVol * 0.65, { dur: 0.06, filterType: "bandpass", freq: 2100, q: 1.5, peak: 0.18 });
    } else {
      playOsc(ctx, sfxVol * 0.65, { type: "sine", f0: 290, f1: 115, dur: 0.09, peak: 0.22 });
      playNoiseBurst(ctx, sfxVol * 0.55, { dur: 0.07, filterType: "lowpass", freq: 1150, peak: 0.18 });
    }
    // Rail clank as target folds back
    playOsc(ctx, sfxVol * 0.42, { type: "square", f0: 460, f1: 220, dur: 0.11, delay: 0.04, peak: 0.07 });
  }

  function playRangeMiss(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol * 0.55, { type: "sawtooth", f0: 190, f1: 148, dur: 0.15, peak: 0.13 });
  }

  function playRangeFail(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol * 0.65, { type: "sawtooth", f0: 245, f1: 155, dur: 0.18, peak: 0.16 });
    playOsc(ctx, sfxVol * 0.65, { type: "sawtooth", f0: 185, f1: 105, dur: 0.34, delay: 0.18, peak: 0.18 });
  }

  function playRangeReload(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playNoiseBurst(ctx, sfxVol * 0.5, { dur: 0.04, filterType: "bandpass", freq: 1600, q: 2.0, peak: 0.12 });
    playOsc(ctx, sfxVol * 0.5, { type: "square", f0: 620, f1: 420, dur: 0.045, delay: 0.26, peak: 0.09 });
    playNoiseBurst(ctx, sfxVol * 0.6, { dur: 0.06, delay: 0.52, filterType: "bandpass", freq: 2200, q: 2.4, peak: 0.16 });
    playOsc(ctx, sfxVol * 0.55, { type: "triangle", f0: 880, f1: 310, dur: 0.06, delay: 0.55, peak: 0.12 });
  }

  function playSlotLeverPull(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    // Heavy iron lever clunk + geared ratchet clicks + spring snap
    playOsc(ctx, sfxVol * 0.85, { type: "triangle", f0: 210, f1: 72, dur: 0.12, peak: 0.24 });
    playNoiseBurst(ctx, sfxVol * 0.65, { dur: 0.07, filterType: "bandpass", freq: 950, q: 1.8, peak: 0.16 });
    for (let i = 0; i < 4; i++) {
      playOsc(ctx, sfxVol * 0.55, { type: "square", f0: 520 + i * 90, f1: 340, dur: 0.025, delay: 0.05 + i * 0.036, peak: 0.09 });
    }
    playOsc(ctx, sfxVol * 0.7, { type: "sine", f0: 140, f1: 320, dur: 0.09, delay: 0.21, peak: 0.16 });
  }

  function playSlotReelTick(ctx, sfxVol, pitchMult = 1) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol * 0.42, { type: "triangle", f0: 640 * pitchMult, f1: 280 * pitchMult, dur: 0.022, peak: 0.075 });
  }

  function playSlotReelStop(ctx, sfxVol, reelIdx = 0, nearSeven = false) {
    if (!ctx || sfxVol <= 0.001) return;
    const base = 150 + reelIdx * 24;
    playOsc(ctx, sfxVol * 0.8, { type: "triangle", f0: base, f1: 58, dur: 0.11, peak: 0.25 });
    playNoiseBurst(ctx, sfxVol * 0.5, { dur: 0.045, filterType: "lowpass", freq: 1100, peak: 0.14 });
    playOsc(ctx, sfxVol * 0.55, { type: "sine", f0: 720 + reelIdx * 140, f1: 720 + reelIdx * 140, dur: 0.08, delay: 0.01, peak: 0.11 });
    if (nearSeven) {
      playOsc(ctx, sfxVol * 0.7, { type: "sine", f0: 1046, f1: 1396, dur: 0.26, delay: 0.04, peak: 0.16 });
    }
  }

  function playSlotWin(ctx, sfxVol, tier = 1) {
    if (!ctx || sfxVol <= 0.001) return;
    const notes = tier >= 3
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
      : tier === 2
        ? [493.88, 622.25, 739.99, 987.77, 1244.5]
        : [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      playOsc(ctx, sfxVol * 0.72, { type: "triangle", f0: f, f1: f * 1.01, dur: 0.22, delay: idx * 0.065, peak: 0.16 });
    });
    for (let c = 0; c < 4 + tier * 2; c++) {
      playOsc(ctx, sfxVol * 0.45, { type: "sine", f0: 2100 + (c % 3) * 320, f1: 1850, dur: 0.06, delay: 0.18 + c * 0.055, peak: 0.08 });
    }
  }

  function playSlotFogPenalty(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol * 0.8, { type: "sawtooth", f0: 195, f1: 72, dur: 0.34, peak: 0.19 });
    playOsc(ctx, sfxVol * 0.75, { type: "sawtooth", f0: 142, f1: 54, dur: 0.44, delay: 0.14, peak: 0.2 });
    playNoiseBurst(ctx, sfxVol * 0.45, { dur: 0.25, filterType: "lowpass", freq: 520, peak: 0.14 });
  }

  function playSlotJackpotAlarm(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093];
    fanfare.forEach((f, i) => {
      playOsc(ctx, Math.min(1.0, sfxVol * 0.9), { type: "sawtooth", f0: f, f1: f * 1.02, dur: 0.36, delay: i * 0.07, peak: 0.18 });
      playOsc(ctx, Math.min(1.0, sfxVol * 0.75), { type: "square", f0: f * 0.5, f1: f * 0.5, dur: 0.32, delay: i * 0.07, peak: 0.13 });
    });
    for (let k = 0; k < 8; k++) {
      playOsc(ctx, Math.min(1.0, sfxVol * 0.8), { type: "sine", f0: k % 2 === 0 ? 1180 : 1580, f1: k % 2 === 0 ? 1580 : 1180, dur: 0.16, delay: 0.4 + k * 0.18, peak: 0.14 });
    }
  }

  // ===== MYTISHCHI BGM (replaced by real MP3 playback in game.js) =====
  function stopMytishchiMusic() {}

  function updateMytishchiMusic() {}

  function playArturHi(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol * 0.65, { type: "sine", f0: 587, f1: 880, dur: 0.14, peak: 0.15 });
    playOsc(ctx, sfxVol * 0.55, { type: "triangle", f0: 880, f1: 1175, dur: 0.18, delay: 0.09, peak: 0.14 });
  }

  function playArturVoid(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol * 0.9, { type: "sawtooth", f0: 320, f1: 42, dur: 0.65, peak: 0.25 });
    playNoiseBurst(ctx, sfxVol * 0.85, { dur: 0.5, filterType: "lowpass", freq: 1400, freqEnd: 120, peak: 0.3 });
  }

  function playBubblePop(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playOsc(ctx, sfxVol * 0.55, { type: "sine", f0: 520, f1: 1280, dur: 0.075, peak: 0.14 });
  }

  function playMytSplash(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    playNoiseBurst(ctx, sfxVol * 0.55, { dur: 0.18, filterType: "bandpass", freq: 950, q: 1.2, peak: 0.16 });
    playOsc(ctx, sfxVol * 0.55, { type: "sine", f0: 523.25, f1: 783.99, dur: 0.14, delay: 0.04, peak: 0.12 });
    playOsc(ctx, sfxVol * 0.55, { type: "sine", f0: 1046.5, f1: 1318.5, dur: 0.16, delay: 0.11, peak: 0.11 });
  }

  function playCarwashCycle(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    // Pressurized water jets + spinning soft brushes + bright Frutiger Aero chime
    playNoiseBurst(ctx, sfxVol * 0.72, { dur: 0.65, delay: 0, filterType: "bandpass", freq: 1850, endFreq: 1150, q: 1.1, vol: 0.16 });
    playNoiseBurst(ctx, sfxVol * 0.60, { dur: 0.85, delay: 0.35, filterType: "highpass", freq: 2200, endFreq: 1400, q: 0.9, vol: 0.14 });
    playOsc(ctx, sfxVol * 0.55, { type: "sine", freq: 587.33, endFreq: 880, dur: 0.18, delay: 0.05, vol: 0.09 });
    playOsc(ctx, sfxVol * 0.55, { type: "triangle", freq: 880, endFreq: 1174.66, dur: 0.22, delay: 0.18, vol: 0.09 });
    playOsc(ctx, sfxVol * 0.60, { type: "sine", freq: 1174.66, endFreq: 1567.98, dur: 0.28, delay: 0.34, vol: 0.09 });
  }

  function playFoamBurst(ctx, sfxVol) {
    if (!ctx || sfxVol <= 0.001) return;
    // Whooshing foam jet + playful ascending soap bubble pops
    playNoiseBurst(ctx, sfxVol * 0.7, { dur: 0.38, delay: 0, filterType: "bandpass", freq: 1100, endFreq: 2600, q: 1.4, vol: 0.17 });
    for (let i = 0; i < 4; i++) {
      playOsc(ctx, sfxVol * 0.6, { type: "sine", freq: 460 + i * 165, endFreq: 1020 + i * 210, dur: 0.09, delay: 0.06 + i * 0.075, vol: 0.11 });
    }
  }

  function playShowerLift(ctx, sfxVol, goingUp = true) {
    if (!ctx || sfxVol <= 0.001) return;
    // Frutiger Aero crystal shower-elevator mist whoosh + harmonic ascending/descending chime
    playNoiseBurst(ctx, sfxVol * 0.68, {
      dur: 0.72,
      delay: 0,
      filterType: "bandpass",
      freq: goingUp ? 850 : 2100,
      endFreq: goingUp ? 2500 : 750,
      q: 1.2,
      vol: 0.16,
    });
    const notes = goingUp ? [523.25, 659.25, 783.99, 1046.5] : [1046.5, 783.99, 659.25, 523.25];
    notes.forEach((f, idx) => {
      playOsc(ctx, sfxVol * 0.65, {
        type: "sine",
        freq: f,
        endFreq: f * (goingUp ? 1.03 : 0.98),
        dur: 0.24,
        delay: 0.06 + idx * 0.11,
        vol: 0.10,
      });
    });
  }

  function playLegendaryReveal(ctx, vol) {
    if (!ctx || vol <= 0.001) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      playOsc(ctx, vol, { type: "triangle", freq: f, endFreq: f, dur: 0.55, delay: idx * 0.055, vol: 0.13 });
      playOsc(ctx, vol, { type: "sine", freq: f * 2, endFreq: f * 2, dur: 0.40, delay: idx * 0.055, vol: 0.06 });
    });
  }

  function playAuctionGavel(ctx, vol) {
    if (!ctx || vol <= 0.001) return;
    playOsc(ctx, vol, { type: "triangle", freq: 185, endFreq: 72, dur: 0.12, delay: 0, vol: 0.24 });
    playOsc(ctx, vol, { type: "triangle", freq: 195, endFreq: 75, dur: 0.14, delay: 0.14, vol: 0.24 });
    playNoiseBurst(ctx, vol, { dur: 0.07, delay: 0, filterType: "lowpass", freq: 1100, vol: 0.14 });
    playNoiseBurst(ctx, vol, { dur: 0.08, delay: 0.14, filterType: "lowpass", freq: 1100, vol: 0.14 });
  }

  function playRaceCountdownBeep(ctx, vol, isGo = false) {
    if (!ctx || vol <= 0.001) return;
    if (isGo) {
      playOsc(ctx, vol, { type: "square", freq: 880, endFreq: 880, dur: 0.36, delay: 0, vol: 0.16 });
      playOsc(ctx, vol, { type: "triangle", freq: 1318.5, endFreq: 1318.5, dur: 0.42, delay: 0, vol: 0.14 });
    } else {
      playOsc(ctx, vol, { type: "square", freq: 440, endFreq: 440, dur: 0.16, delay: 0, vol: 0.14 });
    }
  }

  function playNitroBoost(ctx, vol) {
    if (!ctx || vol <= 0.001) return;
    playOsc(ctx, vol, { type: "sawtooth", freq: 260, endFreq: 980, dur: 0.34, delay: 0, vol: 0.12 });
    playNoiseBurst(ctx, vol, { dur: 0.38, delay: 0, filterType: "bandpass", freq: 1400, q: 0.9, vol: 0.16 });
  }

  function playPrioraYeet(ctx, vol) {
    if (!ctx || vol <= 0.001) return;
    playNoiseBurst(ctx, vol, { dur: 0.10, delay: 0, filterType: "lowpass", freq: 950, vol: 0.26 });
    playOsc(ctx, vol, { type: "triangle", freq: 160, endFreq: 48, dur: 0.18, delay: 0, vol: 0.26 });
    playOsc(ctx, vol, { type: "sine", freq: 880, endFreq: 210, dur: 0.65, delay: 0.08, vol: 0.16 });
  }

  window.MurinoAudio = {
    playMeleeHit,
    playBulletHit,
    playPlayerHurt,
    playBillRustle,
    playHealTick,
    playFullHpChime,
    playEatCrunch,
    playDrinkSoda,
    playCashRegister,
    playDoorOpen,
    playBratvaShout,
    playFootstep,
    playPrioraStart,
    updatePrioraEngine,
    stopPrioraEngine,
    updateFactoryAmbience,
    stopFactoryAmbience,
    updateStreetAmbience,
    stopStreetAmbience,
    updateShopAmbience,
    stopShopAmbience,
    playRangeAkShot,
    playRangeTargetHit,
    playRangeMiss,
    playRangeFail,
    playRangeReload,
    playSlotLeverPull,
    playSlotReelTick,
    playSlotReelStop,
    playSlotWin,
    playSlotFogPenalty,
    playSlotJackpotAlarm,
    updateMytishchiMusic,
    stopMytishchiMusic,
    playArturHi,
    playArturVoid,
    playBubblePop,
    playMytSplash,
    playCarwashCycle,
    playFoamBurst,
    playShowerLift,
    playLegendaryReveal,
    playAuctionGavel,
    playRaceCountdownBeep,
    playNitroBoost,
    playPrioraYeet,
  };
})();
