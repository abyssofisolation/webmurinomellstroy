(() => {
  "use strict";

  const STORAGE_KEY = "mellstroy_tram_route_v1";
  const CACHE_TAG = "20261206f";
  const FARE_PRICE = 20;
  const BRAT_COMMISSION = 3;
  const FIRST_TRIP_REWARD = 2000;
  const BRAT_CUSTOM_VOICE_URL = `assets/brat_voice.mp3?v=${CACHE_TAG}`;

  const STATIONS = {
    depot: {
      id: "depot",
      title: "Трамвайное депо им. Гига Мыти",
      shortTitle: "Депо (Мурино)",
      bgKey: "tramDepotBg",
    },
    tumannaya: {
      id: "tumannaya",
      title: "Станция «Туманная»",
      shortTitle: "Туманная",
      bgKey: "stationTumannaya",
      biome: "murino",
    },
    promyshlennaya: {
      id: "promyshlennaya",
      title: "Станция «Промышленная»",
      shortTitle: "Промышленная",
      bgKey: "stationPromyshlennaya",
      biome: "mytishchi",
    },
    molochnoe: {
      id: "molochnoe",
      title: "Станция «Село Молочное»",
      shortTitle: "С. Молочное",
      bgKey: "stationMolochnoe",
      biome: "molochnoe",
    },
  };

  const LEGS = [
    { from: "depot", to: "tumannaya", biome: "murino", direction: "outbound" },
    { from: "tumannaya", to: "promyshlennaya", biome: "murino_to_myt", direction: "outbound" },
    { from: "promyshlennaya", to: "molochnoe", biome: "myt_to_milk", direction: "outbound" },
    { from: "molochnoe", to: "promyshlennaya", biome: "milk_to_myt", direction: "return" },
    { from: "promyshlennaya", to: "tumannaya", biome: "myt_to_murino", direction: "return" },
    { from: "tumannaya", to: "depot", biome: "murino", direction: "return" },
  ];

  // Exact seat anchors aligned with tram_interior_bg.jpg & game.js tramSolids
  const SEAT_GROUPS = [
    {
      id: "rear_bench",
      seats: [
        { x: 136, y: 262, facing: 1, underWindow: false },
        { x: 136, y: 326, facing: 1, underWindow: false },
        { x: 136, y: 390, facing: 1, underWindow: false },
      ],
    },
    {
      id: "upper_left",
      seats: [
        { x: 335, y: 274, facing: -1, underWindow: true },
        { x: 468, y: 274, facing: -1, underWindow: true },
      ],
    },
    {
      id: "lower_left",
      seats: [
        { x: 324, y: 410, facing: -1, underWindow: false },
        { x: 460, y: 410, facing: -1, underWindow: false },
      ],
    },
    {
      id: "upper_right",
      seats: [
        { x: 685, y: 274, facing: -1, underWindow: true },
        { x: 783, y: 274, facing: -1, underWindow: true },
        { x: 886, y: 274, facing: -1, underWindow: true },
      ],
    },
    {
      id: "lower_right",
      seats: [
        { x: 685, y: 410, facing: -1, underWindow: false },
        { x: 781, y: 410, facing: -1, underWindow: false },
      ],
    },
  ];

  const STANDING_SPOTS = [
    { x: 230, y: 344 },
    { x: 590, y: 344 },
    { x: 960, y: 344 },
  ];

  const DOOR_SPOTS = {
    rear: { x: 232, y: 462 },
    middle: { x: 590, y: 472 },
    front: { x: 1018, y: 454 },
  };

  const CAB_SEAT = { x: 1062, y: 286 };

  const BABKA_CHATTER_PAIRS = [
    [
      { who: 0, text: "Ой, Семёновна, опять в Мурино туман густой — собаки в подъезд жмутся!" },
      { who: 1, text: "Ага, зато трамвай вон починили! Даже песочницу новую прикрутили." },
      { who: 0, text: "Лишь бы провода на повороте в Мытищах не оборвало, дай бог здоровья водителю!" },
    ],
    [
      { who: 0, text: "Слышала, в Мытищах душ прям посреди дороги поставили — с пузырями!" },
      { who: 1, text: "Так там мытята моются, чистоту наводят. Культура, не то что у Приоры!" },
    ],
    [
      { who: 0, text: "В Селе Молочном, говорят, пауки размером с корову на крышах сидят..." },
      { who: 1, text: "Тьфу, страсти-то какие! Но молоко у них всё равно наваристое!" },
    ],
    [
      { who: 0, text: "Гляди, какой кондуктор строгий пошёл — прямо взгляд как из фильма!" },
      { who: 1, text: "И правильно, зайцев тут гонять надо, чтоб порядок в дельфине был!" },
    ],
  ];

  const BABKA_DISPLAY_NAMES = ["Баба Клава", "Баба Люба", "Баба Зина", "Баба Рая", "Баба Тома"];
  const PRIORA_DISPLAY_NAMES = ["Арсен (Приора)", "Руслан с района", "Каха (Заниженный)"];
  const MYT_DISPLAY_NAMES = ["Мытя-Пенный", "Чистомытя", "Большой Мытя", "Спасатель Мытя"];
  const BANK_NAMES = ["МУРИНО-БАНК", "МЫТИЩИ PAY", "ФОГ-КАРД"];

  let api = null;
  let routeSprites = {};
  let customBratVoiceAudio = null;

  let save = {
    firstRouteDone: false,
    bratHired: false,
    tripsCompleted: 0,
    totalEarned: 0,
    bratTotalPaid: 0,
  };

  let debugLegDuration = 0;

  const rt = {
    active: false,
    phase: "idle", // idle | cut_walk | cut_sit | cut_rollout | cut_banner | cruising | stop_boarding | stop_fare | event | depot_arrive
    phaseTimer: 0,
    time: 0,
    viewMode: "exterior", // exterior | interior
    legIdx: 0,
    legTimer: 0,
    legDuration: 75,
    lastRolledDuration: 75,
    worldOffset: 0,
    speedFactor: 0,
    stationApproach: 0,
    currentStopId: "depot",
    boardingQueue: [],
    boardingCursor: 0,
    boardingTotal: 0,
    boardingDelay: 0,
    passengers: [],
    nextPaxId: 1,
    tripEarned: 0,
    tripPaxCount: 0,
    tripBratCut: 0,
    bratOfferShownThisTrip: false,
    fareStepTimer: 0,
    activeEvent: null,
    babkaChatCooldown: 7.5,
    babkaChatBubble: null,
    flyingObjects: [],
    looseCoins: [],
    glassShards: [],
    ticketSparks: [],
    cutMellX: 520,
    cutMellY: 348,
    cutMellPhase: 0,
    cutLeverPull: 0,
    cutTramX: 175,
    cutJacks: [],
    camZoom: 1,
    camFocusX: 640,
    camFocusY: 360,
    speedLines: [],
    sparkles: [],
    bubbles: [],
    snowflakes: [],
    fareMinigame: {
      open: false,
      pax: null,
      mode: "cash",
      given: 0,
      changeNeed: 0,
      picked: [],
      terminalGrabbed: false,
      swipeProgress: 0,
      swipeApproved: false,
      dragging: false,
      ticketLock: false,
    },
    brat: {
      x: 590,
      y: 346,
      targetX: 590,
      targetY: 346,
      facing: 1,
      walking: false,
      emotion: "neutral",
      hasGun: false,
      walkPhase: 0,
    },
    depotCloud: {
      visible: false,
      alpha: 0,
      fadingOut: false,
      emotion: "calm",
      x: 455,
      y: 626,
      dialogOpen: false,
      rewardGranted: false,
    },
    emotionTimer: null,
    toastTimer: null,
  };

  function els() {
    return {
      root: document.getElementById("game-root"),
      launchBtn: document.getElementById("tram-launch-btn"),
      routeHud: document.getElementById("tram-route-hud"),
      routeLeg: document.getElementById("tram-route-leg"),
      routeTimer: document.getElementById("tram-route-timer"),
      routePax: document.getElementById("tram-route-pax"),
      routeEarned: document.getElementById("tram-route-earned"),
      routeCrumbs: document.getElementById("tram-route-breadcrumbs"),
      viewToggleBtn: document.getElementById("tram-view-toggle-btn"),
      hireBratHudBtn: document.getElementById("tram-hire-brat-hud-btn"),
      chapterBanner: document.getElementById("tram-chapter-banner"),
      confettiLayer: document.getElementById("tram-confetti-layer"),
      fareOverlay: document.getElementById("tram-fare-overlay"),
      farePortrait: document.getElementById("tram-fare-portrait"),
      fareQueue: document.getElementById("tram-fare-queue"),
      fareName: document.getElementById("tram-fare-name"),
      fareSpeech: document.getElementById("tram-fare-speech"),
      fareCashPane: document.getElementById("tram-fare-cash-pane"),
      fareGiven: document.getElementById("tram-fare-given"),
      fareChangeNeed: document.getElementById("tram-fare-change-need"),
      fareChangePicked: document.getElementById("tram-fare-change-picked"),
      fareHandedTray: document.getElementById("tram-fare-handed-tray"),
      farePickedChips: document.getElementById("tram-fare-picked-chips"),
      fareCashMsg: document.getElementById("tram-fare-cash-msg"),
      fareConfirmBtn: document.getElementById("tram-fare-confirm-btn"),
      fareResetBtn: document.getElementById("tram-fare-reset-btn"),
      fareDrawer: document.getElementById("tram-fare-drawer"),
      fareCardPane: document.getElementById("tram-fare-card-pane"),
      grabTermBtn: document.getElementById("tram-grab-terminal-btn"),
      posMachine: document.getElementById("tram-pos-machine"),
      posScreen: document.getElementById("tram-pos-screen"),
      swipeTrack: document.getElementById("tram-swipe-track"),
      swipeFill: document.getElementById("tram-swipe-fill"),
      swipeCard: document.getElementById("tram-swipe-card"),
      bankCardLabel: document.getElementById("tram-bank-card-label"),
      returnCardBtn: document.getElementById("tram-return-card-btn"),
      ticketFly: document.getElementById("tram-ticket-fly"),
      emotionPip: document.getElementById("tram-emotion-pip"),
      emotionCanvas: document.getElementById("tram-emotion-canvas"),
      emotionVideo: document.getElementById("tram-emotion-video"),
      emotionLabel: document.getElementById("tram-emotion-label"),
      tripToast: document.getElementById("tram-trip-toast"),
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          save.firstRouteDone = Boolean(parsed.firstRouteDone);
          save.bratHired = Boolean(parsed.bratHired);
          save.tripsCompleted = Number(parsed.tripsCompleted) || 0;
          save.totalEarned = Number(parsed.totalEarned) || 0;
          save.bratTotalPaid = Number(parsed.bratTotalPaid) || 0;
        }
      }
    } catch (_) {}
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  function preloadAssets() {
    const loadImg = (src) => {
      const im = new Image();
      im.src = `${src}?v=${CACHE_TAG}`;
      return im;
    };
    routeSprites = {
      stationTumannaya: loadImg("assets/station_tumannaya.jpg"),
      stationPromyshlennaya: loadImg("assets/station_promyshlennaya.jpg"),
      stationMolochnoe: loadImg("assets/station_molochnoe.jpg"),
      bratWave: loadImg("assets/brat_wave.png"),
      bratNeutral: loadImg("assets/brat_neutral.png"),
      bratAngry: loadImg("assets/brat_angry.png"),
      bratWorld: loadImg("assets/brat_world.png"),
      fogCoin: loadImg("assets/fog_coin.png"),
      tramTicket: loadImg("assets/tram_ticket.png"),
      mellSeated: loadImg("assets/mell_seated.png"),
      follarBill: loadImg("assets/follar_bill.png"),
      gunPm: loadImg("assets/gun_pm.png"),
      borderMytya: loadImg("assets/border_mytya.png"),
      lifeguardMyt: loadImg("assets/lifeguard_myt.png"),
      mytBigMyt: loadImg("assets/mytishchi_big_myt.png"),
      mytArtur: loadImg("assets/mytishchi_artur.png"),
    };
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function formatTimer(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? "0" : ""}${r}`;
  }

  function getBubbleDuration(text) {
    return clamp(1.35 + String(text || "").length * 0.052, 2.5, 5.4);
  }

  function sfxVolume() {
    return api && api.settings ? clamp(api.settings.sfxVol ?? 0.6, 0, 1) : 0.6;
  }

  function playTone(freq, freqEnd, dur, type, volMul) {
    const ac = api ? api.audioCtx : null;
    if (!ac) return;
    try {
      if (ac.state === "suspended") ac.resume().catch(() => {});
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd && freqEnd !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
      }
      const v = Math.max(0.001, (volMul || 0.16) * sfxVolume());
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(v, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  function playNoiseImpact(dur, cutoff, volMul) {
    const ac = api ? api.audioCtx : null;
    if (!ac) return;
    try {
      if (ac.state === "suspended") ac.resume().catch(() => {});
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      const flt = ac.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = cutoff || 1400;
      const g = ac.createGain();
      g.gain.value = clamp((volMul || 0.25) * sfxVolume(), 0, 0.9);
      src.connect(flt);
      flt.connect(g);
      g.connect(ac.destination);
      src.start();
    } catch (_) {}
  }

  function playGlassShatterSfx() {
    playNoiseImpact(0.45, 3600, 0.34);
    setTimeout(() => playTone(2200, 920, 0.14, "sine", 0.12), 20);
    setTimeout(() => playTone(3100, 1480, 0.16, "triangle", 0.1), 70);
    setTimeout(() => playTone(1850, 740, 0.18, "sine", 0.09), 140);
  }

  function playFanfareSfx() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, n * 1.01, 0.35, "triangle", 0.16), idx * 95);
    });
  }

  function playTicketPunchSfx() {
    playNoiseImpact(0.09, 2400, 0.2);
    playTone(880, 1240, 0.08, "sine", 0.1);
  }

  function playCoinShakeSfx() {
    playTone(1350, 1820, 0.09, "sine", 0.11);
    setTimeout(() => playTone(1640, 2120, 0.09, "sine", 0.11), 65);
  }

  function playBratCustomVoice() {
    if (!BRAT_CUSTOM_VOICE_URL) {
      playTone(170, 95, 0.28, "sawtooth", 0.18);
      return;
    }
    try {
      if (!customBratVoiceAudio) {
        customBratVoiceAudio = new Audio(BRAT_CUSTOM_VOICE_URL);
      }
      customBratVoiceAudio.currentTime = 0;
      const v = api && api.settings ? clamp(api.settings.voiceVol ?? api.settings.sfxVol ?? 0.75, 0, 1) : 0.75;
      customBratVoiceAudio.volume = v;
      const p = customBratVoiceAudio.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    } catch (_) {}
  }

  function showToast(msg, durationMs) {
    const e = els();
    if (!e.tripToast) return;
    if (rt.toastTimer) clearTimeout(rt.toastTimer);
    e.tripToast.textContent = msg;
    e.tripToast.classList.remove("hidden");
    rt.toastTimer = setTimeout(() => {
      e.tripToast.classList.add("hidden");
    }, durationMs || 2800);
  }

  function playEmotionVideo(kind) {
    const e = els();
    if (!e.emotionPip || !e.emotionVideo) return;
    const isHihihi = kind === "hihihi";
    const src = isHihihi ? `assets/mell_hihihi.mp4?v=${CACHE_TAG}` : `assets/mell_business.mp4?v=${CACHE_TAG}`;
    if (e.emotionLabel) {
      e.emotionLabel.textContent = isHihihi ? "😈 ХИ-ХИ-ХИ" : "💰 ЧТО ЗА БИЗНЕС!";
    }
    if (rt.emotionTimer) {
      clearTimeout(rt.emotionTimer);
      rt.emotionTimer = null;
    }
    const vid = e.emotionVideo;
    e.emotionPip.classList.remove("hidden");
    const scratchCv = document.createElement("canvas");
    scratchCv.width = 248;
    scratchCv.height = 176;
    const sctx = scratchCv.getContext("2d", { willReadFrequently: true });
    let chromaRaf = 0;

    const pumpChroma = () => {
      if (!e.emotionPip || e.emotionPip.classList.contains("hidden")) {
        chromaRaf = 0;
        return;
      }
      if (e.emotionCanvas && sctx && vid.readyState >= 2 && vid.videoWidth > 0) {
        const cw = e.emotionCanvas.width;
        const ch = e.emotionCanvas.height;
        const dstCtx = e.emotionCanvas.getContext("2d");
        // Fit video cover/contain centered
        const scale = Math.min(cw / vid.videoWidth, ch / vid.videoHeight);
        const dw = Math.round(vid.videoWidth * scale);
        const dh = Math.round(vid.videoHeight * scale);
        const dx = Math.floor((cw - dw) * 0.5);
        const dy = Math.floor(ch - dh);
        sctx.clearRect(0, 0, cw, ch);
        sctx.drawImage(vid, dx, dy, dw, dh);
        const imgData = sctx.getImageData(0, 0, cw, ch);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          if (g > 110 && g - r > 34 && g - b > 32) {
            d[i + 3] = 0;
          } else if (g > 95 && g - r > 18 && g - b > 16) {
            d[i + 3] = Math.min(d[i + 3], 130);
            d[i + 1] = Math.round((r + b) * 0.5);
          }
        }
        sctx.putImageData(imgData, 0, 0);
        if (dstCtx) {
          dstCtx.clearRect(0, 0, cw, ch);
          const bgGrad = dstCtx.createRadialGradient(cw * 0.5, ch * 0.42, 10, cw * 0.5, ch * 0.5, cw * 0.72);
          bgGrad.addColorStop(0, "rgba(250, 204, 21, 0.34)");
          bgGrad.addColorStop(0.55, "rgba(14, 165, 233, 0.18)");
          bgGrad.addColorStop(1, "rgba(15, 23, 42, 0.96)");
          dstCtx.fillStyle = bgGrad;
          dstCtx.fillRect(0, 0, cw, ch);
          dstCtx.drawImage(scratchCv, 0, 0);
        }
      }
      chromaRaf = requestAnimationFrame(pumpChroma);
    };

    try {
      vid.pause();
      if (vid.getAttribute("data-src") !== src) {
        vid.setAttribute("data-src", src);
        vid.src = src;
      }
      vid.currentTime = 0;
      vid.loop = false;
      const vol = api && api.settings ? clamp(api.settings.voiceVol ?? api.settings.sfxVol ?? 0.7, 0, 1) : 0.7;
      vid.volume = vol;
      vid.muted = vol <= 0.02;
      const onEnd = () => {
        if (chromaRaf) cancelAnimationFrame(chromaRaf);
        chromaRaf = 0;
        if (e.emotionPip) e.emotionPip.classList.add("hidden");
      };
      vid.onended = onEnd;
      chromaRaf = requestAnimationFrame(pumpChroma);
      const pr = vid.play();
      if (pr && typeof pr.catch === "function") {
        pr.catch(() => {
          vid.muted = true;
          vid.play().catch(() => {});
        });
      }
      rt.emotionTimer = setTimeout(onEnd, isHihihi ? 2600 : 2100);
    } catch (_) {}
  }

  function initAmbientParticles() {
    rt.snowflakes = [];
    for (let i = 0; i < 42; i++) {
      rt.snowflakes.push({
        x: Math.random() * 1280,
        y: Math.random() * 620,
        r: 1.5 + Math.random() * 2.5,
        vy: 35 + Math.random() * 45,
        vx: -25 - Math.random() * 35,
      });
    }
    rt.bubbles = [];
    for (let i = 0; i < 22; i++) {
      rt.bubbles.push({
        x: Math.random() * 1280,
        y: 60 + Math.random() * 480,
        r: 6 + Math.random() * 16,
        vy: 14 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
      });
    }
    rt.speedLines = [];
    for (let i = 0; i < 18; i++) {
      rt.speedLines.push({
        x: Math.random() * 1280,
        y: 120 + Math.random() * 430,
        len: 45 + Math.random() * 95,
        a: 0.14 + Math.random() * 0.24,
      });
    }
  }

  function getPaxVisualMeta(archetype, subtype) {
    const s = (api && api.sprites) || {};
    if (archetype === "babka") {
      const idx = clamp(subtype || 0, 0, 4);
      const sp = s.babkas && s.babkas[idx] ? s.babkas[idx] : null;
      return {
        img: sp,
        portrait: `assets/babka_${idx + 1}.png`,
        name: BABKA_DISPLAY_NAMES[idx],
        tag: "ПАССАЖИР",
      };
    }
    if (archetype === "priora") {
      const idx = clamp(subtype || 0, 0, 2);
      const sp = s.guys && s.guys[idx] ? s.guys[idx] : null;
      return {
        img: sp,
        portrait: `assets/guy_${idx + 1}.png`,
        name: PRIORA_DISPLAY_NAMES[idx],
        tag: "У ПРИОРЫ",
      };
    }
    const mytPool = [
      { sp: s.mytBigMyt || routeSprites.mytBigMyt, port: "assets/mytishchi_big_myt_portrait.jpg", name: MYT_DISPLAY_NAMES[2] },
      { sp: s.mytArtur || routeSprites.mytArtur, port: "assets/mytishchi_artur_portrait.jpg", name: MYT_DISPLAY_NAMES[0] },
      { sp: s.borderMytya || routeSprites.borderMytya, port: "assets/border_mytya_portrait.jpg", name: MYT_DISPLAY_NAMES[1] },
      { sp: s.lifeguardMyt || routeSprites.lifeguardMyt, port: "assets/lifeguard_myt_portrait.jpg", name: MYT_DISPLAY_NAMES[3] },
    ];
    const m = mytPool[clamp(subtype || 0, 0, mytPool.length - 1)];
    return {
      img: m.sp,
      portrait: m.port,
      name: m.name,
      tag: "МЫТЯ",
    };
  }

  function findOpenSeat(preferUpperWindow) {
    const taken = new Set(rt.passengers.filter((p) => p.seated).map((p) => `${p.groupId}:${p.seatSubIdx}`));
    const groups = preferUpperWindow
      ? SEAT_GROUPS.filter((g) => g.id === "upper_left" || g.id === "upper_right").concat(SEAT_GROUPS)
      : SEAT_GROUPS;
    for (const g of groups) {
      for (let i = 0; i < g.seats.length; i++) {
        if (!taken.has(`${g.id}:${i}`)) {
          return { seated: true, groupId: g.id, seatSubIdx: i, seat: g.seats[i] };
        }
      }
    }
    const standIdx = rt.passengers.filter((p) => !p.seated).length % STANDING_SPOTS.length;
    return { seated: false, groupId: null, seatSubIdx: -1, seat: STANDING_SPOTS[standIdx] };
  }

  function spawnPassenger({ archetype, subtype, paid, evaderKind, destLeg, forcedSeat }) {
    const slot = forcedSeat || findOpenSeat(evaderKind === "priora");
    const door = DOOR_SPOTS.middle;
    const meta = getPaxVisualMeta(archetype, subtype);
    const pax = {
      id: rt.nextPaxId++,
      archetype,
      subtype: subtype || 0,
      name: meta.name,
      portrait: meta.portrait,
      img: meta.img,
      x: door.x + (Math.random() * 14 - 7),
      y: door.y,
      targetX: slot.seat.x,
      targetY: slot.seat.y,
      seated: slot.seated,
      groupId: slot.groupId,
      seatSubIdx: slot.seatSubIdx,
      facing: slot.seat.facing || -1,
      walkPhase: Math.random() * 6,
      walking: true,
      ticketed: Boolean(paid),
      needsBratCheck: Boolean(paid && save.bratHired),
      evaderKind: evaderKind || null, // null | 'priora' | 'zayats'
      evaderState: evaderKind === "priora" ? "seated_wait" : evaderKind === "zayats" ? "ignored" : "normal",
      evaderStopsLeft: evaderKind === "zayats" ? 1 : 0,
      destLeg: destLeg !== undefined ? destLeg : Math.min(LEGS.length - 1, rt.legIdx + randInt(1, 2)),
      scaleY: 1,
      rotation: 0,
      alpha: 1,
    };
    rt.passengers.push(pax);
    return pax;
  }

  function findChattingBabkaPair() {
    for (const g of SEAT_GROUPS) {
      const members = rt.passengers.filter(
        (p) => p.seated && p.groupId === g.id && p.evaderState === "normal" && !p.walking
      );
      if (members.length !== 2) continue;
      if (members[0].archetype !== "babka" || members[1].archetype !== "babka") continue;
      if (Math.abs(members[0].seatSubIdx - members[1].seatSubIdx) !== 1) continue;
      members.sort((a, b) => a.seatSubIdx - b.seatSubIdx);
      return members;
    }
    return null;
  }

  function setCutsceneHudHidden(hidden) {
    const e = els();
    if (!e.root) return;
    if (hidden) e.root.classList.add("tram-cutscene-hud-hidden");
    else e.root.classList.remove("tram-cutscene-hud-hidden");
  }

  function renderRouteHud() {
    const e = els();
    if (!e.routeHud) return;
    const showHud = rt.active && !["cut_walk", "cut_sit", "cut_rollout", "cut_banner"].includes(rt.phase);
    e.routeHud.classList.toggle("hidden", !showHud);
    if (!showHud) return;

    const leg = LEGS[Math.min(rt.legIdx, LEGS.length - 1)];
    const fromSt = STATIONS[leg.from];
    const toSt = STATIONS[leg.to];

    if (e.routeLeg) {
      if (rt.phase === "stop_boarding" || rt.phase === "stop_fare") {
        const stopSt = STATIONS[rt.currentStopId] || toSt;
        e.routeLeg.textContent = `🛑 ${stopSt.title}`;
      } else if (rt.phase === "depot_arrive") {
        e.routeLeg.textContent = `🏁 ВОЗВРАЩЕНИЕ В ДЕПО`;
      } else {
        e.routeLeg.textContent = `🚋 ${fromSt.shortTitle} → ${toSt.shortTitle}`;
      }
    }

    if (e.routeTimer) {
      if (rt.phase === "cruising") {
        e.routeTimer.textContent = formatTimer(rt.legTimer);
      } else if (rt.phase === "event") {
        e.routeTimer.textContent = "ИНЦИДЕНТ";
      } else if (rt.phase === "stop_boarding" || rt.phase === "stop_fare") {
        e.routeTimer.textContent = "ОСТАНОВКА";
      } else {
        e.routeTimer.textContent = "ПРИБЫТИЕ";
      }
    }

    if (e.routePax) {
      e.routePax.textContent = `👥 ${rt.passengers.length} пасс.`;
    }

    if (e.routeEarned) {
      const net = rt.tripEarned;
      e.routeEarned.textContent = save.bratHired
        ? `💰 +${net} $F (Брат: ${rt.tripBratCut} $F)`
        : `💰 +${net} $F`;
    }

    if (e.viewToggleBtn) {
      e.viewToggleBtn.textContent =
        rt.viewMode === "exterior" ? "👁️ ВИД: САЛОН [TAB]" : "👁️ ВИД: СНАРУЖИ [TAB]";
    }

    if (e.hireBratHudBtn) {
      e.hireBratHudBtn.classList.toggle("hidden", save.bratHired || !rt.bratOfferShownThisTrip);
    }

    if (e.routeCrumbs) {
      const stopSeq = ["depot", "tumannaya", "promyshlennaya", "molochnoe", "promyshlennaya", "tumannaya", "depot"];
      const activeIdx =
        rt.phase === "stop_boarding" || rt.phase === "stop_fare"
          ? rt.legIdx + 1
          : rt.phase === "depot_arrive"
          ? 6
          : rt.legIdx + 1;
      e.routeCrumbs.innerHTML = stopSeq
        .map((stId, idx) => {
          const st = STATIONS[stId];
          const cls = idx < activeIdx ? "done" : idx === activeIdx ? "active" : "";
          const arrow = idx < stopSeq.length - 1 ? '<span class="tram-crumb-arrow">→</span>' : "";
          return `<span class="tram-crumb ${cls}">${st.shortTitle}</span>${arrow}`;
        })
        .join("");
    }
  }

  function syncLaunchButton() {
    const e = els();
    if (!e.launchBtn || !api) return;
    const mq = window.MurinoMilkQuest;
    const s = api.state;
    const canShow =
      !rt.active &&
      s &&
      (s.zoneId === "tram_depot" || s.zoneId === "tram_interior") &&
      mq &&
      mq.allPartsInstalled &&
      mq.allPartsInstalled() &&
      !s.paused &&
      !s.invOpen &&
      !s.myt.dialogOpen &&
      !(mq.isOverlayOpen && mq.isOverlayOpen());
    e.launchBtn.classList.toggle("hidden", !canShow);
  }

  function spawnChapterConfetti() {
    const e = els();
    if (!e.confettiLayer) return;
    e.confettiLayer.innerHTML = "";
    const colors = ["#fde047", "#38bdf8", "#34d399", "#fb7185", "#a78bfa"];
    for (let i = 0; i < 48; i++) {
      const div = document.createElement("div");
      div.className = "tram-confetti-piece";
      div.style.left = `${Math.random() * 100}%`;
      div.style.backgroundColor = colors[i % colors.length];
      div.style.animationDuration = `${1.9 + Math.random() * 1.4}s`;
      div.style.animationDelay = `${Math.random() * 0.65}s`;
      e.confettiLayer.appendChild(div);
    }
  }

  function startRoute() {
    if (rt.active || !api) return;
    const mq = window.MurinoMilkQuest;
    if (!mq || !mq.allPartsInstalled || !mq.allPartsInstalled()) return;

    rt.active = true;
    rt.phase = "cut_walk";
    rt.phaseTimer = 2.05;
    rt.time = 0;
    rt.viewMode = "interior";
    rt.legIdx = 0;
    rt.lastRolledDuration = 60 + Math.floor(Math.random() * 31);
    rt.legDuration = debugLegDuration > 0 ? debugLegDuration : rt.lastRolledDuration;
    rt.legTimer = rt.legDuration;
    rt.worldOffset = 0;
    rt.speedFactor = 0;
    rt.stationApproach = 0;
    rt.currentStopId = "depot";
    rt.boardingQueue = [];
    rt.boardingCursor = 0;
    rt.boardingTotal = 0;
    rt.passengers = [];
    rt.tripEarned = 0;
    rt.tripPaxCount = 0;
    rt.tripBratCut = 0;
    rt.bratOfferShownThisTrip = false;
    rt.activeEvent = null;
    rt.babkaChatBubble = null;
    rt.babkaChatCooldown = 8;
    rt.flyingObjects = [];
    rt.looseCoins = [];
    rt.glassShards = [];
    rt.ticketSparks = [];
    rt.camZoom = 1;
    rt.camFocusX = 640;
    rt.camFocusY = 360;

    // Reset cutscene staging inside cab
    rt.cutMellX = 540;
    rt.cutMellY = 348;
    rt.cutMellPhase = 0;
    rt.cutLeverPull = 0;
    rt.cutTramX = 175;
    rt.cutJacks = [
      { x: 175 + 79, topY: 530, footY: 589, sideSign: -1, vx: 0, vy: 0, rot: 0, vr: 0, dropped: false },
      { x: 175 + 903, topY: 530, footY: 589, sideSign: 1, vx: 0, vy: 0, rot: 0, vr: 0, dropped: false },
    ];

    rt.brat.x = 590;
    rt.brat.y = 348;
    rt.brat.targetX = 590;
    rt.brat.targetY = 348;
    rt.brat.hasGun = false;
    rt.brat.emotion = "neutral";

    rt.depotCloud.visible = false;
    rt.depotCloud.alpha = 0;
    rt.depotCloud.dialogOpen = false;
    rt.depotCloud.rewardGranted = false;

    if (api.keys) api.keys.clear();
    if (api.closeMytDialog) api.closeMytDialog(true);
    setCutsceneHudHidden(true);
    initAmbientParticles();
    renderRouteHud();
    syncLaunchButton();
  }

  function startLeg(legIndex) {
    rt.legIdx = legIndex;
    rt.lastRolledDuration = 60 + Math.floor(Math.random() * 31);
    rt.legDuration = debugLegDuration > 0 ? debugLegDuration : rt.lastRolledDuration;
    rt.legTimer = rt.legDuration;
    rt.phase = "cruising";
    rt.stationApproach = 0;
    const leg = LEGS[rt.legIdx];
    if (leg && leg.from === "molochnoe" && leg.direction === "return") {
      showToast("🔄 РАЗВОРОТ В с. МОЛОЧНОЕ! Едем обратно до депо Мурино!", 3200);
    } else if (leg) {
      showToast(`🚋 Отправляемся: ${STATIONS[leg.to].title}`, 2200);
    }
    renderRouteHud();
  }

  function createCashPaymentData(preferBabkaHundred) {
    if (preferBabkaHundred) {
      return {
        mode: "cash",
        given: 100,
        changeNeed: 80,
        handedItems: [
          { type: "bill", label: "50 $F", img: "assets/follar_bill.png" },
          { type: "bill", label: "50 $F", img: "assets/follar_bill.png" },
        ],
        speech: "«Вот, сынок, 100 фолларов — сдай сдачу, пожалуйста!»",
      };
    }
    const presets = [
      {
        given: 50,
        changeNeed: 30,
        handedItems: [{ type: "bill", label: "50 $F", img: "assets/follar_bill.png" }],
        speech: "«Держи полтинник за проезд!»",
      },
      {
        given: 30,
        changeNeed: 10,
        handedItems: [
          { type: "bill", label: "20 $F", img: "assets/follar_bill.png" },
          { type: "coin", label: "10 $F", img: "assets/fog_coin.png" },
        ],
        speech: "«Вот двадцатка и монета с Фогом на десятку!»",
      },
      {
        given: 25,
        changeNeed: 5,
        handedItems: [
          { type: "bill", label: "20 $F", img: "assets/follar_bill.png" },
          { type: "coin", label: "5 $F", img: "assets/fog_coin.png" },
        ],
        speech: "«Пробей билетик, вот 25 фолларов.»",
      },
      {
        given: 20,
        changeNeed: 0,
        handedItems: [
          { type: "coin", label: "10 $F", img: "assets/fog_coin.png" },
          { type: "coin", label: "10 $F", img: "assets/fog_coin.png" },
        ],
        speech: "«Ровно без сдачи — две монеты с Фогом!»",
      },
    ];
    return { mode: "cash", ...pick(presets) };
  }

  function createCardPaymentData() {
    const bank = pick(BANK_NAMES);
    return {
      mode: "card",
      bank,
      given: 20,
      changeNeed: 0,
      handedItems: [],
      speech: `«Можно картой ${bank}? Прикладывай к терминалу!»`,
    };
  }

  function buildStopBoardingBatch(stopId) {
    const count = stopId === "tumannaya" ? 3 : randInt(3, 4);
    const batch = [];
    for (let i = 0; i < count; i++) {
      let archetype = "myt";
      if (stopId === "tumannaya") {
        archetype = i === 0 ? "babka" : i === 1 ? "priora" : "myt";
      } else if (stopId === "promyshlennaya") {
        archetype = i === 0 ? "myt" : pick(["myt", "babka", "priora"]);
      } else {
        archetype = pick(["babka", "myt", "priora"]);
      }
      const subtype =
        archetype === "babka" ? randInt(0, 4) : archetype === "priora" ? randInt(0, 2) : randInt(0, 3);

      let pay;
      if (stopId === "tumannaya" && i === 0) pay = createCashPaymentData(true);
      else if (stopId === "tumannaya" && i === 1) pay = createCashPaymentData(false);
      else if (stopId === "tumannaya" && i === 2) pay = createCardPaymentData();
      else pay = Math.random() < 0.45 ? createCardPaymentData() : createCashPaymentData(archetype === "babka" && Math.random() < 0.5);

      let evaderKind = null;
      if (save.bratHired) {
        if (archetype === "priora" && Math.random() < 0.005) {
          evaderKind = "priora";
        } else if (Math.random() < 0.01) {
          evaderKind = "zayats";
        }
      }

      const meta = getPaxVisualMeta(archetype, subtype);
      batch.push({
        archetype,
        subtype,
        name: meta.name,
        portrait: meta.portrait,
        pay,
        evaderKind,
      });
    }
    return batch;
  }

  function beginStationStop(stopId) {
    rt.currentStopId = stopId;
    rt.phase = "stop_boarding";
    rt.speedFactor = 0;

    // Check if an ignored/silent-waiting zayats gets off at this stop -> bolt & shake event!
    if (save.bratHired && !rt.activeEvent) {
      const boltingZayats = rt.passengers.find(
        (p) => p.evaderKind === "zayats" && (p.evaderState === "silent_wait" || p.evaderState === "ignored") && p.destLeg <= rt.legIdx + 1
      );
      if (boltingZayats) {
        if (boltingZayats.evaderState === "ignored") {
          boltingZayats.evaderState = "silent_wait";
        }
        startZayatsBoltAndShakeEvent(boltingZayats, () => {
          finishStationDisembarkAndBoard(stopId);
        });
        return;
      }
    }

    finishStationDisembarkAndBoard(stopId);
  }

  function finishStationDisembarkAndBoard(stopId) {
    rt.currentStopId = stopId;
    rt.phase = "stop_boarding";

    // Decrement zayats 1-stop blind timer for remaining evaders
    for (const p of rt.passengers) {
      if (p.evaderKind === "zayats" && p.evaderState === "ignored") {
        p.evaderStopsLeft = Math.max(0, p.evaderStopsLeft - 1);
      }
    }

    // Disembark 1-2 normal passengers whose destination reached (never remove babka pairs needlessly unless full)
    let exited = 0;
    rt.passengers = rt.passengers.filter((p) => {
      if (p.evaderKind) return true;
      if (exited < 2 && rt.passengers.length - exited > 2 && p.destLeg <= rt.legIdx + 1) {
        exited++;
        return false;
      }
      return true;
    });

    rt.boardingQueue = buildStopBoardingBatch(stopId);
    rt.boardingCursor = 0;
    rt.boardingTotal = rt.boardingQueue.length;
    rt.boardingDelay = 0.5;
    renderRouteHud();
  }

  function proceedNextBoardingStep() {
    if (rt.boardingCursor === 0 && !save.bratHired && !rt.bratOfferShownThisTrip && rt.legIdx >= 1) {
      openBratHireDialog(() => {
        proceedNextBoardingStep();
      });
      return;
    }

    if (rt.boardingCursor >= rt.boardingQueue.length) {
      advanceAfterStop();
      return;
    }

    const entry = rt.boardingQueue[rt.boardingCursor];
    if (save.bratHired) {
      // Automatic boarding; Brother will walk & punch tickets (or trigger event if rolled!)
      const pax = spawnPassenger({
        archetype: entry.archetype,
        subtype: entry.subtype,
        paid: entry.evaderKind ? false : true,
        evaderKind: entry.evaderKind,
      });
      if (!entry.evaderKind) {
        pax.needsBratCheck = true;
      }
      rt.boardingCursor++;
      rt.boardingDelay = 0.42;

      if (rt.boardingCursor >= rt.boardingQueue.length) {
        const checkAllBoarded = () => {
          // If Priora event queued, run it first; otherwise Brother punches batch
          const prioraNpc = rt.passengers.find((p) => p.evaderKind === "priora" && p.evaderState === "seated_wait");
          if (prioraNpc && !rt.activeEvent) {
            startPrioraEvent(prioraNpc);
            return;
          }
          // Punch tickets with Brother cut (3 follars per ticket -> +17 net)
          const toPunch = rt.passengers.filter((p) => p.needsBratCheck);
          if (toPunch.length > 0) {
            for (const p of toPunch) {
              p.needsBratCheck = false;
              const net = FARE_PRICE - BRAT_COMMISSION;
              rt.tripEarned += net;
              rt.tripBratCut += BRAT_COMMISSION;
              rt.tripPaxCount++;
              save.totalEarned += net;
              save.bratTotalPaid += BRAT_COMMISSION;
              if (api && api.grantFollars) api.grantFollars(net);
              rt.ticketSparks.push({ x: p.x, y: p.y - 54, age: 0, maxAge: 1.1 });
            }
            persistSave();
            playTicketPunchSfx();
            playEmotionVideo("business");
            if (toPunch[0]) {
              rt.brat.targetX = clamp(toPunch[0].x, 220, 960);
              rt.brat.targetY = clamp(toPunch[0].y + 18, 322, 376);
            }
            renderRouteHud();
          }
          setTimeout(() => {
            if (rt.active && rt.phase === "stop_boarding" && !rt.activeEvent) {
              advanceAfterStop();
            }
          }, 950);
        };
        setTimeout(checkAllBoarded, 700);
      }
      return;
    }

    // Manual interactive fare minigame for player!
    openFareMinigame(entry);
  }

  function advanceAfterStop() {
    const nextLegIdx = rt.legIdx + 1;
    if (nextLegIdx >= LEGS.length) {
      return;
    }
    startLeg(nextLegIdx);
  }

  function openFareMinigame(entry) {
    const e = els();
    if (!e.fareOverlay) return;
    rt.phase = "stop_fare";
    const m = rt.fareMinigame;
    m.open = true;
    m.pax = entry;
    m.mode = entry.pay.mode;
    m.given = entry.pay.given;
    m.changeNeed = entry.pay.changeNeed;
    m.picked = [];
    m.terminalGrabbed = false;
    m.swipeProgress = 0;
    m.swipeApproved = false;
    m.dragging = false;
    m.ticketLock = false;

    if (e.farePortrait) e.farePortrait.src = entry.portrait;
    if (e.fareQueue) e.fareQueue.textContent = `ПАССАЖИР ${rt.boardingCursor + 1} / ${rt.boardingTotal}`;
    if (e.fareName) e.fareName.textContent = entry.name;
    if (e.fareSpeech) e.fareSpeech.textContent = entry.pay.speech;
    if (e.ticketFly) e.ticketFly.classList.add("hidden");

    if (m.mode === "cash") {
      e.fareCashPane.classList.remove("hidden");
      e.fareCardPane.classList.add("hidden");
      if (e.fareHandedTray) {
        e.fareHandedTray.innerHTML = entry.pay.handedItems
          .map(
            (it) =>
              `<span class="tram-handed-chip"><img src="${it.img}" alt="${it.label}" /><span>${it.label}</span></span>`
          )
          .join("");
      }
      syncCashUi();
    } else {
      e.fareCashPane.classList.add("hidden");
      e.fareCardPane.classList.remove("hidden");
      syncCardUi();
    }

    e.fareOverlay.classList.remove("hidden");
    renderRouteHud();
  }

  function getPickedSum() {
    return rt.fareMinigame.picked.reduce((a, b) => a + b, 0);
  }

  function syncCashUi() {
    const e = els();
    const m = rt.fareMinigame;
    const sum = getPickedSum();
    if (e.fareGiven) e.fareGiven.textContent = `${m.given} $F`;
    if (e.fareChangeNeed) e.fareChangeNeed.textContent = `${m.changeNeed} $F`;
    if (e.fareChangePicked) e.fareChangePicked.textContent = `${sum} $F`;

    if (e.farePickedChips) {
      if (m.picked.length === 0) {
        e.farePickedChips.innerHTML =
          m.changeNeed === 0
            ? '<span style="font-size:11px;color:#6ee7b7">Сдача не нужна</span>'
            : '<span style="font-size:11px;color:#64748b">Нажимай на монеты и купюры выше...</span>';
      } else {
        e.farePickedChips.innerHTML = m.picked
          .map((val, idx) => `<button type="button" class="tram-picked-chip" data-cidx="${idx}">${val} $F ✕</button>`)
          .join("");
      }
    }

    if (e.fareCashMsg) {
      e.fareCashMsg.classList.remove("error");
      if (sum === m.changeNeed) {
        e.fareCashMsg.textContent = m.changeNeed === 0 ? "Ровно без сдачи — выдавай билет!" : "✅ Сдача точная! Нажми выдать!";
      } else if (sum < m.changeNeed) {
        e.fareCashMsg.textContent = `Осталось добрать ${m.changeNeed - sum} $F`;
      } else {
        e.fareCashMsg.classList.add("error");
        e.fareCashMsg.textContent = `Лишка на ${sum - m.changeNeed} $F — кликни по чипу ниже чтобы убрать`;
      }
    }
    if (e.fareConfirmBtn) {
      e.fareConfirmBtn.textContent = m.changeNeed === 0 ? "🎫 ВЫДАТЬ БИЛЕТ" : `🎫 ВЫДАТЬ СДАЧУ (${m.changeNeed} $F) И БИЛЕТ`;
    }
  }

  function syncCardUi() {
    const e = els();
    const m = rt.fareMinigame;
    if (e.bankCardLabel) {
      e.bankCardLabel.textContent = `💳 ${m.pax && m.pax.pay ? m.pax.pay.bank : "МУРИНО-БАНК"}`;
    }
    if (e.grabTermBtn) {
      e.grabTermBtn.classList.toggle("active", m.terminalGrabbed);
      e.grabTermBtn.textContent = m.terminalGrabbed ? "📟 ТЕРМИНАЛ В РУКЕ ✓" : "📟 1. ВЗЯТЬ ТЕРМИНАЛ ОПЛАТЫ";
    }
    if (e.posMachine) {
      e.posMachine.classList.toggle("locked", !m.terminalGrabbed);
      e.posMachine.classList.toggle("ready", m.terminalGrabbed && !m.swipeApproved);
      e.posMachine.classList.toggle("approved", m.swipeApproved);
    }
    if (e.posScreen) {
      if (!m.terminalGrabbed) e.posScreen.textContent = "Сначала нажми «Взять терминал»";
      else if (m.swipeApproved) e.posScreen.textContent = "✅ ОДОБРЕНО • СПИСАНО 20 $F";
      else e.posScreen.textContent = `ОЖИДАНИЕ КАРТЫ • К ОПЛАТЕ: 20 $F (${Math.round(m.swipeProgress * 100)}%)`;
    }
    if (e.swipeFill) {
      e.swipeFill.style.width = `${Math.round(m.swipeProgress * 100)}%`;
    }
    if (e.swipeCard && e.swipeTrack) {
      const trackW = e.swipeTrack.clientWidth || 440;
      const cardW = e.swipeCard.clientWidth || 150;
      const maxX = Math.max(10, trackW - cardW - 12);
      e.swipeCard.style.left = `${6 + m.swipeProgress * maxX}px`;
    }
    if (e.returnCardBtn) {
      e.returnCardBtn.classList.toggle("hidden", !m.swipeApproved);
    }
  }

  function completeCurrentFare() {
    const e = els();
    const m = rt.fareMinigame;
    if (!m.open || m.ticketLock) return;
    m.ticketLock = true;

    playTicketPunchSfx();
    if (e.ticketFly) e.ticketFly.classList.remove("hidden");

    const entry = m.pax;
    rt.tripEarned += FARE_PRICE;
    rt.tripPaxCount++;
    save.totalEarned += FARE_PRICE;
    persistSave();
    if (api && api.grantFollars) api.grantFollars(FARE_PRICE);

    spawnPassenger({
      archetype: entry.archetype,
      subtype: entry.subtype,
      paid: true,
      evaderKind: null,
    });

    playEmotionVideo("business");
    renderRouteHud();

    setTimeout(() => {
      m.open = false;
      m.ticketLock = false;
      if (e.fareOverlay) e.fareOverlay.classList.add("hidden");
      rt.boardingCursor++;
      rt.phase = "stop_boarding";
      rt.boardingDelay = 0.25;
      proceedNextBoardingStep();
    }, 450);
  }

  function closeFareOverlayForce() {
    const e = els();
    rt.fareMinigame.open = false;
    rt.fareMinigame.dragging = false;
    if (e.fareOverlay) e.fareOverlay.classList.add("hidden");
  }

  function openBratHireDialog(onAfter) {
    if (!api || !api.showMytDialog) {
      if (onAfter) onAfter();
      return;
    }
    rt.bratOfferShownThisTrip = true;
    const prevPhase = rt.phase === "brat_hire_dialog" ? "stop_boarding" : rt.phase;
    rt.phase = "brat_hire_dialog";
    closeFareOverlayForce();
    const nick = api.getPlayerNick ? api.getPlayerNick() : "Меллстрой";

    const lines = [
      `«Здорово, ${nick}. Слышу — трамвай на линию подняли, народу с остановок валит немало!»`,
      "«Я по жизни порядок люблю. Возьми меня кондуктором в салон — буду билеты проверять и следить, чтоб никто не наглел.»",
      "«Беру по-божески: всего 3 фоллара с каждого пробитого билета. Остальные 17 фолларов — твои. Договорились?»",
    ];

    let handled = false;
    const finishChoice = (accepted) => {
      if (handled) return;
      handled = true;
      if (accepted) {
        save.bratHired = true;
        persistSave();
        showToast("🤝 Брат принят кондуктором! (3 $F/билет)", 3000);
      }
      if (rt.phase === "brat_hire_dialog") {
        rt.phase = prevPhase;
      }
      renderRouteHud();
      if (onAfter) onAfter();
    };

    api.showMytDialog({
      tag: "НОВЫЙ КОНДУКТОР • БРАТ",
      portrait: `assets/brat_wave.png?v=${CACHE_TAG}`,
      title: "БРАТ (ДАНИЛА)",
      lines,
      actions: [
        {
          label: "🤝 ПРИНЯТЬ БРАТА (3 $F С БИЛЕТА)",
          green: true,
          onClick: () => {
            if (api.closeMytDialog) api.closeMytDialog(true);
            finishChoice(true);
          },
        },
        {
          label: "Пока сам пособираю",
          onClick: () => {
            if (api.closeMytDialog) api.closeMytDialog(true);
            finishChoice(false);
          },
        },
      ],
    });

    const closeBtn = document.getElementById("myt-dialog-close-btn");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => finishChoice(false), { once: true });
    }

    // Update portrait from greeting wave to neutral on Next lines cleanly
    const nextBtn = document.getElementById("myt-dialog-next-btn");
    const portEl = document.getElementById("myt-dialog-portrait");
    if (nextBtn && portEl) {
      const swapPort = () => {
        portEl.src = `assets/brat_neutral.png?v=${CACHE_TAG}`;
      };
      nextBtn.addEventListener("click", swapPort, { once: true });
    }
  }

  function startPrioraEvent(pax) {
    if (!pax) return;
    closeFareOverlayForce();
    rt.activeEvent = {
      type: "priora",
      pax,
      savedPhase: rt.phase === "stop_boarding" ? "stop_boarding" : "cruising",
      stepIdx: 0,
      stepTimer: 0,
      kickedWindowDone: false,
      steps: [
        { kind: "walk_to_pax", dur: 1.0 },
        { kind: "say", speaker: "brat", emotion: "neutral", text: "Молодой, за проезд оплачиваем. Билет показывай." },
        { kind: "say", speaker: "pax", text: "Денег нету, брат, от души пропусти." },
        { kind: "say", speaker: "brat", emotion: "neutral", text: "Я спрашиваю ещё раз: предъяви билет за проезд!" },
        { kind: "say", speaker: "pax", text: "Брат, пусто в карманах, зуб даю!" },
        { kind: "say", speaker: "brat", emotion: "angry", text: "Третий раз говорю — билет покажи или вылетишь!" },
        { kind: "draw_gun", dur: 0.75 },
        { kind: "say", speaker: "pax", text: "Да брат, всё что хочешь! Забери, брат! Деньги на, брат!!" },
        { kind: "brat_voice_line", emotion: "angry", text: "Не брат ты мне, гнида!", dur: 3.0 },
        { kind: "kick_window", dur: 1.25 },
      ],
    };
    rt.phase = "event";
    rt.viewMode = "interior";
    rt.brat.targetX = clamp(pax.x, 220, 960);
    rt.brat.targetY = clamp(pax.y + 42, 322, 376);
    rt.brat.emotion = "neutral";
    rt.brat.hasGun = false;
    renderRouteHud();
  }

  function startZayatsConfrontEvent(pax) {
    if (!pax) return;
    const excuse =
      pax.archetype === "priora"
        ? "Жи есть, брат, всё на занижение Приоры спустил, пусто..."
        : pax.archetype === "babka"
        ? "Ой, милок, пенсию в Сберкассе задержали, ни гроша с собой!"
        : "Ой, все фоллары на мыло спустил — пузырей нет, денег нет!";

    rt.activeEvent = {
      type: "zayats_confront",
      pax,
      savedPhase: "cruising",
      stepIdx: 0,
      stepTimer: 0,
      steps: [
        { kind: "walk_to_pax", dur: 1.05 },
        { kind: "say", speaker: "brat", emotion: "neutral", text: "Гражданин, билетик за проезд предъявляем." },
        { kind: "say", speaker: "pax", text: excuse },
        { kind: "say", speaker: "brat", emotion: "angry", text: "Либо оплачиваешь проезд, либо идёшь нахуй отсюда." },
        { kind: "say", speaker: "pax", text: "..." },
      ],
    };
    pax.evaderState = "warned";
    rt.phase = "event";
    rt.viewMode = "interior";
    rt.brat.targetX = clamp(pax.x, 220, 960);
    rt.brat.targetY = clamp(pax.y + 42, 322, 376);
    rt.brat.emotion = "neutral";
    renderRouteHud();
  }

  function startZayatsBoltAndShakeEvent(pax, onDone) {
    if (!pax) return;
    closeFareOverlayForce();
    const payout = randInt(2, 10);
    rt.activeEvent = {
      type: "zayats_shake",
      pax,
      payout,
      onDone: onDone || null,
      savedPhase: rt.phase === "stop_boarding" ? "stop_boarding" : "cruising",
      stepIdx: 0,
      stepTimer: 0,
      coinsDropped: 0,
      steps: [
        { kind: "bolt_to_door", dur: 0.9 },
        { kind: "grab_flip_shake", dur: 1.55 },
        { kind: "say", speaker: "brat", emotion: "angry", text: "Катись отсюда нахуй, нищета, даже на проезд денег нету!" },
        { kind: "kick_stairs", dur: 0.95 },
      ],
    };
    pax.evaderState = "bolting";
    pax.seated = false;
    rt.phase = "event";
    rt.viewMode = "interior";
    renderRouteHud();
  }

  function advanceActiveEventStep() {
    const ev = rt.activeEvent;
    if (!ev) return;
    ev.stepIdx++;
    if (ev.stepIdx >= ev.steps.length) {
      finishActiveEvent();
      return;
    }
    const step = ev.steps[ev.stepIdx];
    const pax = ev.pax;
    if (step.kind === "say" || step.kind === "brat_voice_line") {
      ev.stepTimer = step.dur || getBubbleDuration(step.text);
      if (step.emotion) rt.brat.emotion = step.emotion;
      if (step.kind === "brat_voice_line") playBratCustomVoice();
    } else if (step.kind === "draw_gun") {
      rt.brat.hasGun = true;
      rt.brat.emotion = "angry";
      playTone(420, 260, 0.14, "square", 0.16);
      ev.stepTimer = step.dur;
    } else if (step.kind === "kick_window") {
      ev.stepTimer = step.dur;
      playGlassShatterSfx();
      // Remove guy from seats and spawn spinning flying sprite heading out upper window!
      rt.passengers = rt.passengers.filter((p) => p !== pax);
      rt.flyingObjects.push({
        img: pax.img,
        x: pax.x,
        y: pax.y - 36,
        vx: 35,
        vy: -420,
        rot: 0,
        vr: 11.5,
        h: 120,
        alpha: 1,
        life: 1.35,
      });
      for (let i = 0; i < 16; i++) {
        rt.glassShards.push({
          x: pax.x + (Math.random() * 44 - 22),
          y: 165 + (Math.random() * 26 - 13),
          vx: (Math.random() - 0.5) * 260,
          vy: -140 + Math.random() * 210,
          size: 5 + Math.random() * 7,
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 14,
          life: 1.1,
        });
      }
      playEmotionVideo("hihihi");
    } else if (step.kind === "bolt_to_door") {
      ev.stepTimer = step.dur;
      pax.walking = true;
      pax.targetX = DOOR_SPOTS.middle.x - 16;
      pax.targetY = 395;
      rt.brat.targetX = DOOR_SPOTS.middle.x + 28;
      rt.brat.targetY = 376;
    } else if (step.kind === "grab_flip_shake") {
      ev.stepTimer = step.dur;
      pax.walking = false;
      pax.scaleY = -1;
      pax.evaderState = "shaking";
      rt.brat.emotion = "angry";
      playCoinShakeSfx();
    } else if (step.kind === "kick_stairs") {
      ev.stepTimer = step.dur;
      rt.passengers = rt.passengers.filter((p) => p !== pax);
      rt.flyingObjects.push({
        img: pax.img,
        x: pax.x,
        y: pax.y - 20,
        vx: 16,
        vy: 165,
        rot: Math.PI,
        vr: -7.5,
        h: 120,
        alpha: 1,
        life: 0.95,
      });
      playNoiseImpact(0.24, 900, 0.3);
      playEmotionVideo("hihihi");
    } else {
      ev.stepTimer = step.dur || 1.0;
    }
  }

  function finishActiveEvent() {
    const ev = rt.activeEvent;
    if (!ev) return;
    rt.brat.hasGun = false;
    rt.brat.emotion = "neutral";
    rt.brat.targetX = 590;
    rt.brat.targetY = 348;

    if (ev.type === "zayats_confront" && ev.pax) {
      ev.pax.evaderState = "silent_wait";
    }
    const cb = ev.onDone;
    rt.activeEvent = null;

    if (cb) {
      cb();
    } else if (ev.savedPhase === "stop_boarding") {
      rt.phase = "stop_boarding";
      setTimeout(() => {
        if (rt.active && rt.phase === "stop_boarding" && !rt.activeEvent) {
          advanceAfterStop();
        }
      }, 650);
    } else {
      rt.phase = "cruising";
    }
    renderRouteHud();
  }

  function finishRoundTripIntoDepot() {
    rt.phase = "depot_arrive";
    rt.phaseTimer = 2.1;
    rt.cutTramX = 1180;
    rt.passengers = [];
    rt.activeEvent = null;
    rt.babkaChatBubble = null;
    const e = els();
    if (e.fareOverlay) e.fareOverlay.classList.add("hidden");
    renderRouteHud();
  }

  function finalizeDepotArrival() {
    rt.active = false;
    rt.phase = "idle";
    rt.camZoom = 1;
    setCutsceneHudHidden(false);
    const e = els();
    if (e.routeHud) e.routeHud.classList.add("hidden");
    if (e.chapterBanner) e.chapterBanner.classList.add("hidden");
    if (e.fareOverlay) e.fareOverlay.classList.add("hidden");

    save.tripsCompleted++;
    const isFirst = !save.firstRouteDone;
    save.firstRouteDone = true;
    persistSave();

    if (api && api.enterDepotImmediate) {
      api.enterDepotImmediate();
    }
    syncLaunchButton();

    if (isFirst) {
      spawnDepotCloudFinale();
    } else {
      showToast(
        `🏁 Рейс завершён! Выручка: +${rt.tripEarned} $F${save.bratHired ? ` (доля Брата: ${rt.tripBratCut} $F)` : ""}`,
        3800
      );
    }
  }

  function spawnDepotCloudFinale() {
    const dc = rt.depotCloud;
    dc.visible = true;
    dc.alpha = 0;
    dc.fadingOut = false;
    dc.emotion = "calm";
    dc.rewardGranted = false;
    dc.dialogOpen = true;

    if (!api || !api.showMytDialog) return;
    const nick = api.getPlayerNick ? api.getPlayerNick() : "Меллстрой";
    const lines = [
      `«Ооо, ${nick}! С возвращением с первого рейса до Села Молочного! Трамвай идёт как новенький!»`,
      "«Я сверху всё видел: и Туманную проскочил, и Мытищи прошёл, и до молочных пауков доехал. Дальше нас ждут ещё более весёлые приключения!»",
      "«Ну, в общем, удачи тебе на маршрутах! Держи честную награду за первый рейс — 2 000 фолларов на раскрутку.»",
      "«Ладно, я полетел — у меня в облачном офисе сейчас столько отчётов накопилось... Не пропадай!»",
    ];

    const nextBtn = document.getElementById("myt-dialog-next-btn");
    const closeBtn = document.getElementById("myt-dialog-close-btn");
    const portEl = document.getElementById("myt-dialog-portrait");
    let clicks = 0;
    const onNext = () => {
      clicks++;
      if (clicks === 1) {
        dc.emotion = "laugh";
        if (portEl) portEl.src = "assets/cloud_laugh_portrait.jpg";
      } else if (clicks === 2) {
        dc.emotion = "calm";
        if (portEl) portEl.src = "assets/cloud_calm_portrait.jpg";
      } else {
        dc.emotion = "shrug";
        if (portEl) portEl.src = "assets/cloud_shrug_portrait.jpg";
      }
    };

    const grantOnce = () => {
      if (nextBtn) nextBtn.removeEventListener("click", onNext);
      if (dc.rewardGranted) return;
      dc.rewardGranted = true;
      if (api.grantFollars) api.grantFollars(FIRST_TRIP_REWARD);
      if (api.pushPopup) api.pushPopup(455, 510, "+2000 $F • ПЕРВЫЙ РЕЙС!", "#fde047", 2.2);
      playFanfareSfx();
      playEmotionVideo("business");
      dc.dialogOpen = false;
      dc.fadingOut = true;
    };

    api.showMytDialog({
      tag: "ИТОГИ РЕЙСА • СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
      portrait: "assets/cloud_calm_portrait.jpg",
      title: "ОБЛАЧНАЯ СУЩНОСТЬ",
      lines,
      npcId: "tram_cloud_finale",
      actions: [
        {
          label: "💰 ЗАБРАТЬ 2 000 $F",
          green: true,
          onClick: () => {
            grantOnce();
            if (api.closeMytDialog) api.closeMytDialog(true);
          },
        },
      ],
    });

    if (nextBtn) {
      nextBtn.addEventListener("click", onNext);
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", grantOnce, { once: true });
    }
  }

  function updateDepotCloud(dt) {
    const dc = rt.depotCloud;
    if (!dc.visible) return;
    if (dc.fadingOut) {
      dc.alpha = Math.max(0, dc.alpha - dt * 1.15);
      if (dc.alpha <= 0.01) {
        dc.visible = false;
        dc.fadingOut = false;
      }
    } else {
      dc.alpha = Math.min(1, dc.alpha + dt * 1.6);
    }
  }

  function drawDepotCloud(ctx, camX, canvasW) {
    const dc = rt.depotCloud;
    if (!dc.visible || dc.alpha <= 0.01 || !api || !api.sprites) return;
    const sx = dc.x - camX;
    if (sx < -220 || sx > canvasW + 220) return;
    const s = api.sprites;
    const img =
      dc.emotion === "laugh"
        ? s.cloudLaugh
        : dc.emotion === "shrug"
        ? s.cloudShrug
        : s.cloudCalm;
    const bob = Math.sin(performance.now() * 0.0028) * 6;
    ctx.save();
    ctx.globalAlpha *= dc.alpha;

    // Soft halo behind Cloud Entity
    const halo = ctx.createRadialGradient(sx, dc.y - 115 + bob, 16, sx, dc.y - 115 + bob, 118);
    halo.addColorStop(0, "rgba(224, 242, 254, 0.55)");
    halo.addColorStop(1, "rgba(224, 242, 254, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sx, dc.y - 115 + bob, 118, 0, Math.PI * 2);
    ctx.fill();

    if (img && img.complete && img.naturalWidth > 0) {
      const dh = 205;
      const dw = (img.naturalWidth / img.naturalHeight) * dh;
      ctx.drawImage(img, sx - dw / 2, dc.y - dh + bob, dw, dh);
    }
    ctx.restore();
  }

  function updatePassengers(dt) {
    for (const p of rt.passengers) {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 3) {
        const spd = p.evaderState === "bolting" ? 210 : 125;
        p.x += (dx / dist) * spd * dt;
        p.y += (dy / dist) * spd * dt;
        p.walking = true;
        p.walkPhase += dt * 11;
        if (Math.abs(dx) > 4) p.facing = dx >= 0 ? 1 : -1;
      } else {
        p.x = p.targetX;
        p.y = p.targetY;
        p.walking = false;
      }
    }

    // Update Brother conductor patrol/movement
    const b = rt.brat;
    if (save.bratHired) {
      if (!rt.activeEvent && rt.phase === "cruising" && Math.random() < dt * 0.45) {
        b.targetX = 240 + Math.random() * 680;
        b.targetY = 338 + Math.random() * 24;
      }
      const bdx = b.targetX - b.x;
      const bdy = b.targetY - b.y;
      const bdist = Math.hypot(bdx, bdy);
      if (bdist > 3) {
        const bspd = rt.activeEvent ? 195 : 108;
        b.x += (bdx / bdist) * bspd * dt;
        b.y += (bdy / bdist) * bspd * dt;
        b.walking = true;
        b.walkPhase += dt * 10;
        if (Math.abs(bdx) > 3) b.facing = bdx >= 0 ? 1 : -1;
      } else {
        b.x = b.targetX;
        b.y = b.targetY;
        b.walking = false;
      }
    }
  }

  function updateActiveEvent(dt) {
    const ev = rt.activeEvent;
    if (!ev) return;
    const step = ev.steps[ev.stepIdx];
    if (!step) {
      finishActiveEvent();
      return;
    }

    if (step.kind === "walk_to_pax") {
      ev.stepTimer = (ev.stepTimer || step.dur) - dt;
      const dist = Math.hypot(rt.brat.x - rt.brat.targetX, rt.brat.y - rt.brat.targetY);
      if (dist < 10 || ev.stepTimer <= 0) {
        advanceActiveEventStep();
      }
      return;
    }

    if (step.kind === "grab_flip_shake" && ev.pax) {
      ev.stepTimer -= dt;
      ev.pax.x = rt.brat.x - 36 + Math.sin(rt.time * 42) * 8;
      ev.pax.y = rt.brat.y - 12 + Math.cos(rt.time * 36) * 5;
      // Drop coins periodically up to payout count
      const expected = Math.floor(((step.dur - Math.max(0, ev.stepTimer)) / step.dur) * ev.payout);
      while (ev.coinsDropped < expected) {
        ev.coinsDropped++;
        rt.looseCoins.push({
          x: ev.pax.x + (Math.random() * 24 - 12),
          y: ev.pax.y - 24,
          vx: (Math.random() - 0.5) * 140,
          vy: -130 - Math.random() * 80,
          groundY: rt.brat.y + 8 + Math.random() * 14,
          life: 1.9,
        });
      }
      if (ev.stepTimer <= 0) {
        save.totalEarned += ev.payout;
        rt.tripEarned += ev.payout;
        persistSave();
        if (api && api.grantFollars) api.grantFollars(ev.payout);
        renderRouteHud();
        advanceActiveEventStep();
      }
      return;
    }

    ev.stepTimer -= dt;
    if (ev.stepTimer <= 0) {
      advanceActiveEventStep();
    }
  }

  function updateEffects(dt) {
    for (const f of rt.flyingObjects) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 480 * dt;
      f.rot += f.vr * dt;
      f.life -= dt;
      f.alpha = clamp(f.life / 0.5, 0, 1);
    }
    rt.flyingObjects = rt.flyingObjects.filter((f) => f.life > 0);

    for (const c of rt.looseCoins) {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 650 * dt;
      if (c.y > c.groundY) {
        c.y = c.groundY;
        c.vy = -Math.abs(c.vy) * 0.45;
        c.vx *= 0.72;
      }
      c.life -= dt;
    }
    rt.looseCoins = rt.looseCoins.filter((c) => c.life > 0);

    for (const g of rt.glassShards) {
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.vy += 540 * dt;
      g.rot += g.vr * dt;
      g.life -= dt;
    }
    rt.glassShards = rt.glassShards.filter((g) => g.life > 0);

    for (const s of rt.ticketSparks) s.age += dt;
    rt.ticketSparks = rt.ticketSparks.filter((s) => s.age < s.maxAge);

    for (const sf of rt.snowflakes) {
      sf.x += (sf.vx - rt.speedFactor * 140) * dt;
      sf.y += sf.vy * dt;
      if (sf.x < -10) sf.x += 1300;
      if (sf.y > 620) {
        sf.y = -10;
        sf.x = Math.random() * 1280;
      }
    }
    for (const bb of rt.bubbles) {
      bb.x -= rt.speedFactor * 120 * dt;
      bb.y -= bb.vy * dt;
      if (bb.x < -30) bb.x += 1340;
      if (bb.y < -30) {
        bb.y = 560;
        bb.x = Math.random() * 1280;
      }
    }
  }

  function update(dt) {
    if (!rt.active) return;
    rt.time += dt;
    updateEffects(dt);

    if (rt.phase === "cut_walk") {
      rt.phaseTimer -= dt;
      const p = clamp(1 - rt.phaseTimer / 2.05, 0, 1);
      if (p < 0.74) {
        const sub = p / 0.74;
        rt.cutMellX = 540 + (1015 - 540) * sub;
        rt.cutMellY = 348;
      } else {
        const sub = (p - 0.74) / 0.26;
        rt.cutMellX = 1015 + (CAB_SEAT.x - 1015) * sub;
        rt.cutMellY = 348 + (CAB_SEAT.y + 42 - 348) * sub;
      }
      rt.cutMellPhase += dt * 11;
      if (rt.phaseTimer <= 0) {
        rt.phase = "cut_sit";
        rt.phaseTimer = 1.55;
        playTone(190, 320, 0.35, "sawtooth", 0.11);
      }
      return;
    }

    if (rt.phase === "cut_sit") {
      rt.phaseTimer -= dt;
      rt.cutLeverPull = clamp((1 - rt.phaseTimer / 1.55) * 1.4, 0, 1);
      if (rt.phaseTimer <= 0) {
        rt.phase = "cut_rollout";
        rt.phaseTimer = 3.25;
        rt.viewMode = "exterior";
        playTone(140, 290, 0.9, "triangle", 0.14);
        // Kick off both depot support jacks flying/tumbling outward!
        rt.cutJacks[0].dropped = true;
        rt.cutJacks[0].vx = -230;
        rt.cutJacks[0].vy = -215;
        rt.cutJacks[0].vr = -7.6;
        rt.cutJacks[1].dropped = true;
        rt.cutJacks[1].vx = 255;
        rt.cutJacks[1].vy = -235;
        rt.cutJacks[1].vr = 8.4;
        playNoiseImpact(0.32, 950, 0.28);
      }
      return;
    }

    if (rt.phase === "cut_rollout") {
      rt.phaseTimer -= dt;
      const p = clamp(1 - rt.phaseTimer / 3.25, 0, 1);
      rt.cutTramX = 175 + Math.pow(p, 1.55) * 1240;
      for (const j of rt.cutJacks) {
        if (!j.dropped) continue;
        j.x += j.vx * dt;
        j.topY += j.vy * dt;
        j.footY += j.vy * dt;
        j.vy += 740 * dt;
        j.rot += j.vr * dt;
        if (j.footY > 596) {
          j.footY = 596;
          j.topY = 596 - 59;
          j.vy = -Math.abs(j.vy) * 0.42;
          j.vx *= 0.72;
          j.vr *= 0.65;
        }
      }
      if (rt.phaseTimer <= 0) {
        rt.phase = "cut_banner";
        rt.phaseTimer = 3.15;
        rt.speedFactor = 1;
        const e = els();
        if (e.chapterBanner) e.chapterBanner.classList.remove("hidden");
        spawnChapterConfetti();
        playFanfareSfx();
      }
      return;
    }

    if (rt.phase === "cut_banner") {
      rt.phaseTimer -= dt;
      rt.worldOffset += 290 * dt;
      if (rt.phaseTimer <= 0) {
        const e = els();
        if (e.chapterBanner) e.chapterBanner.classList.add("hidden");
        rt.phase = "cruising";
        renderRouteHud();
      }
      return;
    }

    if (rt.phase === "depot_arrive") {
      rt.phaseTimer -= dt;
      const p = clamp(1 - rt.phaseTimer / 2.1, 0, 1);
      const ease = 1 - Math.pow(1 - p, 2.2);
      rt.cutTramX = 1180 + (175 - 1180) * ease;
      if (rt.phaseTimer <= 0) {
        finalizeDepotArrival();
      }
      return;
    }

    updatePassengers(dt);

    // Camera zoom smoothing toward Brother during events
    const targetZoom = rt.activeEvent ? 1.32 : 1.0;
    const targetFx = rt.activeEvent ? clamp(rt.brat.x, 300, 980) : 640;
    const targetFy = rt.activeEvent ? clamp(rt.brat.y - 35, 220, 490) : 360;
    rt.camZoom += (targetZoom - rt.camZoom) * Math.min(1, dt * 6);
    rt.camFocusX += (targetFx - rt.camFocusX) * Math.min(1, dt * 6);
    rt.camFocusY += (targetFy - rt.camFocusY) * Math.min(1, dt * 6);

    if (rt.phase === "event") {
      rt.speedFactor = rt.activeEvent && rt.activeEvent.savedPhase === "cruising" ? 0.65 : 0;
      rt.worldOffset += rt.speedFactor * 260 * dt;
      updateActiveEvent(dt);
      return;
    }

    if (rt.phase === "stop_boarding") {
      rt.speedFactor = 0;
      if (rt.boardingCursor < rt.boardingQueue.length) {
        rt.boardingDelay -= dt;
        if (rt.boardingDelay <= 0) {
          proceedNextBoardingStep();
        }
      }
      return;
    }

    if (rt.phase === "stop_fare") {
      rt.speedFactor = 0;
      return;
    }

    if (rt.phase === "cruising") {
      rt.legTimer -= dt;
      // Check if any ignored zayats has waited 1 full stop -> start confrontation!
      if (save.bratHired && !rt.activeEvent) {
        const noticed = rt.passengers.find(
          (p) => p.evaderKind === "zayats" && p.evaderState === "ignored" && p.evaderStopsLeft <= 0
        );
        if (noticed && rt.legTimer < rt.legDuration - 1.5) {
          startZayatsConfrontEvent(noticed);
          return;
        }
      }

      // 2-Babka chatter rule (ONLY when 2 babkas sit adjacent in a group with nobody else!)
      if (rt.babkaChatBubble) {
        rt.babkaChatBubble.timer -= dt;
        if (rt.babkaChatBubble.timer <= 0) {
          const nextLineIdx = rt.babkaChatBubble.lineIdx + 1;
          if (nextLineIdx < rt.babkaChatBubble.script.length) {
            const pair = findChattingBabkaPair();
            if (pair) {
              const ln = rt.babkaChatBubble.script[nextLineIdx];
              rt.babkaChatBubble.lineIdx = nextLineIdx;
              rt.babkaChatBubble.speaker = pair[ln.who];
              rt.babkaChatBubble.text = ln.text;
              rt.babkaChatBubble.timer = getBubbleDuration(ln.text);
            } else {
              rt.babkaChatBubble = null;
            }
          } else {
            rt.babkaChatBubble = null;
          }
        }
      } else {
        rt.babkaChatCooldown -= dt;
        if (rt.babkaChatCooldown <= 0) {
          const pair = findChattingBabkaPair();
          if (pair) {
            const script = pick(BABKA_CHATTER_PAIRS);
            const first = script[0];
            rt.babkaChatBubble = {
              script,
              lineIdx: 0,
              speaker: pair[first.who],
              text: first.text,
              timer: getBubbleDuration(first.text),
            };
          }
          rt.babkaChatCooldown = 8.5 + Math.random() * 4.5;
        }
      }

      // Smooth decel into approaching station
      const approachWindow = Math.min(4.5, rt.legDuration * 0.25);
      if (rt.legTimer <= approachWindow) {
        rt.stationApproach = clamp(1 - rt.legTimer / approachWindow, 0, 1);
        rt.speedFactor = clamp(rt.legTimer / approachWindow, 0.12, 1);
      } else {
        rt.stationApproach = 0;
        rt.speedFactor = 1;
      }
      rt.worldOffset += (320 * rt.speedFactor) * dt;

      if (rt.legTimer <= 0) {
        const leg = LEGS[rt.legIdx];
        if (!leg || leg.to === "depot") {
          const finalZayats =
            save.bratHired && !rt.activeEvent
              ? rt.passengers.find((p) => p.evaderKind === "zayats")
              : null;
          if (finalZayats) {
            startZayatsBoltAndShakeEvent(finalZayats, () => finishRoundTripIntoDepot());
            return;
          }
          finishRoundTripIntoDepot();
        } else {
          beginStationStop(leg.to);
        }
      } else {
        renderRouteHud();
      }
    }
  }

  function drawSkyAndParallax(ctx, W, H, biome, offset) {
    const skyG = ctx.createLinearGradient(0, 0, 0, 440);
    if (biome === "murino") {
      skyG.addColorStop(0, "#64748b");
      skyG.addColorStop(0.55, "#94a3b8");
      skyG.addColorStop(1, "#cbd5e1");
    } else if (biome === "murino_to_myt" || biome === "myt_to_murino") {
      skyG.addColorStop(0, "#38bdf8");
      skyG.addColorStop(0.6, "#7dd3fc");
      skyG.addColorStop(1, "#e2e8f0");
    } else if (biome === "myt_to_milk" || biome === "milk_to_myt") {
      skyG.addColorStop(0, "#7dd3fc");
      skyG.addColorStop(0.5, "#bae6fd");
      skyG.addColorStop(1, "#dcfce7");
    } else {
      skyG.addColorStop(0, "#38bdf8");
      skyG.addColorStop(1, "#e0f2fe");
    }
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, W, H);

    // Distant buildings / skyline / village huts
    const isMurino = biome === "murino" || biome === "murino_to_myt" || biome === "myt_to_murino";
    const isMilk = biome === "myt_to_milk" || biome === "milk_to_myt";
    const span = 320;
    const shiftFar = (offset * 0.22) % span;
    for (let i = -1; i < 6; i++) {
      const bx = i * span - shiftFar;
      if (isMurino && (biome === "murino" || i % 2 === 0)) {
        // Panelka silhouettes
        const bh = 230 + ((i * 53) % 75);
        ctx.fillStyle = "#475569";
        ctx.fillRect(bx + 18, 420 - bh, 170, bh);
        ctx.fillStyle = "#64748b";
        for (let ry = 420 - bh + 22; ry < 395; ry += 26) {
          for (let rx = bx + 32; rx < bx + 174; rx += 28) {
            ctx.fillRect(rx, ry, 14, 16);
          }
        }
      } else if (isMilk) {
        // Rural hills & wooden village huts with giant spider silhouettes!
        ctx.fillStyle = "#4d7c0f";
        ctx.beginPath();
        ctx.arc(bx + 160, 445, 190, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#78350f";
        ctx.fillRect(bx + 70, 355, 84, 58);
        ctx.fillStyle = "#451a03";
        ctx.beginPath();
        ctx.moveTo(bx + 58, 355);
        ctx.lineTo(bx + 112, 316);
        ctx.lineTo(bx + 166, 355);
        ctx.closePath();
        ctx.fill();
        // Giant spider silhouette perched on village roof!
        if (Math.abs(i) % 2 === 1) {
          const sx = bx + 114;
          const sy = 315;
          ctx.fillStyle = "#1e1b4b";
          ctx.beginPath();
          ctx.ellipse(sx, sy, 13, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#1e1b4b";
          ctx.lineWidth = 2.4;
          for (const side of [-1, 1]) {
            for (let legI = 0; legI < 3; legI++) {
              ctx.beginPath();
              ctx.moveTo(sx + side * 6, sy);
              ctx.lineTo(sx + side * (18 + legI * 5), sy - 14 + legI * 4);
              ctx.lineTo(sx + side * (25 + legI * 4), sy + 8);
              ctx.stroke();
            }
          }
        }
      } else {
        // Frutiger Aero glass domes & wind turbines
        ctx.fillStyle = "rgba(125, 211, 252, 0.55)";
        ctx.beginPath();
        ctx.arc(bx + 150, 420, 74, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Spinning turbine
        const tx = bx + 255;
        const ty = 290;
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tx, 420);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        const ang = rt.time * 2.1 + i;
        for (let b = 0; b < 3; b++) {
          const a = ang + (b * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx + Math.cos(a) * 34, ty + Math.sin(a) * 34);
          ctx.stroke();
        }
      }
    }

    // Horizon ground & steel track bed
    ctx.fillStyle = isMurino ? "#cbd5e1" : isMilk ? "#3f6212" : "#22c55e";
    ctx.fillRect(0, 420, W, 152);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 568, W, 152);

    // Scrolling wooden/concrete rail sleepers & glossy steel rail
    const tieSpan = 48;
    const tieShift = offset % tieSpan;
    ctx.fillStyle = "#1e293b";
    for (let x = -tieSpan; x < W + tieSpan; x += tieSpan) {
      ctx.fillRect(x - tieShift, 586, 20, 10);
    }
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 582, W, 5);
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 587, W, 4);

    // Ambient snow or Frutiger bubbles
    if (isMurino) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      for (const sf of rt.snowflakes) {
        ctx.beginPath();
        ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (!isMilk) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.6;
      for (const bb of rt.bubbles) {
        ctx.beginPath();
        ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawExteriorRouteView(ctx, W, H) {
    const leg = LEGS[Math.min(rt.legIdx, LEGS.length - 1)];
    const biome = leg ? leg.biome : "murino";

    if (rt.phase === "cut_rollout" || rt.phase === "depot_arrive") {
      const bg = api && api.sprites ? api.sprites.tramDepotBg : null;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, -80, 0, 1440, H);
      } else {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(0, 0, W, H);
      }
      if (window.MurinoEffects && window.MurinoEffects.drawOverheadPowerLines) {
        const px1 = rt.cutTramX + 291;
        const px2 = rt.cutTramX + 749;
        window.MurinoEffects.drawOverheadPowerLines(ctx, 80, 1440, rt.time, [px1, px2], 228);
      }
      // Flying depot jack stands ONLY during rollout cutscene
      if (rt.phase === "cut_rollout" && window.MurinoEffects && window.MurinoEffects.drawJackStand) {
        for (const j of rt.cutJacks) {
          ctx.save();
          const cx = j.x - 80;
          const cy = (j.topY + j.footY) * 0.5;
          ctx.translate(cx, cy);
          ctx.rotate(j.rot);
          ctx.translate(-cx, -cy);
          window.MurinoEffects.drawJackStand(ctx, cx, j.topY, j.footY, j.sideSign);
          ctx.restore();
        }
      }
      drawDolphinTramExterior(ctx, rt.cutTramX - 80, 584, 1040, 267, 228, false);
      return;
    }

    // Main scrolling route exterior
    drawSkyAndParallax(ctx, W, H, biome, rt.worldOffset);

    // Station backdrop when stopped or smoothly sliding in on approach
    let activeStationBg = null;
    let stSlideX = 0;
    if (rt.phase === "stop_boarding" || rt.phase === "stop_fare" || rt.phase === "event") {
      const stMeta = STATIONS[rt.currentStopId];
      if (stMeta && stMeta.bgKey && routeSprites[stMeta.bgKey]) {
        activeStationBg = routeSprites[stMeta.bgKey];
        stSlideX = 0;
      }
    } else if (rt.stationApproach > 0.02 && leg && leg.to !== "depot") {
      const stMeta = STATIONS[leg.to];
      if (stMeta && stMeta.bgKey && routeSprites[stMeta.bgKey]) {
        activeStationBg = routeSprites[stMeta.bgKey];
        stSlideX = (1 - rt.stationApproach) * W;
      }
    }

    if (activeStationBg && activeStationBg.complete && activeStationBg.naturalWidth > 0) {
      ctx.save();
      if (rt.stationApproach > 0.02 && rt.phase === "cruising") {
        ctx.globalAlpha = clamp(rt.stationApproach * 1.35, 0, 1);
      }
      ctx.drawImage(activeStationBg, stSlideX, 0, W, 625);
      // Re-draw crisp bottom rail track over station horizon edge so tram wheels sit flush on rails!
      ctx.fillStyle = "#1e293b";
      const tieSpan = 48;
      const tieShift = rt.worldOffset % tieSpan;
      for (let x = -tieSpan; x < W + tieSpan; x += tieSpan) {
        ctx.fillRect(x - tieShift, 586, 20, 10);
      }
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, 582, W, 5);
      ctx.restore();
    }

    // Overhead catenary poles scrolling smoothly past
    const poleSpan = 360;
    const poleShift = rt.worldOffset % poleSpan;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    for (let x = -poleSpan; x < W + poleSpan; x += poleSpan) {
      const px = x - poleShift;
      ctx.fillStyle = "#475569";
      ctx.fillRect(px - 4, 155, 8, 430);
      ctx.beginPath();
      ctx.moveTo(px, 195);
      ctx.lineTo(px + 34, 195);
      ctx.lineTo(px, 232);
      ctx.stroke();
    }
    // Messenger cable + copper contact wire
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 196);
    ctx.lineTo(W, 196);
    ctx.stroke();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 230);
    ctx.lineTo(W, 230);
    ctx.stroke();

    // Subtle speed lines like reference webp when cruising
    if (rt.speedFactor > 0.4) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 2;
      for (const sl of rt.speedLines) {
        const sx = ((sl.x - rt.worldOffset * 2.1) % (W + 200) + W + 200) % (W + 200) - 100;
        ctx.beginPath();
        ctx.moveTo(sx, sl.y);
        ctx.lineTo(sx + sl.len * rt.speedFactor, sl.y);
        ctx.stroke();
      }
    }

    drawDolphinTramExterior(ctx, 165, 588, 960, 246, 230, true);
  }

  function drawDolphinTramExterior(ctx, tramLeft, tramBottom, tramW, tramH, catenaryY, withMotionShake) {
    const s = (api && api.sprites) || {};
    const jolt =
      withMotionShake && rt.speedFactor > 0.05 && Math.sin(rt.time * 4.2) > 0.94 ? 2.4 * rt.speedFactor : 0;
    const shakeY = withMotionShake
      ? Math.sin(rt.time * 24) * 1.4 * rt.speedFactor + Math.cos(rt.time * 13) * 0.8 * rt.speedFactor + jolt
      : 0;
    const shakeX = withMotionShake ? Math.sin(rt.time * 17) * 0.9 * rt.speedFactor : 0;

    const tx = tramLeft + shakeX;
    const ty = tramBottom - tramH + shakeY;
    const roofContactY = ty + 8;

    // Ground shadow
    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 18, 0.55)";
    ctx.beginPath();
    ctx.ellipse(tx + tramW * 0.5, tramBottom + 4, tramW * 0.48, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Traction motor mounted cleanly underbody
    if (s.tramMountedMotor && s.tramMountedMotor.complete && s.tramMountedMotor.naturalWidth > 0) {
      const mImg = s.tramMountedMotor;
      const mh = Math.round(tramH * 0.135);
      const mw = Math.round((mImg.naturalWidth / mImg.naturalHeight) * mh);
      ctx.drawImage(mImg, tx + tramW * 0.66 - mw / 2, ty + tramH * 0.84, mw, mh);
    }

    // Main Dolphin Tram shell
    if (s.tramExterior && s.tramExterior.complete && s.tramExterior.naturalWidth > 0) {
      ctx.drawImage(s.tramExterior, tx, ty, tramW, tramH);
    }

    // Restored tempered-glass panes over broken exterior bay windows
    for (const [fx0, fx1] of [[0.282, 0.388], [0.517, 0.625]]) {
      const gx = tx + fx0 * tramW;
      const gw = (fx1 - fx0) * tramW;
      const gy = ty + tramH * 0.15;
      const gh = tramH * 0.27;
      ctx.save();
      const wg = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
      wg.addColorStop(0, "rgba(116, 144, 158, 0.96)");
      wg.addColorStop(1, "rgba(72, 94, 106, 0.96)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(gx, gy, gw, gh, 5);
      ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(gx + 2, gy + gh * 0.34);
      ctx.lineTo(gx + gw - 2, gy + gh * 0.34);
      ctx.moveTo(gx + gw * 0.5, gy + 2);
      ctx.lineTo(gx + gw * 0.5, gy + gh * 0.34);
      ctx.stroke();
      ctx.restore();
    }

    // Spinning/vibrating wheel flange highlights inside bogies (front + rear bogies)
    if (withMotionShake && rt.speedFactor > 0.05) {
      const wheelCenters = [
        tx + tramW * 0.165,
        tx + tramW * 0.258,
        tx + tramW * 0.728,
        tx + tramW * 0.822,
      ];
      const wy = ty + tramH * 0.905;
      const spinAngle = (rt.worldOffset * 0.08) % (Math.PI * 2);
      ctx.strokeStyle = "rgba(226, 232, 240, 0.65)";
      ctx.lineWidth = 2;
      for (const wx of wheelCenters) {
        for (let sp = 0; sp < 3; sp++) {
          const a = spinAngle + (sp * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + Math.cos(a) * 11, wy + Math.sin(a) * 11);
          ctx.stroke();
        }
      }
    }

    // HV roof busbar + resistor cabinet + 2 swaying Pantographs maintaining wire contact!
    const p1X = tx + tramW * 0.28;
    const p2X = tx + tramW * 0.72;
    const midRx = (p1X + p2X) * 0.5;
    ctx.fillStyle = "#334155";
    ctx.fillRect(p1X - 48, roofContactY - 4, p2X - p1X + 96, 4);
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(p1X, roofContactY - 8);
    ctx.lineTo(p2X, roofContactY - 8);
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.fillRect(midRx - 30, roofContactY - 14, 60, 10);

    if (s.tramMountedPantograph && s.tramMountedPantograph.complete && s.tramMountedPantograph.naturalWidth > 0) {
      const pImg = s.tramMountedPantograph;
      for (let idx = 0; idx < 2; idx++) {
        const px = idx === 0 ? p1X : p2X;
        const sway = withMotionShake ? Math.sin(rt.time * 8.5 + idx * 1.4) * 0.032 * rt.speedFactor : 0;
        const ph = Math.max(46, roofContactY - catenaryY + 2);
        const pw = Math.round((pImg.naturalWidth / pImg.naturalHeight) * ph);
        ctx.save();
        ctx.translate(px, roofContactY);
        ctx.rotate(sway);
        ctx.drawImage(pImg, -pw / 2, -ph, pw, ph);
        ctx.restore();

        // Subtle electrical contact spark at collector shoe while cruising
        if (withMotionShake && rt.speedFactor > 0.3 && Math.sin(rt.time * 31 + idx * 7) > 0.88) {
          ctx.fillStyle = "rgba(186, 230, 253, 0.92)";
          ctx.beginPath();
          ctx.arc(px + sway * 40, catenaryY, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Front route board & headlight glow
    const leg = LEGS[Math.min(rt.legIdx, LEGS.length - 1)];
    const dirLabel = leg && leg.direction === "return" ? "→ МУРИНО" : "→ МОЛОЧНОЕ";
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(tx + tramW * 0.84, ty + tramH * 0.09, 76, 17);
    ctx.fillStyle = "#fde047";
    ctx.font = "900 10px Tahoma, Arial";
    ctx.textAlign = "center";
    ctx.fillText(dirLabel, tx + tramW * 0.84 + 38, ty + tramH * 0.09 + 12);

    const hx = tx + tramW * 0.99;
    const hy = ty + tramH * 0.65;
    const beam = ctx.createLinearGradient(hx, hy, hx + 220, hy + 20);
    beam.addColorStop(0, "rgba(254, 240, 138, 0.62)");
    beam.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(hx, hy - 6);
    ctx.lineTo(hx + 220, hy - 44);
    ctx.lineTo(hx + 220, hy + 56);
    ctx.lineTo(hx, hy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawWorldCharacter(ctx, img, x, y, targetH, facing, walking, walkPhase, scaleY, rotation, alpha, maxW) {
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    let drawH = targetH;
    let w = (img.naturalWidth / img.naturalHeight) * drawH;
    if (maxW && w > maxW) {
      const k = maxW / w;
      w = maxW;
      drawH *= k;
    }
    const bob = walking ? Math.abs(Math.sin(walkPhase)) * 5 : 0;
    const tilt = walking ? Math.sin(walkPhase) * 0.045 : 0;
    ctx.save();
    ctx.globalAlpha *= alpha !== undefined ? alpha : 1;
    // Ground contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y - drawH * 0.5 - bob);
    if (rotation) ctx.rotate(rotation);
    ctx.rotate(tilt);
    ctx.scale(facing || 1, scaleY || 1);
    ctx.drawImage(img, -w / 2, -drawH / 2, w, drawH);
    ctx.restore();
  }

  function drawWorldSpeechBubble(ctx, W, H, x, y, speakerName, text, portraitImg, borderColor) {
    ctx.save();
    ctx.font = "700 13px Tahoma, Arial";
    const maxTextW = 246;
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxTextW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    const hasPort = portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0;
    const portW = hasPort ? 44 : 0;
    const padX = 12;
    const padY = 9;
    const textBlockW = Math.max(
      ctx.measureText(speakerName || "").width,
      ...lines.map((l) => ctx.measureText(l).width)
    );
    const boxW = Math.min(340, Math.max(150, textBlockW + padX * 2 + (hasPort ? portW + 10 : 0)));
    const boxH = Math.max(hasPort ? 62 : 42, 24 + lines.length * 17 + padY);

    let bx = clamp(x - boxW / 2, 16, W - boxW - 16);
    let by = clamp(y - boxH - 12, 108, H - boxH - 22);

    ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 12);
    ctx.fill();
    ctx.strokeStyle = borderColor || "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    if (hasPort) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx + 8, by + 8, portW, portW, 8);
      ctx.clip();
      ctx.drawImage(portraitImg, bx + 8, by + 8, portW, portW);
      ctx.restore();
    }

    const tx = bx + padX + (hasPort ? portW + 10 : 0);
    ctx.fillStyle = borderColor || "#fde047";
    ctx.font = "900 11.5px Tahoma, Arial";
    ctx.textAlign = "left";
    ctx.fillText(speakerName || "", tx, by + 18);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12.5px Tahoma, Arial";
    lines.forEach((l, idx) => {
      ctx.fillText(l, tx, by + 35 + idx * 17);
    });
    ctx.restore();
  }

  function drawInteriorRouteView(ctx, W, H) {
    const s = (api && api.sprites) || {};
    const mq = window.MurinoMilkQuest;
    const installed = mq && mq.getInstalledMap ? mq.getInstalledMap() : { battery: true, sandbox: true, fuse: true, controller: true };
    const leg = LEGS[Math.min(rt.legIdx, LEGS.length - 1)];
    const biome = leg ? leg.biome : "murino";
    const isMurino = biome === "murino" || biome === "murino_to_myt" || biome === "myt_to_murino";

    // Scrolling rails / ground outside the cutaway tram edges
    ctx.fillStyle = isMurino ? "#334155" : biome.includes("milk") ? "#365314" : "#15803d";
    ctx.fillRect(0, 0, W, H);
    const sleeperSpan = 64;
    const shift = rt.worldOffset % sleeperSpan;
    ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    for (let x = -sleeperSpan; x < W + sleeperSpan; x += sleeperSpan) {
      ctx.fillRect(x - shift, 12, 16, 48);
      ctx.fillRect(x - shift, H - 56, 16, 48);
    }

    ctx.save();
    // Apply subtle realistic chassis vibration when moving, plus event zoom onto Brother
    const isMoving = rt.phase === "cruising" || rt.phase === "cut_banner" || (rt.activeEvent && rt.activeEvent.savedPhase === "cruising");
    const vibX = isMoving ? Math.sin(rt.time * 24) * 1.1 * rt.speedFactor : 0;
    const vibY = isMoving ? Math.cos(rt.time * 31) * 1.3 * rt.speedFactor : 0;

    if (rt.camZoom > 1.005) {
      ctx.translate(W / 2, H / 2);
      ctx.scale(rt.camZoom, rt.camZoom);
      ctx.translate(-clamp(rt.camFocusX, W / (2 * rt.camZoom), W - W / (2 * rt.camZoom)), -clamp(rt.camFocusY, H / (2 * rt.camZoom), H - H / (2 * rt.camZoom)));
    }
    ctx.translate(vibX, vibY);

    if (s.tramInteriorBg && s.tramInteriorBg.complete && s.tramInteriorBg.naturalWidth > 0) {
      ctx.drawImage(s.tramInteriorBg, 0, 0, W, H);
    }
    if (installed.battery && s.tramPatchBattery && s.tramPatchBattery.complete) {
      ctx.drawImage(s.tramPatchBattery, 712, 291, 128, 121);
    }
    if (installed.sandbox && s.tramPatchSandbox && s.tramPatchSandbox.complete) {
      ctx.drawImage(s.tramPatchSandbox, 848, 380, 118, 80);
    }
    if (installed.fuse && s.tramPatchFuse && s.tramPatchFuse.complete) {
      ctx.drawImage(s.tramPatchFuse, 1018, 124, 100, 84);
    }
    if (installed.controller && s.tramPatchController && s.tramPatchController.complete) {
      ctx.drawImage(s.tramPatchController, 1076, 268, 68, 72);
    }

    // Animated controller lever pull during cut_sit
    if (rt.phase === "cut_sit") {
      ctx.save();
      ctx.translate(1108, 304);
      ctx.rotate(-0.35 + rt.cutLeverPull * 0.72);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-3, -24, 6, 24);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, -25, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Mellstroy in cut_walk vs seated in cab armchair
    if (rt.phase === "cut_walk") {
      const walkImg = s.mellWalk;
      if (walkImg && walkImg.complete && walkImg.naturalWidth > 0) {
        const frame = Math.floor(rt.cutMellPhase * 1.4) % 16;
        const col = frame % 4;
        const row = Math.floor(frame / 4);
        ctx.drawImage(walkImg, col * 120, row * 180, 120, 180, rt.cutMellX - 45, rt.cutMellY - 135, 90, 135);
      } else if (s.mellIdle && s.mellIdle.complete) {
        drawWorldCharacter(ctx, s.mellIdle, rt.cutMellX, rt.cutMellY, 132, 1, true, rt.cutMellPhase);
      }
    } else if (routeSprites.mellSeated && routeSprites.mellSeated.complete && routeSprites.mellSeated.naturalWidth > 0) {
      ctx.drawImage(routeSprites.mellSeated, CAB_SEAT.x - 42, CAB_SEAT.y - 68, 86, 102);
    }

    // Y-sort passengers + Brother conductor (compact width clamp so bust sprites fit inside seats!)
    const actors = [];
    for (const p of rt.passengers) {
      const targetH = p.seated && !p.walking ? 108 : 126;
      const maxW = p.seated && !p.walking ? 62 : 76;
      actors.push({
        sortY: p.y,
        fn: () => drawWorldCharacter(ctx, p.img, p.x, p.y, targetH, p.facing, p.walking, p.walkPhase, p.scaleY, p.rotation, p.alpha, maxW),
      });
    }
    if (save.bratHired) {
      actors.push({
        sortY: rt.brat.y,
        fn: () => {
          drawWorldCharacter(ctx, routeSprites.bratWorld, rt.brat.x, rt.brat.y, 138, rt.brat.facing, rt.brat.walking, rt.brat.walkPhase, 1, 0, 1, 86);
          if (rt.brat.hasGun && routeSprites.gunPm && routeSprites.gunPm.complete) {
            ctx.save();
            ctx.translate(rt.brat.x + rt.brat.facing * 26, rt.brat.y - 74);
            ctx.scale(rt.brat.facing, 1);
            ctx.drawImage(routeSprites.gunPm, -14, -14, 38, 28);
            ctx.restore();
          }
        },
      });
    }
    actors.sort((a, b) => a.sortY - b.sortY);
    for (const a of actors) a.fn();

    // Bouncing Fog coins shaken from Zayats
    for (const c of rt.looseCoins) {
      if (routeSprites.fogCoin && routeSprites.fogCoin.complete) {
        ctx.drawImage(routeSprites.fogCoin, c.x - 11, c.y - 11, 22, 22);
      }
    }

    // Flying kicked passengers & shattering glass shards
    for (const f of rt.flyingObjects) {
      drawWorldCharacter(ctx, f.img, f.x, f.y, f.h, 1, false, 0, 1, f.rot, f.alpha);
    }
    for (const g of rt.glassShards) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rot);
      ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
      ctx.beginPath();
      ctx.moveTo(0, -g.size);
      ctx.lineTo(g.size, g.size * 0.7);
      ctx.lineTo(-g.size * 0.8, g.size * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Ticket punch sparks
    for (const sp of rt.ticketSparks) {
      const a = 1 - sp.age / sp.maxAge;
      ctx.save();
      ctx.globalAlpha = a;
      if (routeSprites.tramTicket && routeSprites.tramTicket.complete) {
        ctx.drawImage(routeSprites.tramTicket, sp.x - 24, sp.y - sp.age * 28, 48, 26);
      }
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "900 12px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText("+17 $F 🎫", sp.x, sp.y - 6 - sp.age * 28);
      ctx.restore();
    }

    ctx.restore();

    // Draw readable foreground speech bubbles unscaled & strictly clamped inside screen!
    if (rt.phase === "event" && rt.activeEvent) {
      const step = rt.activeEvent.steps[rt.activeEvent.stepIdx];
      if (step && (step.kind === "say" || step.kind === "brat_voice_line")) {
        const isBrat = step.speaker === "brat" || step.kind === "brat_voice_line";
        const speakerObj = isBrat ? rt.brat : rt.activeEvent.pax;
        const pImg = isBrat
          ? rt.brat.emotion === "angry"
            ? routeSprites.bratAngry
            : rt.brat.emotion === "wave"
            ? routeSprites.bratWave
            : routeSprites.bratNeutral
          : { complete: true, naturalWidth: 1, src: "" };
        const name = isBrat ? "Брат (Кондуктор)" : rt.activeEvent.pax ? rt.activeEvent.pax.name : "Пассажир";
        drawWorldSpeechBubble(
          ctx,
          W,
          H,
          speakerObj ? speakerObj.x : W * 0.5,
          speakerObj ? speakerObj.y - 120 : H * 0.5,
          name,
          step.text,
          isBrat ? pImg : null,
          isBrat ? "#fde047" : "#38bdf8"
        );
      }
    } else if (rt.babkaChatBubble && rt.babkaChatBubble.speaker) {
      const sp = rt.babkaChatBubble.speaker;
      drawWorldSpeechBubble(ctx, W, H, sp.x, sp.y - 115, sp.name, rt.babkaChatBubble.text, null, "#f472b6");
    }
  }

  function draw(ctx, W, H) {
    if (!rt.active) return;
    if (rt.viewMode === "exterior") {
      drawExteriorRouteView(ctx, W, H);
    } else {
      drawInteriorRouteView(ctx, W, H);
    }

    // Subtle cinema letterbox during launch cutscene steps 1-3
    if (rt.phase === "cut_walk" || rt.phase === "cut_sit" || rt.phase === "cut_rollout") {
      ctx.fillStyle = "rgba(2, 6, 23, 0.85)";
      ctx.fillRect(0, 0, W, 38);
      ctx.fillRect(0, H - 38, W, 38);
    }
  }

  function toggleView() {
    if (!rt.active) return;
    if (["cut_walk", "cut_sit", "cut_rollout", "depot_arrive"].includes(rt.phase)) return;
    rt.viewMode = rt.viewMode === "exterior" ? "interior" : "exterior";
    renderRouteHud();
  }

  function bindUi() {
    const e = els();
    if (e.launchBtn) e.launchBtn.addEventListener("click", startRoute);
    if (e.viewToggleBtn) e.viewToggleBtn.addEventListener("click", toggleView);
    if (e.hireBratHudBtn) e.hireBratHudBtn.addEventListener("click", () => openBratHireDialog(null));

    if (e.fareDrawer) {
      e.fareDrawer.addEventListener("click", (ev) => {
        const btn = ev.target.closest("[data-denom]");
        if (!btn || !rt.fareMinigame.open || rt.fareMinigame.mode !== "cash") return;
        const val = Number(btn.getAttribute("data-denom"));
        if (val > 0) {
          rt.fareMinigame.picked.push(val);
          playTone(720, 960, 0.06, "sine", 0.08);
          syncCashUi();
        }
      });
    }

    if (e.farePickedChips) {
      e.farePickedChips.addEventListener("click", (ev) => {
        const chip = ev.target.closest("[data-cidx]");
        if (!chip || !rt.fareMinigame.open) return;
        const idx = Number(chip.getAttribute("data-cidx"));
        if (!Number.isNaN(idx)) {
          rt.fareMinigame.picked.splice(idx, 1);
          syncCashUi();
        }
      });
    }

    if (e.fareResetBtn) {
      e.fareResetBtn.addEventListener("click", () => {
        rt.fareMinigame.picked = [];
        syncCashUi();
      });
    }

    if (e.fareConfirmBtn) {
      e.fareConfirmBtn.addEventListener("click", () => {
        const m = rt.fareMinigame;
        if (!m.open || m.mode !== "cash") return;
        const sum = getPickedSum();
        if (sum !== m.changeNeed) {
          if (e.fareCashMsg) {
            e.fareCashMsg.classList.add("error");
            e.fareCashMsg.textContent = `Неверная сдача! Нужно ${m.changeNeed} $F, выбрано ${sum} $F`;
          }
          playTone(220, 140, 0.16, "sawtooth", 0.12);
          return;
        }
        completeCurrentFare();
      });
    }

    if (e.grabTermBtn) {
      e.grabTermBtn.addEventListener("click", () => {
        const m = rt.fareMinigame;
        if (!m.open || m.mode !== "card") return;
        m.terminalGrabbed = true;
        playTone(540, 820, 0.09, "triangle", 0.1);
        syncCardUi();
      });
    }

    // Manual drag-swipe on bank card across POS sensor
    if (e.swipeCard && e.swipeTrack) {
      const updateSwipeFromClientX = (clientX) => {
        const m = rt.fareMinigame;
        if (!m.open || !m.terminalGrabbed || m.swipeApproved) return;
        const rect = e.swipeTrack.getBoundingClientRect();
        const cardW = e.swipeCard.clientWidth || 150;
        const maxRange = Math.max(20, rect.width - cardW - 12);
        const rel = clamp((clientX - rect.left - cardW * 0.35) / maxRange, 0, 1);
        m.swipeProgress = rel;
        if (rel >= 0.9) {
          m.swipeProgress = 1;
          m.swipeApproved = true;
          m.dragging = false;
          playTone(1040, 1480, 0.16, "sine", 0.16);
        }
        syncCardUi();
      };

      e.swipeCard.addEventListener("pointerdown", (ev) => {
        if (!rt.fareMinigame.terminalGrabbed || rt.fareMinigame.swipeApproved) return;
        rt.fareMinigame.dragging = true;
        try { e.swipeCard.setPointerCapture(ev.pointerId); } catch (_) {}
      });
      window.addEventListener("pointermove", (ev) => {
        if (rt.fareMinigame.dragging) updateSwipeFromClientX(ev.clientX);
      });
      window.addEventListener("pointerup", () => {
        rt.fareMinigame.dragging = false;
      });
    }

    if (e.returnCardBtn) {
      e.returnCardBtn.addEventListener("click", () => {
        const m = rt.fareMinigame;
        if (!m.open || m.mode !== "card" || !m.swipeApproved) return;
        completeCurrentFare();
      });
    }

    window.addEventListener("keydown", (ev) => {
      if (rt.active && ev.code === "Tab") {
        ev.preventDefault();
        toggleView();
      }
    });
  }

  function init(bridge) {
    api = bridge;
    loadSave();
    preloadAssets();
    initAmbientParticles();
    bindUi();
    syncLaunchButton();
  }

  // Test / verification helpers for deterministic headless inspection
  function _debugSetLegDuration(sec) {
    debugLegDuration = Number(sec) || 0;
  }

  function _debugSkipLeg() {
    if (!rt.active) return;
    if (rt.phase === "cut_walk" || rt.phase === "cut_sit" || rt.phase === "cut_rollout" || rt.phase === "cut_banner") {
      const e = els();
      if (e.chapterBanner) e.chapterBanner.classList.add("hidden");
      rt.phase = "cruising";
      rt.speedFactor = 1;
      rt.legTimer = 0.05;
      return;
    }
    if (rt.phase === "cruising") {
      rt.legTimer = 0.05;
    } else if (rt.phase === "stop_boarding" || rt.phase === "stop_fare") {
      const e = els();
      rt.fareMinigame.open = false;
      if (e.fareOverlay) e.fareOverlay.classList.add("hidden");
      rt.boardingCursor = rt.boardingQueue.length;
      advanceAfterStop();
    } else if (rt.phase === "depot_arrive") {
      rt.phaseTimer = 0.02;
    }
  }

  function _debugTriggerEvent(kind) {
    if (!rt.active) return false;
    save.bratHired = true;
    persistSave();
    if (kind === "priora") {
      const pax = spawnPassenger({ archetype: "priora", subtype: 0, paid: false, evaderKind: "priora" });
      pax.x = pax.targetX;
      pax.y = pax.targetY;
      pax.walking = false;
      startPrioraEvent(pax);
      return true;
    }
    if (kind === "zayats") {
      const pax = spawnPassenger({ archetype: "myt", subtype: 1, paid: false, evaderKind: "zayats", destLeg: rt.legIdx + 1 });
      pax.x = pax.targetX;
      pax.y = pax.targetY;
      pax.walking = false;
      pax.evaderStopsLeft = 0;
      startZayatsConfrontEvent(pax);
      return true;
    }
    if (kind === "zayats_shake") {
      const pax =
        rt.passengers.find((p) => p.evaderKind === "zayats") ||
        spawnPassenger({ archetype: "babka", subtype: 2, paid: false, evaderKind: "zayats", destLeg: rt.legIdx + 1 });
      pax.x = pax.targetX;
      pax.y = pax.targetY;
      pax.walking = false;
      startZayatsBoltAndShakeEvent(pax, null);
      return true;
    }
    return false;
  }

  function _debugForceTwoBabkas() {
    rt.passengers = rt.passengers.filter((p) => p.groupId !== "upper_left");
    const g = SEAT_GROUPS[1];
    const b1 = spawnPassenger({
      archetype: "babka",
      subtype: 0,
      paid: true,
      forcedSeat: { seated: true, groupId: g.id, seatSubIdx: 0, seat: g.seats[0] },
    });
    const b2 = spawnPassenger({
      archetype: "babka",
      subtype: 1,
      paid: true,
      forcedSeat: { seated: true, groupId: g.id, seatSubIdx: 1, seat: g.seats[1] },
    });
    b1.x = b1.targetX; b1.y = b1.targetY; b1.walking = false;
    b2.x = b2.targetX; b2.y = b2.targetY; b2.walking = false;
    rt.babkaChatCooldown = 0;
    rt.babkaChatBubble = null;
  }

  function _debugForceBabkaPlusOther() {
    rt.passengers = rt.passengers.filter((p) => p.groupId !== "upper_left");
    const g = SEAT_GROUPS[1];
    const b1 = spawnPassenger({
      archetype: "babka",
      subtype: 0,
      paid: true,
      forcedSeat: { seated: true, groupId: g.id, seatSubIdx: 0, seat: g.seats[0] },
    });
    const other = spawnPassenger({
      archetype: "priora",
      subtype: 0,
      paid: true,
      forcedSeat: { seated: true, groupId: g.id, seatSubIdx: 1, seat: g.seats[1] },
    });
    b1.x = b1.targetX; b1.y = b1.targetY; b1.walking = false;
    other.x = other.targetX; other.y = other.targetY; other.walking = false;
    rt.babkaChatBubble = null;
  }

  window.MurinoTramRoute = {
    init,
    isActive: () => rt.active,
    startRoute,
    syncLaunchButton,
    update,
    draw,
    toggleView,
    updateDepotCloud,
    drawDepotCloud,
    isDepotCloudVisible: () => rt.depotCloud.visible,
    _debugSetLegDuration,
    _debugSkipLeg,
    _debugTriggerEvent,
    _debugForceTwoBabkas,
    _debugForceBabkaPlusOther,
    _debugFindChattingBabkaPair: findChattingBabkaPair,
    _debugGetSnapshot: () => ({
      active: rt.active,
      phase: rt.phase,
      viewMode: rt.viewMode,
      legIdx: rt.legIdx,
      currentStopId: rt.currentStopId,
      legTimer: rt.legTimer,
      lastRolledDuration: rt.lastRolledDuration,
      paxCount: rt.passengers.length,
      tripEarned: rt.tripEarned,
      tripBratCut: rt.tripBratCut,
      bratHired: save.bratHired,
      firstRouteDone: save.firstRouteDone,
      fareOpen: rt.fareMinigame.open,
      fareMode: rt.fareMinigame.mode,
      fareChangeNeed: rt.fareMinigame.changeNeed,
      activeEventType: rt.activeEvent ? rt.activeEvent.type : null,
      activeEventStep: rt.activeEvent ? rt.activeEvent.steps[rt.activeEvent.stepIdx] : null,
      babkaBubble: rt.babkaChatBubble ? rt.babkaChatBubble.text : null,
      depotCloudVisible: rt.depotCloud.visible,
    }),
  };
})();
