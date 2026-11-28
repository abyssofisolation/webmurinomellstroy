(() => {
  "use strict";

  const CANVAS_W = 1280;
  const CANVAS_H = 720;
  const STORAGE_KEY = "mellstroy_murino_follars_v1";
  const SETTINGS_KEY = "mellstroy_murino_settings_v1";
  const SKILL_BRATVA_KEY = "mellstroy_murino_skill_bratva_v1";
  const NICK_KEY = "mellstroy_murino_nick_v1";
  const SERVER_KEY = "mellstroy_murino_server_v1";
  const INV_KEY = "mellstroy_murino_inv_v1";
  const LIT_BOSS_KEY = "mellstroy_murino_lit_boss_v2";
  const LIT_BOSS_RESPAWN_KEY = "mellstroy_murino_lit_respawn_v2";
  const LIT_BOSS_RESPAWN_MS = 60000;
  const INTRO_COLS = 10;
  const INTRO_FW = 192;
  const INTRO_FH = 232;
  const INTRO_FRAMES = 98;
  const INTRO_DUR = 6.97;

  const VEGGIE_CATALOG = [
    { id: "melon", name: "Дыня", emoji: "🍈", price: 15, heal: 22, kind: "food" },
    { id: "cucumber", name: "Огурцы", emoji: "🥒", price: 8, heal: 10, kind: "food" },
    { id: "tomato", name: "Помидоры", emoji: "🍅", price: 9, heal: 12, kind: "food" },
    { id: "carrot", name: "Морковка", emoji: "🥕", price: 7, heal: 10, kind: "food" },
    { id: "cabbage", name: "Капуста", emoji: "🥬", price: 10, heal: 14, kind: "food" },
    { id: "onion", name: "Лук", emoji: "🧅", price: 6, heal: 8, kind: "food" },
    { id: "potato", name: "Картошка", emoji: "🥔", price: 8, heal: 11, kind: "food" },
    { id: "coffee", name: "Кофе 3в1", emoji: "☕", price: 14, heal: 16, speedBuff: 8, kind: "drink" },
    { id: "lit_original", name: "Lit Energy", emoji: "⚡", img: "assets/can_original.png", price: 35, heal: 34, speedBuff: 12, kind: "drink" },
    { id: "lit_mango", name: "Lit Mango", emoji: "🥭", img: "assets/can_mango.png", price: 42, heal: 44, speedBuff: 14, kind: "drink" },
  ];

  const DORM_CATALOG = [
    { id: "doshirak", name: "Доширак острый", emoji: "🍜", price: 16, heal: 26, kind: "food" },
    { id: "sausage_bun", name: "Сосиска в тесте", emoji: "🌭", price: 12, heal: 18, kind: "food" },
    { id: "tea_mug", name: "Чай с лимоном", emoji: "🍵", price: 10, heal: 15, speedBuff: 6, kind: "drink" },
    { id: "coffee", name: "Кофе 3в1", emoji: "☕", price: 14, heal: 18, speedBuff: 8, kind: "drink" },
    { id: "lit_original", name: "Lit Energy", emoji: "⚡", img: "assets/can_original.png", price: 34, heal: 34, speedBuff: 12, kind: "drink" },
  ];

  const ARMY_CATALOG = [
    { id: "tushonka", name: "Тушёнка ГОСТ", emoji: "🥫", price: 32, heal: 58, kind: "food" },
    { id: "irp_pack", name: "Сухпаёк ИРП", emoji: "🍱", price: 58, heal: 100, speedBuff: 10, kind: "food" },
    { id: "coffee", name: "Крепкий кофе", emoji: "☕", price: 14, heal: 18, speedBuff: 10, kind: "drink" },
    { id: "army_helmet", name: "Каска СШ-68", emoji: "🪖", price: 4500, desc: "-35% входящего урона", kind: "helmet" },
    { id: "army_ak", name: "Боекомплект АК-47", emoji: "🔫", img: "assets/gun_ak.png", price: 180, desc: "АК-47 (25 патр.)", kind: "weapon_ak" },
  ];

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const follarsCountEl = document.getElementById("follars-count");
  const follarsPillEl = document.getElementById("follars-pill");
  const hpPillEl = document.getElementById("hp-pill");
  const hpFillEl = document.getElementById("hp-fill");
  const hpTextEl = document.getElementById("hp-text");
  const weaponPillEl = document.getElementById("weapon-pill");
  const weaponIconEl = document.getElementById("weapon-icon");
  const weaponAmmoEl = document.getElementById("weapon-ammo");
  const zonePillEl = document.getElementById("zone-pill");
  const invBtn = document.getElementById("inv-btn");
  const coopPillEl = document.getElementById("coop-pill");
  const chatBtn = document.getElementById("chat-btn");
  const chatBox = document.getElementById("chat-box");
  const chatMessagesEl = document.getElementById("chat-messages");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const playerNameInput = document.getElementById("player-name");
  const serverUrlInput = document.getElementById("server-url");
  const zoneBannerEl = document.getElementById("zone-banner");
  const bossBarWrap = document.getElementById("boss-bar-wrap");
  const bossNameEl = document.getElementById("boss-name");
  const bossHpFill = document.getElementById("boss-hp-fill");
  const bossHpText = document.getElementById("boss-hp-text");
  const bossDialogOverlay = document.getElementById("boss-dialog-overlay");
  const bossDialogPortrait = document.getElementById("boss-dialog-portrait");
  const bossDialogText = document.getElementById("boss-dialog-text");
  const bossDialogNext = document.getElementById("boss-dialog-next");
  const pauseBtn = document.getElementById("pause-btn");
  const pauseOverlay = document.getElementById("pause-overlay");
  const resumeBtn = document.getElementById("resume-btn");
  const homeBtn = document.getElementById("home-btn");
  const interactBtn = document.getElementById("interact-btn");
  const volMusicEl = document.getElementById("vol-music");
  const volSfxEl = document.getElementById("vol-sfx");
  const volVoiceEl = document.getElementById("vol-voice");
  const volMusicValEl = document.getElementById("vol-music-val");
  const volSfxValEl = document.getElementById("vol-sfx-val");
  const volVoiceValEl = document.getElementById("vol-voice-val");
  const autoAimChk = document.getElementById("auto-aim-chk");
  const startOverlay = document.getElementById("start-overlay");
  const gameoverOverlay = document.getElementById("gameover-overlay");
  const gameoverTitleEl = gameoverOverlay.querySelector("h1");
  const gameoverStatsEl = document.getElementById("gameover-stats");
  const playBtn = document.getElementById("play-btn");
  const retryBtn = document.getElementById("retry-btn");
  const punchBtn = document.getElementById("punch-btn");
  const punchEmojiEl = punchBtn.querySelector(".punch-emoji");
  const punchTextEl = punchBtn.querySelector(".punch-text");
  const skillBratvaBtn = document.getElementById("skill-bratva-btn");
  const skillBratvaCdEl = document.getElementById("skill-bratva-cd");
  const wizardOverlay = document.getElementById("wizard-overlay");
  const buyBratvaBtn = document.getElementById("buy-bratva-btn");
  const closeWizardBtn = document.getElementById("close-wizard-btn");
  const tajikOverlay = document.getElementById("tajik-overlay");
  const tajikTagEl = tajikOverlay ? tajikOverlay.querySelector(".tajik-tag") : null;
  const tajikTitleEl = tajikOverlay ? tajikOverlay.querySelector(".tajik-speech-box h3") : null;
  const tajikPortraitEl = document.getElementById("tajik-portrait");
  const tajikHandHotspot = document.getElementById("tajik-hand-hotspot");
  const tajikSpeechEl = document.getElementById("tajik-speech");
  const tajikShopGrid = document.getElementById("tajik-shop-grid");
  const tajikSecretShop = document.getElementById("tajik-secret-shop");
  const buyBucketBtn = document.getElementById("buy-bucket-btn");
  const buyKeyBtn = document.getElementById("buy-key-btn");
  const closeTajikBtn = document.getElementById("close-tajik-btn");
  const inventoryOverlay = document.getElementById("inventory-overlay");
  const invHelmetSlot = document.getElementById("inv-helmet-slot");
  const invPreviewCanvas = document.getElementById("inv-preview-canvas");
  const mcArmorStat = document.getElementById("mc-armor-stat");
  const mcKeyStat = document.getElementById("mc-key-stat");
  const mcInvGrid = document.getElementById("mc-inv-grid");
  const mcHotbarGrid = document.getElementById("mc-hotbar-grid");
  const closeInvBtn = document.getElementById("close-inv-btn");
  const joystickZone = document.getElementById("joystick-zone");
  const joystickKnob = document.getElementById("joystick-knob");

  // Load sprites
  const sprites = {
    facade: new Image(),
    mellIdle: new Image(),
    mellWalk: new Image(),
    mellPunch: new Image(),
    dog: new Image(),
    bill: new Image(),
    priora: new Image(),
    gunPm: new Image(),
    gunAk: new Image(),
    hammer: new Image(),
    fogSuit: new Image(),
    shopEblan: new Image(),
    shopFog: new Image(),
    dedWizard: new Image(),
    tajikIdle: new Image(),
    tajikThumb: new Image(),
    prioraSecret: new Image(),
    archGate: new Image(),
    bucket: new Image(),
    eblanInterior: new Image(),
    cashierCounter: new Image(),
    bossLitvin: new Image(),
    litvinIntroSheet: new Image(),
    litvinP1: new Image(),
    litvinKing: new Image(),
    litvinFinger: new Image(),
    litvinAngry: new Image(),
    mangoPuddle: new Image(),
    cans: {},
    litArenaLogo: new Image(),
    litArenaDoor: new Image(),
    litArenaBg: new Image(),
    litFactoryBg: new Image(),
    mytishchiFacade: new Image(),
    dormFacade: new Image(),
    armyBaseBg: new Image(),
    bratva: [],
    guys: [],
    babkas: [],
  };
  sprites.facade.src = "assets/murino_facade.jpg";
  sprites.mellIdle.src = "assets/mell_idle.png";
  sprites.mellWalk.src = "assets/mell_walk_sheet.png";
  sprites.mellPunch.src = "assets/mell_punch_sheet.png";
  sprites.dog.src = "assets/dog.png";
  sprites.bill.src = "assets/follar_bill.png";
  sprites.priora.src = "assets/priora.png";
  sprites.gunPm.src = "assets/gun_pm.png";
  sprites.gunAk.src = "assets/gun_ak.png";
  sprites.hammer.src = "assets/hammer.png";
  sprites.fogSuit.src = "assets/fog_suit.png";
  sprites.shopEblan.src = "assets/shop_eblan.png";
  sprites.shopFog.src = "assets/shop_fog.png";
  sprites.dedWizard.src = "assets/ded_wizard.png";
  sprites.tajikIdle.src = "assets/tajik_idle.png";
  sprites.tajikThumb.src = "assets/tajik_thumb.png";
  sprites.prioraSecret.src = "assets/priora_secret.png";
  sprites.archGate.src = "assets/murino_arch.png";
  sprites.bucket.src = "assets/bucket.png";
  sprites.eblanInterior.src = "assets/eblan_interior.jpg";
  sprites.cashierCounter.src = "assets/cashier_counter.png";
  sprites.bossLitvin.src = "assets/boss_litvin.png";
  sprites.litvinIntroSheet.src = "assets/litvin_intro_sheet.webp";
  sprites.litvinP1.src = "assets/litvin_p1.png";
  sprites.litvinKing.src = "assets/litvin_king.png";
  sprites.litvinFinger.src = "assets/litvin_finger.png";
  sprites.litvinAngry.src = "assets/litvin_angry.png";
  sprites.mangoPuddle.src = "assets/mango_puddle.png";
  for (const ck of ["blueberry", "granat", "mango", "cola", "peach", "strawberry", "original"]) {
    const cimg = new Image();
    cimg.src = `assets/can_${ck}.png`;
    sprites.cans[ck] = cimg;
  }
  sprites.litArenaLogo.src = "assets/lit_arena_logo.png";
  sprites.litArenaDoor.src = "assets/lit_arena_door.png";
  sprites.litArenaBg.src = "assets/lit_arena_bg.jpg";
  sprites.litFactoryBg.src = "assets/lit_factory_bg.jpg";
  sprites.mytishchiFacade.src = "assets/mytishchi_facade.jpg";
  sprites.dormFacade.src = "assets/dorm_facade.jpg";
  sprites.armyBaseBg.src = "assets/army_base_bg.jpg";
  for (let i = 1; i <= 3; i++) {
    const bimg = new Image();
    bimg.src = `assets/bratva_${i}.png`;
    sprites.bratva.push(bimg);
  }
  for (let i = 1; i <= 3; i++) {
    const img = new Image();
    img.src = `assets/guy_${i}.png`;
    sprites.guys.push(img);
  }
  for (let i = 1; i <= 5; i++) {
    const img = new Image();
    img.src = `assets/babka_${i}.png`;
    sprites.babkas.push(img);
  }

  const WALK_COLS = 4, WALK_FRAMES = 16, WALK_FW = 120, WALK_FH = 180;
  const PUNCH_COLS = 4, PUNCH_FRAMES = 16, PUNCH_FW = 200, PUNCH_FH = 160;

  // Gritty procedural dark cracked asphalt + dirty snow texture tile
  const asphaltTile = document.createElement("canvas");
  asphaltTile.width = 512;
  asphaltTile.height = 380;
  (function buildAsphaltTexture() {
    const tctx = asphaltTile.getContext("2d");
    tctx.fillStyle = "#14171c";
    tctx.fillRect(0, 0, 512, 380);
    tctx.fillStyle = "#22262e";
    tctx.fillRect(0, 0, 512, 86);
    tctx.fillStyle = "#323842";
    tctx.fillRect(0, 82, 512, 10);
    tctx.fillStyle = "#0a0c0f";
    tctx.fillRect(0, 92, 512, 4);

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 4200; i++) {
      const x = rand() * 512;
      const y = rand() * 380;
      const lum = Math.floor(14 + rand() * 32);
      tctx.fillStyle = `rgba(${lum}, ${lum + 2}, ${lum + 5}, 0.45)`;
      tctx.fillRect(x, y, 1 + rand() * 2.5, 1 + rand() * 2);
    }
    for (let i = 0; i < 28; i++) {
      const sx = rand() * 512;
      const sy = rand() < 0.65 ? rand() * 88 : 96 + rand() * 260;
      const rx = 14 + rand() * 38;
      const ry = 5 + rand() * 14;
      const g = tctx.createRadialGradient(sx, sy, 2, sx, sy, rx);
      g.addColorStop(0, "rgba(165, 178, 192, 0.22)");
      g.addColorStop(1, "rgba(165, 178, 192, 0)");
      tctx.fillStyle = g;
      tctx.beginPath();
      tctx.ellipse(sx, sy, rx, ry, rand() * 0.4 - 0.2, 0, Math.PI * 2);
      tctx.fill();
    }
    tctx.strokeStyle = "rgba(5, 6, 8, 0.65)";
    tctx.lineWidth = 1.5;
    for (let c = 0; c < 14; c++) {
      let cx = rand() * 512;
      let cy = 96 + rand() * 260;
      tctx.beginPath();
      tctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (rand() - 0.3) * 28;
        cy += (rand() - 0.5) * 18;
        tctx.lineTo(cx, cy);
      }
      tctx.stroke();
    }
  })();

  // Audio & Settings state
  let audioCtx = null;
  let settings = { musicVol: 0.55, sfxVol: 0.85, voiceVol: 1.0, autoAim: true };
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (saved) settings = { ...settings, ...saved };
  } catch (_) {}

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) {}
  }

  function syncSettingsUI() {
    volMusicEl.value = Math.round(settings.musicVol * 100);
    volSfxEl.value = Math.round(settings.sfxVol * 100);
    volVoiceEl.value = Math.round(settings.voiceVol * 100);
    volMusicValEl.textContent = `${volMusicEl.value}%`;
    volSfxValEl.textContent = `${volSfxEl.value}%`;
    volVoiceValEl.textContent = `${volVoiceEl.value}%`;
    autoAimChk.checked = !!settings.autoAim;
  }
  syncSettingsUI();
  const buffers = { punchNa: null, dogBark: null };
  const punchFallbackEl = new Audio("assets/punch_na.mp3");
  punchFallbackEl.preload = "auto";

  const guyVoiceEls = [
    new Audio("assets/guy1_voice.mp3"),
    new Audio("assets/guy2_voice.mp3"),
    new Audio("assets/guy3_voice.mp3"),
  ];
  for (const gEl of guyVoiceEls) gEl.preload = "auto";

  // Priora music tracks + real-time bass analyser
  const prioraTracks = [
    new Audio("assets/priora_track_1.mp3"),
    new Audio("assets/priora_track_2.mp3"),
  ];
  for (const tr of prioraTracks) tr.preload = "auto";
  let activePrioraTrackIdx = -1;
  let prioraMusicPlaying = false;
  let prioraAnalyser = null;
  let prioraFreqData = null;
  const prioraMediaNodes = [null, null];

  // King Lit Energy boss music + intro voice + uncut phase 2 voice line (with GainNode loudness boost)
  const litvinMusicEl = new Audio("assets/litvin_boss_music.mp3");
  litvinMusicEl.loop = true;
  litvinMusicEl.preload = "auto";
  const litvinIntroVoiceEl = new Audio("assets/litvin_intro_voice.mp3");
  litvinIntroVoiceEl.preload = "auto";
  const litvinVibeEl = new Audio("assets/litvin_vibe.mp3");
  litvinVibeEl.preload = "auto";
  let litvinMusicPlaying = false;
  let litvinVibePlaying = false;
  let litvinAudioBoosted = false;

  function setupLitvinAudioBoost() {
    if (litvinAudioBoosted || !audioCtx || window.AndroidAudio || location.protocol === "file:") return;
    litvinAudioBoosted = true;
    const wire = (el, gainVal) => {
      try {
        const src = audioCtx.createMediaElementSource(el);
        const g = audioCtx.createGain();
        g.gain.value = gainVal;
        src.connect(g);
        g.connect(audioCtx.destination);
      } catch (_) {}
    };
    wire(litvinMusicEl, 1.75);
    wire(litvinIntroVoiceEl, 1.85);
    wire(litvinVibeEl, 4.4);
  }

  function startLitvinMusic(resetTime = false) {
    setupLitvinAudioBoost();
    litvinMusicPlaying = true;
    try {
      if (resetTime) litvinMusicEl.currentTime = 0;
      litvinMusicEl.volume = settings.musicVol <= 0.001 ? 0 : Math.min(1, 0.96 * settings.musicVol);
      litvinMusicEl.play().catch(() => {});
    } catch (_) {}
  }

  function pauseLitvinMusic() {
    try { litvinMusicEl.pause(); } catch (_) {}
  }

  function stopLitvinAudio() {
    litvinMusicPlaying = false;
    litvinVibePlaying = false;
    try { litvinMusicEl.pause(); litvinMusicEl.currentTime = 0; } catch (_) {}
    try { litvinIntroVoiceEl.pause(); litvinIntroVoiceEl.currentTime = 0; } catch (_) {}
    try { litvinVibeEl.pause(); litvinVibeEl.currentTime = 0; } catch (_) {}
    if (bossDialogOverlay) bossDialogOverlay.classList.add("hidden");
  }

  function syncLitvinAudioVolume() {
    try {
      litvinMusicEl.volume = (state.paused || settings.musicVol <= 0.001 || litvinVibePlaying)
        ? 0
        : Math.min(1, 0.96 * settings.musicVol);
      litvinIntroVoiceEl.volume = (state.paused || settings.voiceVol <= 0.001)
        ? 0
        : Math.min(1, settings.voiceVol);
      litvinVibeEl.volume = (state.paused || settings.voiceVol <= 0.001)
        ? 0
        : Math.min(1, settings.voiceVol);
    } catch (_) {}
  }

  let barkSourceNode = null;
  let barkFallbackEl = null;
  let barkActive = false;

  function unlockAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    if (!window.AndroidAudio && audioCtx) {
      if (!buffers.punchNa) {
        fetch("assets/punch_na.mp3")
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .then((b) => (b ? audioCtx.decodeAudioData(b) : null))
          .then((d) => { if (d) buffers.punchNa = d; })
          .catch(() => {});
      }
      if (!buffers.dogBark) {
        fetch("assets/dog_bark.mp3")
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .then((b) => (b ? audioCtx.decodeAudioData(b) : null))
          .then((d) => { if (d) buffers.dogBark = d; })
          .catch(() => {});
      }
      // Attach Bass-boosted AnalyserNode on HTTP (skip if file:// throws CORS taint)
      if (!prioraAnalyser && location.protocol !== "file:") {
        try {
          prioraAnalyser = audioCtx.createAnalyser();
          prioraAnalyser.fftSize = 256;
          prioraFreqData = new Uint8Array(prioraAnalyser.frequencyBinCount);
          const bassBoost = audioCtx.createBiquadFilter();
          bassBoost.type = "lowshelf";
          bassBoost.frequency.value = 88;
          bassBoost.gain.value = 7.5;
          for (let i = 0; i < 2; i++) {
            const node = audioCtx.createMediaElementSource(prioraTracks[i]);
            node.connect(bassBoost);
            prioraMediaNodes[i] = node;
          }
          bassBoost.connect(prioraAnalyser);
          prioraAnalyser.connect(audioCtx.destination);
        } catch (_) {
          prioraAnalyser = null;
        }
      }
      setupLitvinAudioBoost();
    }
  }

  function startPrioraMusicRandom() {
    stopPrioraMusic();
    prioraMusicPlaying = true;
    const idx = Math.floor(Math.random() * prioraTracks.length);
    activePrioraTrackIdx = idx;
    const tr = prioraTracks[idx];
    tr.volume = settings.musicVol <= 0.001 ? 0 : 0.05 * settings.musicVol;

    const seekAndPlay = () => {
      if (!prioraMusicPlaying || activePrioraTrackIdx !== idx) return;
      const dur = Number.isFinite(tr.duration) && tr.duration > 12 ? tr.duration : 150;
      const randPos = Math.random() * Math.max(1, dur - 12);
      try { tr.currentTime = randPos; } catch (_) {}
      tr.play().catch(() => {});
    };

    tr.onended = () => {
      if (prioraMusicPlaying) startPrioraMusicRandom();
    };

    if (tr.readyState >= 1) {
      seekAndPlay();
    } else {
      tr.addEventListener("loadedmetadata", seekAndPlay, { once: true });
      tr.load();
    }
  }

  function stopPrioraMusic() {
    prioraMusicPlaying = false;
    activePrioraTrackIdx = -1;
    for (const tr of prioraTracks) {
      try { tr.pause(); } catch (_) {}
    }
  }

  function updatePrioraMusicVolume(distToPriora) {
    if (!prioraMusicPlaying || activePrioraTrackIdx < 0) return;
    const tr = prioraTracks[activePrioraTrackIdx];
    if (state.paused || settings.musicVol <= 0.001) {
      tr.volume = 0;
      return;
    }
    const t = Math.max(0, Math.min(1, 1 - (distToPriora - 220) / 950));
    const baseVol = 0.06 + t * 0.42;
    tr.volume = Math.min(1, baseVol * settings.musicVol);
  }

  function getBassLevel() {
    if (!prioraMusicPlaying || state.paused || settings.musicVol <= 0.01) return 0;
    if (prioraAnalyser && prioraFreqData) {
      prioraAnalyser.getByteFrequencyData(prioraFreqData);
      let sum = 0;
      for (let i = 0; i < 6; i++) sum += prioraFreqData[i];
      const norm = sum / (6 * 255);
      return Math.pow(Math.max(0, (norm - 0.32) / 0.68), 1.35);
    }
    const t = performance.now() * 0.001;
    return Math.pow(Math.abs(Math.sin(t * Math.PI * 2.25)), 5) * 0.85;
  }

  function playTone(freq, dur, type = "square", vol = 0.06, endFreq = null, delay = 0) {
    if (settings.sfxVol <= 0.001 || !audioCtx) return;
    try {
      const t = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
      }
      gain.gain.setValueAtTime(vol * settings.sfxVol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur);
    } catch (_) {}
  }

  function playPunchNaSound() {
    if (settings.voiceVol <= 0.001) return;
    if (window.AndroidAudio && typeof window.AndroidAudio.playPunchNa === "function") {
      try { window.AndroidAudio.playPunchNa(); return; } catch (_) {}
    }
    if (audioCtx && buffers.punchNa) {
      try {
        const src = audioCtx.createBufferSource();
        const g = audioCtx.createGain();
        g.gain.value = settings.voiceVol;
        src.buffer = buffers.punchNa;
        src.connect(g);
        g.connect(audioCtx.destination);
        src.start(0);
        return;
      } catch (_) {}
    }
    try {
      punchFallbackEl.currentTime = 0;
      punchFallbackEl.volume = settings.voiceVol;
      punchFallbackEl.play().catch(() => {});
    } catch (_) {}
  }

  function playGuyVoice(guyIdx) {
    if (settings.voiceVol <= 0.001) return;
    if (window.AndroidAudio && typeof window.AndroidAudio.playGuyVoice === "function") {
      try { window.AndroidAudio.playGuyVoice(guyIdx); return; } catch (_) {}
    }
    const el = guyVoiceEls[guyIdx];
    if (el) {
      try {
        el.currentTime = 0;
        el.volume = settings.voiceVol;
        el.play().catch(() => {});
      } catch (_) {}
    }
  }

  function startDogBarkLoop() {
    if (barkActive || settings.sfxVol <= 0.001) return;
    barkActive = true;
    if (window.AndroidAudio && typeof window.AndroidAudio.startDogBark === "function") {
      try { window.AndroidAudio.startDogBark(); return; } catch (_) {}
    }
    if (audioCtx && buffers.dogBark) {
      try {
        const src = audioCtx.createBufferSource();
        const gain = audioCtx.createGain();
        gain.gain.value = settings.sfxVol;
        src.buffer = buffers.dogBark;
        src.loop = true;
        src.connect(gain);
        gain.connect(audioCtx.destination);
        src.start(0);
        barkSourceNode = src;
        return;
      } catch (_) {}
    }
    try {
      barkFallbackEl = new Audio("assets/dog_bark.mp3");
      barkFallbackEl.loop = true;
      barkFallbackEl.volume = settings.sfxVol;
      barkFallbackEl.play().catch(() => {});
    } catch (_) {}
  }

  function stopDogBarkLoop() {
    if (!barkActive) return;
    barkActive = false;
    if (window.AndroidAudio && typeof window.AndroidAudio.stopDogBark === "function") {
      try { window.AndroidAudio.stopDogBark(); } catch (_) {}
    }
    if (barkSourceNode) {
      try { barkSourceNode.stop(); } catch (_) {}
      barkSourceNode = null;
    }
    if (barkFallbackEl) {
      try { barkFallbackEl.pause(); barkFallbackEl.currentTime = 0; } catch (_) {}
      barkFallbackEl = null;
    }
  }

  function sfxGunshot(isAk) {
    playTone(isAk ? 165 : 230, isAk ? 0.11 : 0.08, "sawtooth", 0.11, 45);
    playTone(420, 0.05, "square", 0.06, 90);
  }

  function sfxBite() {
    playTone(130, 0.14, "sawtooth", 0.12, 42);
    playTone(90, 0.1, "square", 0.08, 35, 0.04);
  }

  function sfxBillPickup() {
    if (window.MurinoAudio) {
      window.MurinoAudio.playBillRustle(audioCtx, settings.sfxVol);
      return;
    }
    playTone(880, 0.05, "triangle", 0.06);
    playTone(1244, 0.1, "triangle", 0.06, null, 0.045);
  }

  function sfxMenuPickup() {
    playTone(880, 0.05, "triangle", 0.06);
    playTone(1244, 0.1, "triangle", 0.06, null, 0.045);
  }

  function checkFullHpChime(prevHp) {
    const p = state.player;
    if (prevHp < p.maxHp && p.hp >= p.maxHp && window.MurinoAudio) {
      window.MurinoAudio.playFullHpChime(audioCtx, settings.sfxVol);
      state.popups.push({
        x: p.x,
        y: p.y - 134,
        text: "❤ ПОЛНОЕ ЗДОРОВЬЕ!",
        color: "#4ade80",
        age: 0,
        maxAge: 0.95,
      });
    }
  }

  function sfxTransition() {
    playTone(110, 0.25, "sine", 0.05, 48);
  }

  function sfxCarHorn() {
    playTone(349, 0.16, "sawtooth", 0.08);
    playTone(440, 0.16, "sawtooth", 0.08);
  }

  const BABKA_LINES = [
    "НАРКОМАН!",
    "АХ ТЫ ИРОД!",
    "ПЕНСИЮ ВЕРНИ!",
    "ХУЛИГАН!",
    "В ПОЛИЦИЮ ПОЗВОНЮ!",
    "УЙДИ ОКАЯННЫЙ!",
    "ШПАНА МУРИНСКАЯ!",
    "ЧТОБ ТЕБЯ ФОГ ЗАБРАЛ!",
  ];

  const HIT_WORDS = ["НА!", "ХРЯСЬ!", "БАМ!", "ШЛЁП!"];

  function makeBench(id, x, y, occupants) {
    return {
      id, x, y, w: 162, h: 44,
      occupants: occupants.map((bType, idx) => ({
        bType,
        offsetX: occupants.length === 1 ? 0 : idx === 0 ? -36 : 36,
        hp: 3, maxHp: 3,
        hitFlash: 0, shakeTimer: 0,
        koTimer: 0, koAngle: 0, koVx: 0, koVy: 0, koOffsetX: 0, koOffsetY: 0,
        respawnTimer: 0, bubbleText: "", bubbleTimer: 0,
        walkState: "seated",
        walkX: 0,
        walkY: 0,
        walkFacingX: 1,
        walkPhase: 0,
        walkAlpha: 1,
      })),
    };
  }

  function getBabkaPos(babka, bench) {
    if (babka.walkState === "entering") {
      return { x: babka.walkX, y: babka.walkY };
    }
    return { x: bench.x + babka.offsetX, y: bench.y - 5 };
  }

  function getNearestSpawnOrigin(zone, targetX) {
    const candidates = [];
    if (zone.entrances) {
      for (const e of zone.entrances) candidates.push({ x: e.x, y: 382, kind: "entrance" });
    }
    if (zone.doors) {
      for (const d of zone.doors) candidates.push({ x: d.x, y: 384, kind: "door" });
    }
    if (zone.arch) {
      candidates.push({ x: zone.arch.x, y: 384, kind: "arch" });
    }
    if (candidates.length === 0) {
      const edgeX = targetX < zone.width * 0.5 ? 20 : zone.width - 20;
      return { x: edgeX, y: 400, kind: "edge" };
    }
    let best = candidates[0];
    let bestD = Math.abs(best.x - targetX);
    for (const c of candidates) {
      const d = Math.abs(c.x - targetX);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  function makeGuy(idx, x, y, weapon, maxHp, dropChance = 0.09) {
    return {
      idx, // 0, 1, 2
      homeX: x,
      homeY: y,
      x, y,
      weapon, // 'pm' | 'ak' | 'hammer' | null
      hp: maxHp,
      maxHp,
      dropChance,
      aggro: false,
      shootTimer: 1.0 + idx * 0.6,
      meleeCooldown: 0.4,
      hitFlash: 0,
      shakeTimer: 0,
      koTimer: 0,
      koVx: 0,
      koVy: 0,
      koAngle: 0,
      respawnTimer: 0,
      voiceCooldown: 0,
    };
  }

  const FACADE_DRAW_H = 376;
  const FACADE_SCALE = FACADE_DRAW_H / 768;
  const FACADE_TILE_W = Math.round(1376 * FACADE_SCALE);
  const FACADE_DOOR_OFFSET_X = Math.round(429 * FACADE_SCALE);
  const FACADE_ARCH_OFFSET_X = Math.round(760 * FACADE_SCALE);

  const ZONES = {
    yard1: {
      id: "yard1",
      name: "МУРИНО • ДВОР КОРПУС 1",
      width: 3100,
      fogDensity: 0.45,
      entrances: [
        { x: 380, label: "ПОДЪЕЗД 1", floorSign: "ЭТ. 1-32" },
        { x: 1740, label: "ПОДЪЕЗД 2", floorSign: "ЭТ. 1-35" },
      ],
      wizard: { x: 278, y: 416 },
      lamps: [220, 960, 1580, 2360, 2860],
      benches: [
        makeBench("y1_b1", 560, 386, [0, 1]),
        makeBench("y1_b2", 200, 386, [2]),
        makeBench("y1_b3", 1920, 386, [3, 4]),
      ],
      shops: [],
      priora: null,
      guys: [],
      exits: [
        {
          x: 2990, y: 350, w: 110, h: 340,
          targetZone: "shops_plaza",
          spawnX: 165, spawnY: 515,
          label: "МАГАЗИНЫ →",
        },
      ],
    },
    shops_plaza: {
      id: "shops_plaza",
      name: "МУРИНО • МАГАЗИНЫ И ПРИОРА",
      width: 2800,
      fogDensity: 0.50,
      entrances: [],
      lamps: [240, 860, 1360, 1880, 2500],
      benches: [],
      shops: [
        { id: "eblan", x: 560, name: "EblanShop", type: "eblan" },
        { id: "fog", x: 2150, name: "Все от Фога", type: "fog" },
      ],
      doors: [
        { x: 445, y: 405, label: "ВОЙТИ В EBLANSHOP", targetZone: "eblan_shop", spawnX: 205, spawnY: 500 },
      ],
      priora: { x: 1360, y: 455 },
      guys: [
        makeGuy(0, 1145, 505, "pm", 14),     // Guy 1 (2-3s voice) with Makarov (7 dmg, fast shots)
        makeGuy(1, 1365, 515, "hammer", 16), // Guy 2 (3-4s voice) with Hammer (12 dmg melee chase)
        makeGuy(2, 1580, 505, "ak", 18),     // Guy 3 (8s voice) with AK (15 dmg, fast shots)
      ],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "yard1",
          spawnX: 2890, spawnY: 515,
          label: "← ДВОР 1",
        },
        {
          x: 2690, y: 350, w: 110, h: 340,
          targetZone: "avenue",
          spawnX: 165, spawnY: 515,
          label: "ПРОСПЕКТ →",
        },
      ],
    },
    avenue: {
      id: "avenue",
      name: "МУРИНО • ПРОСПЕКТ ЧЕЛОВЕЙНИКОВ",
      width: 3250,
      fogDensity: 0.60,
      entrances: [
        { x: 460, label: "ПОДЪЕЗД 3", floorSign: "ЭТ. 1-42" },
        { x: 1920, label: "ПОДЪЕЗД 4", floorSign: "ЭТ. 1-48" },
      ],
      lamps: [300, 1120, 1760, 2540, 3020],
      benches: [
        makeBench("av_b1", 640, 386, [3, 0]),
        makeBench("av_b2", 1740, 386, [4]),
        makeBench("av_b3", 2100, 386, [1, 2]),
      ],
      shops: [],
      priora: null,
      guys: [],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "shops_plaza",
          spawnX: 2590, spawnY: 515,
          label: "← МАГАЗИНЫ",
        },
        {
          x: 3140, y: 350, w: 110, h: 340,
          targetZone: "fog_alley",
          spawnX: 165, spawnY: 515,
          label: "ТУМАН →",
        },
      ],
    },
    fog_alley: {
      id: "fog_alley",
      name: "МУРИНО • ТУПИК «THE FOG»",
      width: 2650,
      fogDensity: 0.85,
      entrances: [
        { x: 520, label: "ПОДЪЕЗД 555", floorSign: "ОПАСНО" },
        { x: 1860, label: "ПОДЪЕЗД 556", floorSign: "ЭТ. 1-556" },
      ],
      arch: { x: 1220 },
      doors: [
        { x: 1220, y: 405, label: "ВОЙТИ В АРКУ", targetZone: "playground_yard", spawnX: 260, spawnY: 500 },
      ],
      lamps: [360, 1180, 1700, 2320],
      benches: [
        makeBench("fg_b1", 700, 386, [1, 4]),
        makeBench("fg_b2", 2040, 386, [0, 2]),
      ],
      shops: [],
      priora: null,
      guys: [],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "avenue",
          spawnX: 3040, spawnY: 515,
          label: "← ПРОСПЕКТ",
        },
      ],
      hasFogMonster: true,
    },
    entrance_hall: {
      id: "entrance_hall",
      name: "МУРИНО • ПОДЪЕЗД №1",
      width: 1280,
      fogDensity: 0.22,
      interior: "entrance",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      doors: [
        { x: 210, y: 430, label: "НА УЛИЦУ", action: "exit_street" },
        { x: 1050, y: 430, label: "КВАРТИРА №556", targetZone: "apartment", spawnX: 210, spawnY: 500 },
      ],
    },
    apartment: {
      id: "apartment",
      name: "МУРИНО • КВАРТИРА №556",
      width: 1280,
      fogDensity: 0.14,
      interior: "apartment",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      doors: [
        { x: 200, y: 430, label: "В ПОДЪЕЗД", targetZone: "entrance_hall", spawnX: 1050, spawnY: 485 },
      ],
    },
    eblan_shop: {
      id: "eblan_shop",
      name: "МУРИНО • EBLANSHOP (ОВОЩИ)",
      width: 1280,
      fogDensity: 0.04,
      interior: "eblan_shop",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      tajik: { x: 995, y: 510 },
      doors: [
        { x: 188, y: 405, label: "НА УЛИЦУ", targetZone: "shops_plaza", spawnX: 445, spawnY: 430 },
      ],
    },
    playground_yard: {
      id: "playground_yard",
      name: "МУРИНО • ДВОР С ПЛОЩАДКОЙ",
      width: 2100,
      fogDensity: 0.42,
      playground: true,
      entrances: [],
      lamps: [220, 760, 1300, 1840],
      benches: [
        makeBench("pg_b1", 520, 386, [0, 3]),
      ],
      shops: [],
      priora: null,
      guys: [],
      exits: [
        {
          x: 1990, y: 350, w: 110, h: 340,
          targetZone: "mytishchi",
          spawnX: 185, spawnY: 520,
          label: "МЫТИЩИ →",
          requiresBoss: true,
        },
      ],
      arch: { x: 260, label: "АРКА В ТУПИК" },
      arenaDoor: { x: 1810 },
      doors: [
        { x: 260, y: 405, label: "В АРКУ (ТУПИК)", targetZone: "fog_alley", spawnX: 1220, spawnY: 430 },
        { x: 1810, y: 405, label: "ВОЙТИ НА ЗАВОД LIT ENERGY", targetZone: "lit_arena", spawnX: 210, spawnY: 550 },
      ],
    },
    lit_arena: {
      id: "lit_arena",
      name: "МУРИНО • ЗАВОД LIT ENERGY",
      width: 2400,
      fogDensity: 0.14,
      interior: "lit_arena",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      doors: [
        { x: 135, y: 540, label: "ВЫЙТИ ВО ДВОР", targetZone: "playground_yard", spawnX: 1810, spawnY: 455 },
        { x: 2245, y: 540, label: "ЕХАТЬ В МЫТИЩИ", targetZone: "mytishchi", spawnX: 185, spawnY: 520, requiresBoss: true },
      ],
    },
    mytishchi: {
      id: "mytishchi",
      name: "МЫТИЩИ • КИРПИЧНЫЕ ДВОРЫ",
      width: 2800,
      fogDensity: 0.24,
      facadeType: "mytishchi",
      entrances: [
        { x: 420, label: "МЫТИЩИ • ДОМ 1", floorSign: "ПОДМОСКОВЬЕ" },
        { x: 1960, label: "МЫТИЩИ • ДОМ 2", floorSign: "ЦЕНТР" },
      ],
      lamps: [220, 920, 1620, 2320],
      benches: [
        makeBench("my_b1", 620, 386, [0, 4]),
        makeBench("my_b2", 2140, 386, [1, 2]),
      ],
      shops: [],
      priora: null,
      guys: [],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "playground_yard",
          spawnX: 1860, spawnY: 520,
          label: "← МУРИНО",
        },
        {
          x: 2690, y: 350, w: 110, h: 340,
          targetZone: "dorm_yard",
          spawnX: 165, spawnY: 520,
          label: "ОБЩАГА →",
        },
      ],
    },
    dorm_yard: {
      id: "dorm_yard",
      name: "МЫТИЩИ • ОБЩЕЖИТИЕ УНИВЕРА",
      width: 2400,
      fogDensity: 0.40,
      exteriorType: "dorm_yard",
      entrances: [
        { x: 1200, label: "ОБЩЕЖИТИЕ №3", floorSign: "ЭТ. 1-4", doorOnly: true },
      ],
      lamps: [220, 740, 1660, 2180],
      benches: [
        makeBench("dm_b1", 660, 386, [0, 3]),
        makeBench("dm_b2", 1740, 386, [2, 4]),
      ],
      shops: [],
      priora: null,
      guys: [
        makeGuy(1, 1460, 510, "hammer", 18, 0.14),
        makeGuy(0, 1940, 505, "pm", 17, 0.14),
      ],
      doors: [
        { x: 1200, y: 405, label: "ВОЙТИ В ОБЩЕЖИТИЕ", targetZone: "dorm_interior", spawnX: 185, spawnY: 500, doorSound: "wood" },
      ],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "mytishchi",
          spawnX: 2560, spawnY: 520,
          label: "← МЫТИЩИ",
        },
        {
          x: 2290, y: 350, w: 110, h: 340,
          targetZone: "army_base",
          spawnX: 165, spawnY: 520,
          label: "ВОИНСКАЯ ЧАСТЬ →",
        },
      ],
    },
    dorm_interior: {
      id: "dorm_interior",
      name: "ОБЩЕЖИТИЕ • КОРИДОР И КУХНЯ",
      width: 1600,
      fogDensity: 0.10,
      interior: "dorm_interior",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      merchant: { id: "dorm", x: 470, y: 445, label: "ПОГОВОРИТЬ С КОМЕНДАНТОМ" },
      doors: [
        { x: 185, y: 420, label: "НА УЛИЦУ", targetZone: "dorm_yard", spawnX: 1200, spawnY: 435, doorSound: "wood" },
      ],
    },
    army_base: {
      id: "army_base",
      name: "ВОИНСКАЯ ЧАСТЬ • КПП И ПЛАЦ",
      width: 2400,
      fogDensity: 0.34,
      exteriorType: "army_base",
      entrances: [],
      lamps: [240, 1680, 2180],
      benches: [],
      shops: [],
      priora: null,
      guys: [
        makeGuy(0, 1520, 505, "pm", 20, 0.18),
        makeGuy(2, 1860, 520, "ak", 24, 0.18),
        makeGuy(1, 2090, 495, "hammer", 22, 0.18),
      ],
      doors: [
        { x: 1045, y: 405, label: "ВОЙТИ В КАЗАРМУ", targetZone: "army_barracks", spawnX: 185, spawnY: 500, doorSound: "heavy" },
      ],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "dorm_yard",
          spawnX: 2180, spawnY: 520,
          label: "← ОБЩАГА",
        },
      ],
    },
    army_barracks: {
      id: "army_barracks",
      name: "ВОИНСКАЯ ЧАСТЬ • КАЗАРМА",
      width: 1600,
      fogDensity: 0.08,
      interior: "army_barracks",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      merchant: { id: "prapor", x: 1320, y: 445, label: "ПРАПОР • ОРУЖЕЙКА" },
      doors: [
        { x: 185, y: 420, label: "НА ПЛАЦ", targetZone: "army_base", spawnX: 1045, spawnY: 435, doorSound: "heavy" },
      ],
    },
  };

  const fogWisps = [];
  for (let i = 0; i < 24; i++) {
    fogWisps.push({
      x: Math.random() * 3200,
      y: 40 + Math.random() * 620,
      r: 170 + Math.random() * 240,
      speed: 18 + Math.random() * 26,
      alpha: 0.08 + Math.random() * 0.1,
    });
  }

  const snowFlakes = [];
  for (let i = 0; i < 85; i++) {
    snowFlakes.push({
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      r: 1.0 + Math.random() * 2.2,
      vy: 28 + Math.random() * 38,
      vx: -14 + Math.random() * 24,
      alpha: 0.2 + Math.random() * 0.4,
    });
  }

  const state = {
    started: false,
    dead: false,
    paused: false,
    zoneId: (() => {
      try {
        const z = new URLSearchParams(location.search).get("zone");
        if (z && ZONES[z]) return z;
      } catch (_) {}
      return "yard1";
    })(),
    returnZone: "yard1",
    returnX: 380,
    returnY: 420,
    nearDoor: null,
    autoAimTarget: null,
    wizardOpen: false,
    tajikOpen: false,
    activeMerchant: "rustam",
    tajikSecretUnlocked: false,
    invOpen: false,
    drivingPriora: false,
    parkedPriora: { zoneId: "playground_yard", x: 1480, y: 495, facingX: 1 },
    inv: (() => {
      try {
        const raw = localStorage.getItem(INV_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            items: Array.isArray(parsed.items) ? parsed.items : [],
            helmet: parsed.helmet || null,
            hasPrioraKey: Boolean(parsed.hasPrioraKey),
          };
        }
      } catch (_) {}
      return { items: [], helmet: null, hasPrioraKey: false };
    })(),
    bratvaOwned: (() => {
      try { return localStorage.getItem(SKILL_BRATVA_KEY) === "1"; } catch (_) { return false; }
    })(),
    litBossDefeated: (() => {
      try {
        const params = new URLSearchParams(location.search);
        if (params.get("resetboss") === "1") {
          localStorage.removeItem(LIT_BOSS_KEY);
          localStorage.removeItem(LIT_BOSS_RESPAWN_KEY);
          return false;
        }
        return localStorage.getItem(LIT_BOSS_KEY) === "1";
      } catch (_) { return false; }
    })(),
    litBossRespawnAt: (() => {
      try {
        const params = new URLSearchParams(location.search);
        if (params.get("resetboss") === "1") return 0;
        return Number(localStorage.getItem(LIT_BOSS_RESPAWN_KEY) || 0) || 0;
      } catch (_) { return 0; }
    })(),
    litBoss: null,
    mangoPuddles: [],
    bossGrenades: [],
    bossLaser: null,
    puddleSlowTimer: 0,
    puddleDamageCd: 0,
    puddleFlavor: "mango",
    drinkBuffTimer: 0,
    bratvaCooldown: 0,
    bratvaSummons: [],
    cameraX: 0,
    camZoom: 1,
    camFocusX: CANVAS_W * 0.5,
    camFocusY: CANVAS_H * 0.5,
    shakeTimer: 0,
    shakePower: 0,
    damageFlash: 0,
    bassLevel: 0,
    follars: (() => {
      let val = Number(localStorage.getItem(STORAGE_KEY) || 0) || 0;
      try {
        const params = new URLSearchParams(location.search);
        const give = Number(params.get("give"));
        if (Number.isFinite(give) && give > 0) {
          val += Math.floor(give);
          localStorage.setItem(STORAGE_KEY, String(val));
          params.delete("give");
          const cleanUrl = location.pathname + (params.toString() ? "?" + params.toString() : "");
          history.replaceState(null, "", cleanUrl);
        }
      } catch (_) {}
      return val;
    })(),

    player: {
      x: 200,
      y: 520,
      vx: 0,
      vy: 0,
      speed: 295,
      facingX: 1,
      facingY: 0,
      aimAngle: 0,
      walkTime: 0,
      isMoving: false,
      hp: 100,
      maxHp: 100,
      regenDelay: 0,
      attackTimer: 0,
      attackDuration: 0.46,
      attackCooldown: 0,
      hitApplied: false,
      weapon: null, // 'pm' | 'ak' | null
      ammo: 0,
    },

    dog: null,
    bills: [],
    weaponDrops: [],
    bullets: [],
    popups: [],
    punchRings: [],

    transition: {
      active: false,
      phase: "out",
      alpha: 0,
      targetZone: null,
      spawnX: 200,
      spawnY: 520,
    },
  };

  const BOSS_DIALOG_LINES = [
    "Литвин Король LitEnergy: Еще 1 муринский глупец решил попробовать победить меня, что бы пройти в заветные мытищи где царствует мир и покой",
    "Ну попробуй раз уж пришел",
  ];

  const BOSS_CAN_REVEALS = [
    { key: "blueberry", label: "BLUEBERRY", t: 0.15, dx: 112, dy: -138 },
    { key: "granat", label: "GRANAT", t: 2.43, dx: 138, dy: -74 },
    { key: "mango", label: "MANGO COCONUT", t: 5.03, dx: 108, dy: -14 },
    { key: "cola", label: "COLA", t: 7.50, dx: -108, dy: -14 },
    { key: "peach", label: "PEACH", t: 10.10, dx: -138, dy: -74 },
    { key: "strawberry", label: "STRAWBERRY", t: 12.70, dx: -112, dy: -138 },
    { key: "original", label: "ORIGINAL", t: 15.36, dx: 0, dy: -184 },
  ];

  function isBossCutsceneLocked() {
    const b = state.litBoss;
    return !!(
      b &&
      state.zoneId === "lit_arena" &&
      b.hp > 0 &&
      (b.stage === "pending_cam" ||
        b.stage === "cam_player" ||
        b.stage === "cam_boss" ||
        b.stage === "dialog" ||
        b.stage === "video" ||
        b.stage === "cans_reveal" ||
        b.stage === "cans_spin" ||
        b.stage === "phase2_trans")
    );
  }

  function updateBossHUD() {
    if (!bossBarWrap) return;
    const b = state.litBoss;
    const show = state.zoneId === "lit_arena" && b && b.hp > 0 && b.stage === "fight";
    bossBarWrap.classList.toggle("hidden", !show);
    if (show) {
      if (bossNameEl) {
        bossNameEl.textContent = b.phase === 2 ? "👑 КОРОЛЬ LIT ENERGY • ФАЗА 2 (БРОНЯ)" : "🛡️ ЛИТВИН • КОРОЛЬ LIT ENERGY";
      }
      const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
      if (bossHpFill) bossHpFill.style.width = `${pct}%`;
      if (bossHpText) bossHpText.textContent = `${Math.ceil(b.hp)}/${b.maxHp}`;
    }
  }

  function showBossDialogStep(step) {
    if (!state.litBoss) return;
    state.litBoss.stage = "dialog";
    state.litBoss.dialogStep = step;
    if (bossDialogPortrait) bossDialogPortrait.src = "assets/litvin_p1.png";
    if (bossDialogText) bossDialogText.textContent = BOSS_DIALOG_LINES[step] || BOSS_DIALOG_LINES[0];
    if (bossDialogNext) bossDialogNext.textContent = step === 0 ? "ДАЛЕЕ →" : "НАЧАТЬ БОЙ!";
    if (bossDialogOverlay) bossDialogOverlay.classList.remove("hidden");
  }

  function finishBossIntroVideo() {
    try { litvinIntroVoiceEl.pause(); litvinIntroVoiceEl.currentTime = 0; } catch (_) {}
    const b = state.litBoss;
    if (!b || b.stage !== "video") return;
    b.stage = "cans_reveal";
    b.stageTimer = 0;
    b.revealedCount = 0;
    b.spinAngle = 0;
    b.spinSpeed = 0;
    b.spinTimer = 0;
    b.origTilt = 0;
    startLitvinMusic(true);
    updateBossHUD();
  }

  function startBossIntroVideo() {
    const b = state.litBoss;
    if (!b) return;
    setupLitvinAudioBoost();
    b.stage = "video";
    b.stageTimer = 0;
    b.videoTimer = 0;
    if (bossDialogOverlay) bossDialogOverlay.classList.add("hidden");
    try {
      litvinIntroVoiceEl.currentTime = 0;
      litvinIntroVoiceEl.volume = settings.voiceVol <= 0.001 ? 0 : Math.min(1, settings.voiceVol);
      litvinIntroVoiceEl.onended = () => {
        if (state.litBoss && state.litBoss.stage === "video") finishBossIntroVideo();
      };
      litvinIntroVoiceEl.play().catch(() => {});
    } catch (_) {}
  }

  function advanceBossDialog() {
    const b = state.litBoss;
    if (!b || b.stage !== "dialog") return;
    unlockAudio();
    if (b.dialogStep === 0) {
      showBossDialogStep(1);
    } else {
      startBossIntroVideo();
    }
  }

  function enterPhase2Cutscene(b) {
    setupLitvinAudioBoost();
    b.phase = 2;
    b.stage = "phase2_trans";
    b.stageTimer = 0;
    b.attackType = null;
    b.attackStep = 0;
    b.attackStepTimer = 0;
    b.attackActiveTimer = 0;
    b.angryTimer = 0;
    b.recentDmg = 0;
    b.canOrbitAlpha = 1;
    state.bullets = state.bullets.filter((bul) => bul.fromPlayer || bul.remoteFriendly);
    state.bossGrenades = [];
    state.bossLaser = null;
    litvinVibePlaying = true;
    syncLitvinAudioVolume();
    state.shakeTimer = 0.45;
    state.shakePower = 11;
    state.popups.push({
      x: b.x,
      y: b.y - 196,
      text: "👑 ФАЗА 2 • ВАЙБ И ЧИЛЛ, КАК ЛИТВИН УЧИЛ!",
      color: "#6ee7b7",
      age: 0,
      maxAge: 4.5,
    });
    updateBossHUD();

    const finishPhase2 = () => {
      litvinVibePlaying = false;
      syncLitvinAudioVolume();
      if (!state.litBoss || state.litBoss.stage !== "phase2_trans") return;
      state.litBoss.stage = "fight";
      state.litBoss.attackCooldown = 0.85;
      updateBossHUD();
    };

    try {
      litvinVibeEl.currentTime = 0;
      litvinVibeEl.volume = settings.voiceVol <= 0.001 ? 0 : Math.min(1, settings.voiceVol);
      // Do NOT truncate audio early: wait for full onended ("...кайф и чилл")!
      litvinVibeEl.onended = finishPhase2;
      const p = litvinVibeEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setTimeout(finishPhase2, 8200));
      }
    } catch (_) {
      setTimeout(finishPhase2, 8200);
    }
  }

  function spawnLitBoss(zoneId) {
    stopLitvinAudio();
    state.mangoPuddles = [];
    state.bossGrenades = [];
    state.bossLaser = null;
    state.puddleSlowTimer = 0;
    state.puddleDamageCd = 0;
    state.camZoom = 1;
    if (zoneId === "lit_arena" && Date.now() >= state.litBossRespawnAt) {
      state.litBoss = {
        x: 1620,
        y: 565,
        facingX: -1,
        hp: 2000,
        maxHp: 2000,
        armor: 0.42, // Heavy boss armor: incoming damage passes at ~42%
        phase: 1,
        stage: "pending_cam",
        dialogStep: 0,
        stageTimer: 0,
        videoTimer: 0,
        revealedCount: 0,
        spinAngle: 0,
        spinSpeed: 0,
        spinTimer: 0,
        origTilt: 0,
        attackType: null,
        attackStep: 0,
        attackStepTimer: 0,
        attackActiveTimer: 0,
        attackCooldown: 1.1,
        attackCycleIdx: 0,
        angryTimer: 0,
        recentDmg: 0,
        recentDmgDecay: 0,
        meleeCooldown: 1.0,
        hitFlash: 0,
        shakeTimer: 0,
        koTimer: 0,
        koVx: 0,
        koVy: 0,
        koAngle: 0,
        carHitCd: 0,
      };
    } else {
      state.litBoss = null;
    }
    updateBossHUD();
  }

  function damageLitBoss(rawDmg, knockDirX, fromBullet = false) {
    const b = state.litBoss;
    if (!b || b.hp <= 0 || b.koTimer > 0 || b.stage !== "fight") return;
    if (window.MurinoAudio) {
      if (fromBullet) window.MurinoAudio.playBulletHit(audioCtx, settings.sfxVol);
      else if (rawDmg !== 3) window.MurinoAudio.playMeleeHit(audioCtx, settings.sfxVol, rawDmg === 2);
    }
    if (window.MurinoEffects) {
      window.MurinoEffects.spawnHitSparks(b.x, b.y - 78, b.phase === 2 ? "#f87171" : "#34d399", 10);
    }
    const baseHit =
      rawDmg >= 15
        ? 62
        : rawDmg === 3
        ? 34
        : rawDmg === 2
        ? 24
        : rawDmg === 1
        ? 14
        : rawDmg * 12;
    const armorMul = b.phase === 2 ? 0.38 : b.armor;
    const dmg = Math.max(2, Math.round(baseHit * armorMul));
    b.hp = Math.max(0, b.hp - dmg);
    b.hitFlash = 0.14;
    b.shakeTimer = 0.18;
    b.recentDmg += dmg;
    b.recentDmgDecay = 2.5;
    if (b.phase === 2 && (b.recentDmg >= 55 || b.hp <= 420)) {
      b.angryTimer = 2.6;
      b.recentDmg = 0;
    }

    state.punchRings.push({ x: b.x, y: b.y - 72, age: 0, maxAge: 0.26 });
    state.popups.push({
      x: b.x + (Math.random() - 0.5) * 34,
      y: b.y - 165,
      text: `🛡️ -${dmg} HP`,
      color: b.phase === 2 ? "#f87171" : "#34d399",
      age: 0,
      maxAge: 0.65,
    });
    updateBossHUD();

    if (b.phase === 1 && b.hp <= 1000 && b.hp > 0) {
      enterPhase2Cutscene(b);
      return;
    }

    if (b.hp <= 0) {
      b.koTimer = 1.1;
      b.koVx = (knockDirX >= 0 ? 1 : -1) * 190;
      b.koVy = -170;
      b.koAngle = 0;
      state.bossGrenades = [];
      state.bossLaser = null;
      state.mangoPuddles = [];
      state.bullets = state.bullets.filter((bul) => bul.fromPlayer || bul.remoteFriendly);
      stopLitvinAudio();
      state.litBossDefeated = true;
      state.litBossRespawnAt = Date.now() + LIT_BOSS_RESPAWN_MS;
      try {
        localStorage.setItem(LIT_BOSS_KEY, "1");
        localStorage.setItem(LIT_BOSS_RESPAWN_KEY, String(state.litBossRespawnAt));
      } catch (_) {}
      spawnFollarBills(b.x, b.y + 10, 26);
      if (addInvItem({ id: "lit_original", name: "Lit Energy", emoji: "⚡", img: "assets/can_original.png", heal: 34, speedBuff: 12, kind: "drink", stackable: true, qty: 2 })) {
        state.popups.push({
          x: b.x,
          y: b.y - 132,
          text: "+2 БАНКИ LIT ENERGY!",
          color: "#6ee7b7",
          age: 0,
          maxAge: 2.0,
        });
      }
      if (window.MurinoEffects) {
        window.MurinoEffects.spawnSodaSpray(b.x, b.y - 75, "original", 36, 320);
      }
      sfxCarHorn();
      state.shakeTimer = 0.55;
      state.shakePower = 13;
      state.popups.push({
        x: b.x, y: b.y - 175,
        text: "👑 БОСС ПОВЕРЖЕН! РЕСПАВН 60с!",
        color: "#a7f3d0",
        age: 0,
        maxAge: 2.8,
      });
      showZoneBanner("МЫТИЩИ ОТКРЫТЫ! ЛИТВИН РЕСПАВНИТСЯ ЧЕРЕЗ 60с");
      updateBossHUD();
    }
  }

  function spawnZoneDog(zoneId) {
    stopDogBarkLoop();
    spawnLitBoss(zoneId);
    const zone = ZONES[zoneId];
    if (!zone.entrances || zone.entrances.length === 0) {
      state.dog = null;
      return;
    }
    const entIdx = Math.floor(Math.random() * zone.entrances.length);
    const ent = zone.entrances[entIdx];
    const patrolX = ent.x + (Math.random() < 0.5 ? -44 : 44);
    state.dog = {
      entranceIdx: entIdx,
      x: ent.x,
      y: 378,
      patrolX,
      patrolY: 425,
      spawnTimer: 0.85,
      facingX: patrolX >= ent.x ? 1 : -1,
      hp: 4,
      maxHp: 4,
      aggro: false,
      biteCooldown: 0.3,
      hitFlash: 0,
      shakeTimer: 0,
      koTimer: 0,
      koVx: 0,
      koVy: 0,
      koAngle: 0,
      respawnTimer: 0,
      runPhase: 0,
    };
  }

  function updateFollarsHUD(bump = false) {
    follarsCountEl.textContent = String(state.follars);
    if (bump) {
      follarsPillEl.classList.remove("bump");
      void follarsPillEl.offsetWidth;
      follarsPillEl.classList.add("bump");
      setTimeout(() => follarsPillEl.classList.remove("bump"), 140);
    }
  }

  function updateHpHUD() {
    const p = state.player;
    const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    hpFillEl.style.width = `${pct}%`;
    hpTextEl.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    hpPillEl.classList.toggle("low", p.hp <= 35);
  }

  function updateWeaponHUD() {
    const p = state.player;
    if (p.weapon && p.ammo > 0) {
      weaponPillEl.classList.remove("hidden");
      if (p.weapon === "ak") {
        weaponIconEl.src = "assets/gun_ak.png";
        punchEmojiEl.textContent = "🔫";
        punchTextEl.textContent = "ОГОНЬ";
      } else if (p.weapon === "pm") {
        weaponIconEl.src = "assets/gun_pm.png";
        punchEmojiEl.textContent = "🔫";
        punchTextEl.textContent = "ОГОНЬ";
      } else {
        weaponIconEl.src = "assets/hammer.png";
        punchEmojiEl.textContent = "🔨";
        punchTextEl.textContent = "МОЛОТ";
      }
      weaponAmmoEl.textContent = `${p.ammo}/20`;
    } else {
      weaponPillEl.classList.add("hidden");
      punchEmojiEl.textContent = "👊";
      punchTextEl.textContent = "НА!";
    }
  }

  updateFollarsHUD(false);
  updateHpHUD();
  updateWeaponHUD();

  function showZoneBanner(text) {
    zonePillEl.textContent = text;
    zoneBannerEl.textContent = text;
    zoneBannerEl.classList.remove("hidden");
    zoneBannerEl.style.animation = "none";
    void zoneBannerEl.offsetWidth;
    zoneBannerEl.style.animation = "";
    clearTimeout(showZoneBanner._t);
    showZoneBanner._t = setTimeout(() => {
      zoneBannerEl.classList.add("hidden");
    }, 2200);
  }

  // Input handling
  const keys = new Set();
  const joy = { active: false, pointerId: null, dx: 0, dy: 0 };

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);
    if ((e.code === "Space" || e.code === "KeyJ" || e.code === "KeyF" || e.code === "Enter") && !e.repeat) {
      if (state.litBoss && state.litBoss.stage === "dialog") {
        advanceBossDialog();
        return;
      }
      if (!state.started) startGame();
      else if (state.dead) retryGame();
      else triggerAttack();
    } else if (e.code === "KeyE" && !e.repeat && state.litBoss && state.litBoss.stage === "dialog") {
      advanceBossDialog();
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));

  canvas.addEventListener("pointerdown", (e) => {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.invOpen) return;
    if (e.pointerType === "mouse") {
      unlockAudio();
      triggerAttack();
    }
  });

  const JOY_MAX_R = 38;
  function handleJoyMove(clientX, clientY) {
    const rect = joystickZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > JOY_MAX_R) {
      dx = (dx / dist) * JOY_MAX_R;
      dy = (dy / dist) * JOY_MAX_R;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    const norm = Math.min(1, dist / JOY_MAX_R);
    if (dist > 4) {
      joy.dx = (dx / dist) * norm;
      joy.dy = (dy / dist) * norm;
    } else {
      joy.dx = 0;
      joy.dy = 0;
    }
  }

  joystickZone.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    unlockAudio();
    joy.active = true;
    joy.pointerId = e.pointerId;
    joystickZone.setPointerCapture(e.pointerId);
    handleJoyMove(e.clientX, e.clientY);
  });
  joystickZone.addEventListener("pointermove", (e) => {
    if (!joy.active || e.pointerId !== joy.pointerId) return;
    handleJoyMove(e.clientX, e.clientY);
  });
  function resetJoy(e) {
    if (joy.pointerId !== null && e.pointerId !== joy.pointerId) return;
    joy.active = false;
    joy.pointerId = null;
    joy.dx = 0;
    joy.dy = 0;
    joystickKnob.style.transform = "translate(0px, 0px)";
  }
  joystickZone.addEventListener("pointerup", resetJoy);
  joystickZone.addEventListener("pointercancel", resetJoy);

  punchBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    unlockAudio();
    punchBtn.classList.add("active");
    if (!state.started) startGame();
    else if (state.dead) retryGame();
    else triggerAttack();
  });
  punchBtn.addEventListener("pointerup", () => punchBtn.classList.remove("active"));
  punchBtn.addEventListener("pointercancel", () => punchBtn.classList.remove("active"));

  function setPaused(paused) {
    state.paused = paused;
    if (pauseOverlay) pauseOverlay.classList.toggle("hidden", !paused);
    if (paused) {
      stopDogBarkLoop();
      if (window.MurinoAudio) {
        window.MurinoAudio.stopPrioraEngine();
        window.MurinoAudio.stopFactoryAmbience();
        window.MurinoAudio.stopStreetAmbience();
        window.MurinoAudio.stopShopAmbience();
      }
      for (const tr of prioraTracks) {
        try { if (!tr.paused) tr.pause(); } catch (_) {}
      }
      pauseLitvinMusic();
      try { if (!litvinVibeEl.paused) litvinVibeEl.pause(); } catch (_) {}
      try { if (!litvinIntroVoiceEl.paused) litvinIntroVoiceEl.pause(); } catch (_) {}
    } else {
      if (state.zoneId === "shops_plaza" && prioraMusicPlaying) {
        const tr = prioraTracks[activePrioraTrackIdx];
        if (tr) {
          tr.play().catch(() => {});
          updatePrioraMusicVolume(Math.abs(state.player.x - ZONES.shops_plaza.priora.x));
        }
      }
      if (state.litBoss) {
        if (state.litBoss.stage === "video") {
          litvinIntroVoiceEl.play().catch(() => {});
        } else if (state.litBoss.stage === "phase2_trans" && litvinVibePlaying) {
          litvinVibeEl.play().catch(() => {});
        } else if (litvinMusicPlaying) {
          litvinMusicEl.play().catch(() => {});
        }
        syncLitvinAudioVolume();
      }
      if (state.dog && state.dog.aggro && state.dog.hp > 0 && !state.dead && state.started) {
        startDogBarkLoop();
      }
    }
  }

  function syncBratvaHUD() {
    if (skillBratvaBtn) {
      skillBratvaBtn.classList.toggle("hidden", !state.bratvaOwned || !state.started || state.dead);
      const onCd = state.bratvaCooldown > 0.05;
      skillBratvaBtn.classList.toggle("on-cd", onCd);
      if (skillBratvaCdEl) {
        skillBratvaCdEl.classList.toggle("hidden", !onCd);
        if (onCd) skillBratvaCdEl.textContent = String(Math.ceil(state.bratvaCooldown));
      }
    }
    if (buyBratvaBtn) {
      if (state.bratvaOwned) {
        buyBratvaBtn.textContent = "СКИЛЛ КУПЛЕН ✓";
        buyBratvaBtn.disabled = true;
      } else if (state.follars < 200) {
        buyBratvaBtn.textContent = `НУЖНО 200 $F (ЕСТЬ ${state.follars})`;
        buyBratvaBtn.disabled = true;
      } else {
        buyBratvaBtn.textContent = "КУПИТЬ СКИЛЛ • 200 $F";
        buyBratvaBtn.disabled = false;
      }
    }
  }

  function openWizardDialog() {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.invOpen) return;
    state.wizardOpen = true;
    syncBratvaHUD();
    if (wizardOverlay) wizardOverlay.classList.remove("hidden");
  }

  function closeWizardDialog() {
    state.wizardOpen = false;
    if (wizardOverlay) wizardOverlay.classList.add("hidden");
  }

  function buyBratvaSkill() {
    if (state.bratvaOwned || state.follars < 200) return;
    state.follars -= 200;
    state.bratvaOwned = true;
    try {
      localStorage.setItem(STORAGE_KEY, String(state.follars));
      localStorage.setItem(SKILL_BRATVA_KEY, "1");
    } catch (_) {}
    updateFollarsHUD(false);
    sfxMenuPickup();
    playTone(523.25, 0.14, "triangle", 0.09);
    playTone(659.25, 0.18, "triangle", 0.09, null, 0.09);
    state.popups.push({
      x: state.player.x,
      y: state.player.y - 135,
      text: "СКИЛЛ: ПРИЗЫВАТЬ БРАТВУ!",
      color: "#e9d5ff",
      age: 0,
      maxAge: 1.5,
    });
    syncBratvaHUD();
    closeWizardDialog();
  }

  function summonBratva() {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.transition.active) return;
    if (!state.bratvaOwned || state.bratvaCooldown > 0) return;
    const p = state.player;
    const zone = ZONES[state.zoneId];
    state.bratvaCooldown = 20.0;
    state.bratvaSummons = [];
    const offsets = [
      { dx: -68, dy: 16 },
      { dx: 68, dy: 16 },
      { dx: 0, dy: 52 },
    ];
    for (let i = 0; i < 3; i++) {
      const bx = Math.max(40, Math.min(zone.width - 40, p.x + offsets[i].dx));
      const by = Math.max(380, Math.min(675, p.y + offsets[i].dy));
      state.bratvaSummons.push({
        idx: i,
        x: bx,
        y: by,
        facingX: p.facingX || 1,
        life: 25.0,
        maxLife: 25.0,
        hitCooldown: 0, // 2.0s cooldown per hit!
        jumpPhase: i * 1.9,
        attackFlash: 0,
      });
      state.punchRings.push({ x: bx, y: by - 36, age: 0, maxAge: 0.35 });
      if (window.MurinoEffects) {
        window.MurinoEffects.spawnHitSparks(bx, by - 36, "#c084fc", 10);
      }
    }
    if (window.MurinoAudio) {
      window.MurinoAudio.playBratvaShout(audioCtx, settings.voiceVol, "summon");
    } else {
      playTone(330, 0.12, "sawtooth", 0.07, 660);
      playTone(495, 0.16, "triangle", 0.08, 880, 0.06);
    }
    coopSend({ type: "summon_bratva", x: p.x, y: p.y });
    state.popups.push({
      x: p.x,
      y: p.y - 135,
      text: "БРАТВА В ДЕЛЕ!",
      color: "#c084fc",
      age: 0,
      maxAge: 1.1,
    });
    syncBratvaHUD();
  }

  function saveInv() {
    try { localStorage.setItem(INV_KEY, JSON.stringify(state.inv)); } catch (_) {}
  }

  function addInvItem(item) {
    if (item.stackable) {
      const existing = state.inv.items.find((it) => it.id === item.id);
      if (existing) {
        existing.qty += item.qty || 1;
        saveInv();
        return true;
      }
    }
    if (state.inv.items.length >= 36) return false;
    state.inv.items.push({ ...item, qty: item.qty || 1 });
    saveInv();
    return true;
  }

  function renderInvPreview() {
    if (!invPreviewCanvas) return;
    const pctx = invPreviewCanvas.getContext("2d");
    const cw = invPreviewCanvas.width;
    const ch = invPreviewCanvas.height;
    pctx.clearRect(0, 0, cw, ch);
    pctx.fillStyle = "#000000";
    pctx.fillRect(0, 0, cw, ch);

    const img = sprites.mellIdle;
    const drawH = 128;
    const drawW = img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 54;
    const cx = cw / 2;
    const baseY = ch - 12;
    if (img.complete && img.naturalWidth > 0) {
      pctx.drawImage(img, cx - drawW / 2, baseY - drawH, drawW, drawH);
    }
    if (state.inv.helmet === "bucket" && sprites.bucket.complete && sprites.bucket.naturalWidth > 0) {
      const bw = 46;
      const bh = 44;
      pctx.save();
      pctx.translate(cx, baseY - drawH + 22);
      pctx.rotate(Math.PI);
      pctx.drawImage(sprites.bucket, -bw / 2, -bh / 2, bw, bh);
      pctx.restore();
    } else if (state.inv.helmet === "helmet") {
      pctx.save();
      pctx.translate(cx, baseY - drawH + 14);
      pctx.fillStyle = "#3f6212";
      pctx.beginPath();
      pctx.arc(0, 4, 21, Math.PI, 0);
      pctx.lineTo(24, 9);
      pctx.lineTo(-24, 9);
      pctx.closePath();
      pctx.fill();
      pctx.strokeStyle = "#1a2e05";
      pctx.lineWidth = 2;
      pctx.stroke();
      pctx.restore();
    }
  }

  function renderInventory() {
    if (mcArmorStat) {
      mcArmorStat.textContent =
        state.inv.helmet === "helmet"
          ? "🪖 Броня: 35% (СШ-68)"
          : state.inv.helmet === "bucket"
          ? "🛡️ Броня: 20% (Ведро)"
          : "🛡️ Броня: 0%";
    }
    if (mcKeyStat) {
      mcKeyStat.textContent = state.inv.hasPrioraKey ? "🗝️ Ключ Приоры: ЕСТЬ" : "🗝️ Ключ Приоры: Нет";
    }
    if (invHelmetSlot) {
      if (state.inv.helmet === "bucket") {
        invHelmetSlot.innerHTML = `<img src="assets/bucket.png" class="flip-y" alt="Ведро" />`;
      } else if (state.inv.helmet === "helmet") {
        invHelmetSlot.innerHTML = `<span class="mc-slot-icon">🪖</span>`;
      } else {
        invHelmetSlot.innerHTML = `<span class="mc-placeholder">🪖</span>`;
      }
    }

    const fillGrid = (container, offset, count) => {
      if (!container) return;
      container.innerHTML = "";
      for (let i = 0; i < count; i++) {
        const idx = offset + i;
        const it = state.inv.items[idx];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mc-slot";
        if (it) {
          btn.title = it.name;
          if (it.id === "bucket") {
            btn.innerHTML = `<img src="assets/bucket.png" class="flip-y" alt="Ведро" />`;
          } else if (it.img) {
            btn.innerHTML = `<img src="${it.img}" alt="${it.name}" />${it.qty > 1 ? `<span class="mc-slot-qty">${it.qty}</span>` : ""}`;
          } else {
            btn.innerHTML = `<span class="mc-slot-icon">${it.emoji || "📦"}</span>${it.qty > 1 ? `<span class="mc-slot-qty">${it.qty}</span>` : ""}`;
          }
          btn.addEventListener("click", () => {
            if (it.id === "bucket" || it.id === "army_helmet") {
              const helmType = it.id === "army_helmet" ? "helmet" : "bucket";
              if (state.inv.helmet === helmType) {
                state.inv.helmet = null;
              } else {
                const prevHelm = state.inv.helmet;
                state.inv.helmet = helmType;
                state.inv.items.splice(idx, 1);
                if (prevHelm) {
                  addInvItem(
                    prevHelm === "helmet"
                      ? { id: "army_helmet", name: "Каска СШ-68", emoji: "🪖", stackable: false, qty: 1 }
                      : { id: "bucket", name: "Ведро на голову", stackable: false, qty: 1 }
                  );
                }
              }
              saveInv();
              renderInventory();
            } else if (it.heal) {
              const isDrink = it.kind === "drink";
              if (state.player.hp >= state.player.maxHp && !isDrink) return;
              const prevHp = state.player.hp;
              state.player.hp = Math.min(state.player.maxHp, state.player.hp + it.heal);
              updateHpHUD();
              if (isDrink) {
                if (window.MurinoAudio) window.MurinoAudio.playDrinkSoda(audioCtx, settings.sfxVol);
                if (it.speedBuff) {
                  state.drinkBuffTimer = Math.max(state.drinkBuffTimer, it.speedBuff);
                  state.popups.push({
                    x: state.player.x,
                    y: state.player.y - 122,
                    text: `⚡ БОДРЯК! +28% СКОРОСТЬ (${it.speedBuff}с)`,
                    color: "#6ee7b7",
                    age: 0,
                    maxAge: 1.4,
                  });
                }
              } else if (window.MurinoAudio) {
                window.MurinoAudio.playEatCrunch(audioCtx, settings.sfxVol);
              }
              checkFullHpChime(prevHp);
              it.qty -= 1;
              if (it.qty <= 0) state.inv.items.splice(idx, 1);
              saveInv();
              renderInventory();
            }
          });
        }
        container.appendChild(btn);
      }
    };
    fillGrid(mcInvGrid, 0, 27);
    fillGrid(mcHotbarGrid, 27, 9);
    renderInvPreview();
  }

  function openInventory() {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen) return;
    state.invOpen = true;
    renderInventory();
    if (inventoryOverlay) inventoryOverlay.classList.remove("hidden");
  }

  function closeInventory() {
    state.invOpen = false;
    if (inventoryOverlay) inventoryOverlay.classList.add("hidden");
  }

  function renderTajikShop() {
    const mId = state.activeMerchant || "rustam";
    const catalog = mId === "dorm" ? DORM_CATALOG : mId === "prapor" ? ARMY_CATALOG : VEGGIE_CATALOG;
    if (tajikShopGrid) {
      tajikShopGrid.innerHTML = "";
      for (const v of catalog) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tajik-item";
        const alreadyHelmet =
          v.kind === "helmet" &&
          (state.inv.helmet === "helmet" || state.inv.items.some((it) => it.id === "army_helmet"));
        btn.disabled = alreadyHelmet;
        btn.innerHTML = `
          ${v.img ? `<img src="${v.img}" class="shop-item-img" alt="${v.name}" />` : `<span class="item-emoji">${v.emoji}</span>`}
          <div>
            <div class="item-title">${v.name}</div>
            <div class="item-desc">${v.desc ? v.desc : `+${v.heal} HP${v.speedBuff ? " • ⚡ скорость" : ""}`}</div>
          </div>
          <span class="item-price">${alreadyHelmet ? "КУПЛЕНО ✓" : `${v.price} $F`}</span>
        `;
        btn.addEventListener("click", () => {
          if (state.follars < v.price) {
            if (tajikSpeechEl) {
              tajikSpeechEl.textContent =
                mId === "prapor"
                  ? "«Боец, денег маловато! Набери Фолларов на плацу и возвращайся!»"
                  : mId === "dorm"
                  ? "«Студент, без Фолларов в кредит не даю! Иди заработай!»"
                  : "«Э, денег нету, брат! Иди фоллары собери, потом приходи, брат!»";
            }
            return;
          }
          if (v.kind === "weapon_ak") {
            state.follars -= v.price;
            try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
            updateFollarsHUD(false);
            state.player.weapon = "ak";
            state.player.ammo = 25;
            updateWeaponHUD();
            if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
            if (tajikSpeechEl) tajikSpeechEl.textContent = "«Держи свежий АК-47 с полным рожком, боец! Только не спались комбату!»";
            return;
          }
          if (v.kind === "helmet") {
            if (alreadyHelmet) return;
            state.follars -= v.price;
            const prevHelm = state.inv.helmet;
            state.inv.helmet = "helmet";
            if (prevHelm === "bucket") {
              addInvItem({ id: "bucket", name: "Ведро на голову", stackable: false, qty: 1 });
            }
            saveInv();
            try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
            updateFollarsHUD(false);
            if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
            if (tajikSpeechEl) tajikSpeechEl.textContent = "«Настоящая стальная каска СШ-68! Минус 35% урона, держи марку!»";
            renderTajikShop();
            return;
          }
          if (!addInvItem({ id: v.id, name: v.name, emoji: v.emoji, img: v.img || null, heal: v.heal, speedBuff: v.speedBuff || 0, kind: v.kind || "food", stackable: true, qty: 1 })) {
            if (tajikSpeechEl) tajikSpeechEl.textContent = `«Рюкзак полный! Освободи место в инвентаре!»`;
            return;
          }
          state.follars -= v.price;
          try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
          updateFollarsHUD(false);
          if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
          else sfxMenuPickup();
          if (tajikSpeechEl) {
            tajikSpeechEl.textContent =
              mId === "prapor"
                ? `«Выдано со склада: ${v.name}. Приятного аппетита, боец!»`
                : mId === "dorm"
                ? `«Держи ${v.name}, только в коридоре не мусорь!»`
                : `«Держи свежий ${v.name}, брат! Кушай на здоровье, брат!»`;
          }
        });
        tajikShopGrid.appendChild(btn);
      }
    }
    if (tajikSecretShop) {
      tajikSecretShop.classList.toggle("hidden", mId !== "rustam" || !state.tajikSecretUnlocked);
    }
    if (buyBucketBtn) {
      const ownedBucket = state.inv.helmet === "bucket" || state.inv.items.some((it) => it.id === "bucket");
      buyBucketBtn.disabled = ownedBucket;
      buyBucketBtn.querySelector(".item-price").textContent = ownedBucket ? "КУПЛЕНО ✓" : "2 000 $F";
    }
    if (buyKeyBtn) {
      buyKeyBtn.disabled = state.inv.hasPrioraKey;
      buyKeyBtn.querySelector(".item-price").textContent = state.inv.hasPrioraKey ? "КУПЛЕНО ✓" : "40 000 $F";
    }
  }

  function openTajikDialog(merchantId = "rustam") {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.invOpen) return;
    state.tajikOpen = true;
    state.activeMerchant = merchantId;
    state.tajikSecretUnlocked = false;
    if (merchantId === "dorm") {
      if (tajikTagEl) tajikTagEl.textContent = "ОБЩЕЖИТИЕ №3 • БУФЕТ НА ВАХТЕ";
      if (tajikTitleEl) tajikTitleEl.textContent = "ТЁТЯ ЗИНА • «СТУДЕНТАМ СКИДКА»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/babka_1.png";
      if (tajikSpeechEl) {
        tajikSpeechEl.textContent =
          "«Пропуск покажи! Ладно, проходи... Горячий Доширак, сосиски в тесте и энергетики на выбор. И на кухне справа можно бесплатно отдохнуть!»";
      }
    } else if (merchantId === "prapor") {
      if (tajikTagEl) tajikTagEl.textContent = "ВОИНСКАЯ ЧАСТЬ • ВЕЩЕВОЙ И ОРУЖЕЙНЫЙ СКЛАД";
      if (tajikTitleEl) tajikTitleEl.textContent = "ПРАПОР ШМАТКО • «Ё-МОЁ!»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/guy_2.png";
      if (tajikSpeechEl) {
        tajikSpeechEl.textContent =
          "«Здравия желаю! На складе есть всё по бартеру за Фоллары: тушёнка ГОСТ, ИРП, стальная каска СШ-68 (-35% урона) и боезапас на АК-47!»";
      }
    } else {
      if (tajikTagEl) tajikTagEl.textContent = "ЛАВКА В EBLANSHOP • ОВОЩИ И ФРУКТЫ";
      if (tajikTitleEl) tajikTitleEl.textContent = "РУСТАМ • «ВСЁ СВЕЖЕЕ, БРАТ»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/tajik_idle.png";
      if (tajikSpeechEl) {
        tajikSpeechEl.textContent =
          "«Салам алейкум, брат! Захади, сматри, у меня всё самый свежий с грядки, брат! Дыня, агурцы, памидор, кофе и Lit Energy — бери любой, брат!»";
      }
    }
    if (tajikHandHotspot) {
      tajikHandHotspot.style.display = merchantId === "rustam" ? "" : "none";
    }
    renderTajikShop();
    if (tajikOverlay) tajikOverlay.classList.remove("hidden");
  }

  function closeTajikDialog() {
    state.tajikOpen = false;
    if (tajikOverlay) tajikOverlay.classList.add("hidden");
  }

  function triggerDoorInteract() {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.invOpen || state.transition.active || !state.nearDoor) return;
    const d = state.nearDoor;
    if (d.action === "talk_wizard") {
      openWizardDialog();
    } else if (d.action === "talk_tajik") {
      openTajikDialog("rustam");
    } else if (d.action === "talk_merchant") {
      openTajikDialog(d.merchantId || "rustam");
    } else if (d.action === "toggle_priora") {
      if (!state.inv.hasPrioraKey) {
        state.popups.push({ x: state.player.x, y: state.player.y - 125, text: "🔒 НУЖЕН КЛЮЧ ОТ ПРИОРЫ!", color: "#f87171", age: 0, maxAge: 1.2 });
        return;
      }
      if (!state.drivingPriora) {
        state.drivingPriora = true;
        state.player.x = state.parkedPriora.x;
        state.player.y = state.parkedPriora.y;
        state.player.facingX = state.parkedPriora.facingX || 1;
        sfxCarHorn();
        if (window.MurinoAudio) window.MurinoAudio.playPrioraStart(audioCtx, settings.sfxVol);
      } else {
        state.drivingPriora = false;
        if (window.MurinoAudio) window.MurinoAudio.stopPrioraEngine();
        state.parkedPriora = {
          zoneId: state.zoneId,
          x: state.player.x,
          y: state.player.y,
          facingX: state.player.facingX >= 0 ? 1 : -1,
        };
        sfxMenuPickup();
      }
      state.popups.push({
        x: state.player.x, y: state.player.y - 135,
        text: state.drivingPriora ? "🚗 ПОГНАЛИ НА ПРИОРЕ!" : "ВЫШЕЛ ИЗ ПРИОРЫ",
        color: "#bef264", age: 0, maxAge: 1.0,
      });
    } else if (d.action === "enter_entrance") {
      state.returnZone = state.zoneId;
      state.returnX = d.x;
      state.returnY = 415;
      startTransition({ targetZone: "entrance_hall", spawnX: 210, spawnY: 500, doorSound: "metal" });
    } else if (d.action === "exit_street") {
      startTransition({
        targetZone: state.returnZone || "yard1",
        spawnX: state.returnX || 380,
        spawnY: state.returnY || 415,
        doorSound: "metal",
      });
    } else if (d.targetZone) {
      const ds =
        d.doorSound ||
        (d.targetZone === "eblan_shop" || state.zoneId === "eblan_shop"
          ? "shop"
          : d.targetZone === "lit_arena" || state.zoneId === "lit_arena" || d.targetZone === "army_barracks" || state.zoneId === "army_barracks"
          ? "heavy"
          : d.targetZone === "apartment" || state.zoneId === "apartment" || d.targetZone === "dorm_interior" || state.zoneId === "dorm_interior"
          ? "wood"
          : null);
      startTransition({ targetZone: d.targetZone, spawnX: d.spawnX, spawnY: d.spawnY, doorSound: ds });
    }
  }

  playBtn.addEventListener("click", startGame);
  retryBtn.addEventListener("click", retryGame);
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      unlockAudio();
      if (state.started && !state.dead) setPaused(!state.paused);
    });
  }
  if (resumeBtn) {
    resumeBtn.addEventListener("click", () => {
      unlockAudio();
      setPaused(false);
    });
  }
  if (homeBtn) {
    homeBtn.addEventListener("click", () => {
      setPaused(false);
      stopDogBarkLoop();
      stopPrioraMusic();
      stopLitvinAudio();
      if (window.MurinoAudio) {
        window.MurinoAudio.stopPrioraEngine();
        window.MurinoAudio.stopFactoryAmbience();
        window.MurinoAudio.stopStreetAmbience();
        window.MurinoAudio.stopShopAmbience();
      }
      if (window.MurinoEffects) window.MurinoEffects.clearAll();
      state.started = false;
      state.zoneId = "yard1";
      state.litBoss = null;
      state.player.x = 200;
      state.player.y = 520;
      state.player.hp = state.player.maxHp;
      updateHpHUD();
      updateBossHUD();
      startOverlay.classList.remove("hidden");
    });
  }
  if (bossDialogNext) bossDialogNext.addEventListener("click", advanceBossDialog);
  if (interactBtn) {
    interactBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      unlockAudio();
      triggerDoorInteract();
    });
  }

  if (volMusicEl) {
    volMusicEl.addEventListener("input", () => {
      settings.musicVol = Number(volMusicEl.value) / 100;
      saveSettings();
      syncSettingsUI();
      if (state.zoneId === "shops_plaza" && ZONES.shops_plaza.priora) {
        updatePrioraMusicVolume(Math.abs(state.player.x - ZONES.shops_plaza.priora.x));
      }
      syncLitvinAudioVolume();
    });
  }
  if (volSfxEl) {
    volSfxEl.addEventListener("input", () => {
      settings.sfxVol = Number(volSfxEl.value) / 100;
      saveSettings();
      syncSettingsUI();
    });
  }
  if (volVoiceEl) {
    volVoiceEl.addEventListener("input", () => {
      settings.voiceVol = Number(volVoiceEl.value) / 100;
      saveSettings();
      syncSettingsUI();
      syncLitvinAudioVolume();
    });
  }
  if (autoAimChk) {
    autoAimChk.addEventListener("change", () => {
      settings.autoAim = Boolean(autoAimChk.checked);
      saveSettings();
      syncSettingsUI();
    });
  }

  if (skillBratvaBtn) {
    skillBratvaBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      unlockAudio();
      summonBratva();
    });
  }
  if (buyBratvaBtn) buyBratvaBtn.addEventListener("click", buyBratvaSkill);
  if (closeWizardBtn) closeWizardBtn.addEventListener("click", closeWizardDialog);
  if (closeTajikBtn) closeTajikBtn.addEventListener("click", closeTajikDialog);
  if (closeInvBtn) closeInvBtn.addEventListener("click", closeInventory);
  if (invBtn) {
    invBtn.addEventListener("click", () => {
      if (state.invOpen) closeInventory();
      else openInventory();
    });
  }
  if (invHelmetSlot) {
    invHelmetSlot.addEventListener("click", () => {
      if (state.inv.helmet === "bucket") {
        if (addInvItem({ id: "bucket", name: "Ведро на голову", stackable: false, qty: 1 })) {
          state.inv.helmet = null;
          saveInv();
          renderInventory();
        }
      } else if (state.inv.helmet === "helmet") {
        if (addInvItem({ id: "army_helmet", name: "Каска СШ-68", emoji: "🪖", stackable: false, qty: 1 })) {
          state.inv.helmet = null;
          saveInv();
          renderInventory();
        }
      }
    });
  }
  if (tajikHandHotspot) {
    tajikHandHotspot.addEventListener("click", () => {
      if (state.activeMerchant !== "rustam" || state.tajikSecretUnlocked) return;
      state.tajikSecretUnlocked = true;
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/tajik_thumb.png";
      if (tajikSpeechEl) {
        tajikSpeechEl.textContent =
          "«Ты что, понял шифр, брат?! Красавчик, брат! Раз так — магу продать тебе секретный товар, брат!»";
      }
      renderTajikShop();
    });
  }
  if (buyBucketBtn) {
    buyBucketBtn.addEventListener("click", () => {
      if (state.inv.helmet === "bucket" || state.inv.items.some((it) => it.id === "bucket")) return;
      if (state.follars < 2000) {
        if (tajikSpeechEl) tajikSpeechEl.textContent = "«2 000 фолларов надо на ведро, брат! Не хватает, брат!»";
        return;
      }
      state.follars -= 2000;
      state.inv.helmet = "bucket";
      saveInv();
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(false);
      if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
      else sfxMenuPickup();
      if (tajikSpeechEl) tajikSpeechEl.textContent = "«Держи крепкое ведро, брат! Надевай на голову — минус 20% урона даёт, брат!»";
      renderTajikShop();
    });
  }
  if (buyKeyBtn) {
    buyKeyBtn.addEventListener("click", () => {
      if (state.inv.hasPrioraKey) return;
      if (state.follars < 40000) {
        if (tajikSpeechEl) tajikSpeechEl.textContent = "«Ключ от чёткой Приоры стоит 40 000 фолларов, брат! Копи, брат!»";
        return;
      }
      state.follars -= 40000;
      state.inv.hasPrioraKey = true;
      addInvItem({ id: "priora_key", name: "Ключ от Приоры", emoji: "🗝️", stackable: false, qty: 1 });
      saveInv();
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(false);
      if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
      else sfxMenuPickup();
      if (tajikSpeechEl) tajikSpeechEl.textContent = "«Ключ твой, брат! Иди в тупик к подъезду 555 — там посередине арка во двор, за ней Приора, брат!»";
      renderTajikShop();
    });
  }

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") {
      if (e.code === "Escape" && chatForm) {
        chatForm.classList.add("hidden");
        if (chatInput) chatInput.blur();
      }
      return;
    }
    if (e.code === "Escape" || e.code === "KeyP") {
      if (state.tajikOpen) closeTajikDialog();
      else if (state.invOpen) closeInventory();
      else if (state.wizardOpen) closeWizardDialog();
      else if (state.started && !state.dead) setPaused(!state.paused);
    } else if (e.code === "KeyI" || e.code === "Tab") {
      e.preventDefault();
      if (state.invOpen) closeInventory();
      else openInventory();
    } else if (e.code === "KeyE") {
      triggerDoorInteract();
    } else if (e.code === "KeyQ" && !e.repeat) {
      unlockAudio();
      summonBratva();
    } else if (e.code === "KeyT" && state.started && !state.dead) {
      e.preventDefault();
      toggleChatInput(true);
    }
  });

  // ===== CO-OP MULTIPLAYER CLIENT =====
  const coop = {
    ws: null,
    id: null,
    connected: false,
    remotes: new Map(), // id -> player object
    sendAcc: 0,
  };

  try {
    if (playerNameInput) playerNameInput.value = localStorage.getItem(NICK_KEY) || "МЕЛЛСТРОЙ";
    if (serverUrlInput) serverUrlInput.value = localStorage.getItem(SERVER_KEY) || "";
  } catch (_) {}

  function updateCoopHUD() {
    if (!coopPillEl) return;
    if (coop.connected) {
      coopPillEl.classList.add("online");
      coopPillEl.textContent = `🟢 ОНЛАЙН: ${1 + coop.remotes.size}`;
      if (chatBtn) chatBtn.classList.remove("hidden");
      if (chatBox) chatBox.classList.remove("hidden");
    } else {
      coopPillEl.classList.remove("online");
      coopPillEl.textContent = "⚪ СОЛО";
    }
  }

  function appendChatLine(name, color, text) {
    if (!chatMessagesEl) return;
    const row = document.createElement("div");
    row.className = "chat-msg";
    row.style.borderLeftColor = color || "#38bdf8";
    const strong = document.createElement("strong");
    strong.style.color = color || "#38bdf8";
    strong.textContent = `${name}: `;
    row.appendChild(strong);
    row.appendChild(document.createTextNode(text));
    chatMessagesEl.appendChild(row);
    while (chatMessagesEl.children.length > 5) {
      chatMessagesEl.removeChild(chatMessagesEl.firstChild);
    }
  }

  function toggleChatInput(forceOpen) {
    if (!chatForm || !chatInput || !coop.connected) return;
    const open = forceOpen !== undefined ? forceOpen : chatForm.classList.contains("hidden");
    chatForm.classList.toggle("hidden", !open);
    if (open) {
      chatInput.focus();
    } else {
      chatInput.blur();
    }
  }

  if (chatBtn) {
    chatBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleChatInput();
    });
  }
  if (chatForm) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const txt = chatInput ? chatInput.value.trim() : "";
      if (txt) {
        coopSend({ type: "chat", text: txt });
        chatInput.value = "";
      }
      toggleChatInput(false);
    });
  }

  function coopSend(obj) {
    if (coop.ws && coop.ws.readyState === WebSocket.OPEN) {
      try { coop.ws.send(JSON.stringify(obj)); } catch (_) {}
    }
  }

  function resolveWsUrl() {
    const manual = serverUrlInput ? serverUrlInput.value.trim() : "";
    if (manual) {
      if (manual.startsWith("ws://") || manual.startsWith("wss://")) return manual;
      if (manual.startsWith("https://")) return "wss://" + manual.slice(8).replace(/\/+$/, "");
      if (manual.startsWith("http://")) return "ws://" + manual.slice(7).replace(/\/+$/, "");
      const proto = manual.startsWith("127.") || manual.startsWith("192.168.") || manual.startsWith("localhost") ? "ws://" : "wss://";
      return proto + manual.replace(/\/+$/, "");
    }
    if (location.protocol === "https:") return `wss://${location.host}`;
    if (location.protocol === "http:") return `ws://${location.host}`;
    return null;
  }

  function applyRemoteEnemyHit(msg) {
    if (msg.zoneId !== state.zoneId) return;
    const zone = ZONES[state.zoneId];
    if (msg.targetType === "guy") {
      const g = zone.guys[msg.targetId];
      if (g && g.hp > 0) damageGuy(g, msg.dmg, msg.knockX, true);
    } else if (msg.targetType === "dog") {
      if (state.dog && state.dog.hp > 0) damageDog(state.dog, msg.dmg, msg.knockX, msg.knockY, true);
    } else if (msg.targetType === "babka") {
      const bench = zone.benches.find((b) => b.id === msg.benchId);
      const bk = bench && bench.occupants[msg.occIdx];
      if (bk && bk.hp > 0) damageBabka(bk, bench, msg.dmg, msg.knockX, true);
    }
  }

  function connectCoop() {
    const nick = (playerNameInput ? playerNameInput.value.trim() : "") || "МЕЛЛСТРОЙ";
    try {
      localStorage.setItem(NICK_KEY, nick);
      if (serverUrlInput) localStorage.setItem(SERVER_KEY, serverUrlInput.value.trim());
    } catch (_) {}

    const url = resolveWsUrl();
    if (!url) {
      updateCoopHUD();
      return;
    }
    if (coop.ws && (coop.ws.readyState === WebSocket.OPEN || coop.ws.readyState === WebSocket.CONNECTING)) {
      coopSend({ type: "hello", name: nick });
      return;
    }

    try {
      const ws = new WebSocket(url);
      coop.ws = ws;
      ws.onopen = () => {
        coop.connected = true;
        coopSend({ type: "hello", name: nick });
        updateCoopHUD();
      };
      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (_) { return; }
        if (msg.type === "welcome") {
          coop.id = msg.id;
          coop.remotes.clear();
          for (const rp of msg.players || []) {
            if (rp.id !== coop.id) coop.remotes.set(rp.id, rp);
          }
          updateCoopHUD();
        } else if (msg.type === "player_join" && msg.player && msg.player.id !== coop.id) {
          coop.remotes.set(msg.player.id, msg.player);
          updateCoopHUD();
          appendChatLine("СИСТЕМА", "#a3e635", `${msg.player.name} зашёл в Мурино`);
        } else if (msg.type === "player_leave") {
          const left = coop.remotes.get(msg.id);
          coop.remotes.delete(msg.id);
          updateCoopHUD();
          if (left) appendChatLine("СИСТЕМА", "#f87171", `${left.name} вышел`);
        } else if (msg.type === "player_meta") {
          const rp = coop.remotes.get(msg.id);
          if (rp) rp.name = msg.name;
        } else if (msg.type === "world") {
          for (const rp of msg.players || []) {
            if (rp.id === coop.id) continue;
            const prev = coop.remotes.get(rp.id);
            if (!prev) coop.remotes.set(rp.id, rp);
            else Object.assign(prev, rp);
          }
        } else if (msg.type === "enemy_hit") {
          applyRemoteEnemyHit(msg);
        } else if (msg.type === "bullet") {
          state.bullets.push({
            fromPlayer: false,
            remoteFriendly: true,
            x: msg.x,
            y: msg.y,
            vx: msg.vx,
            vy: msg.vy,
            dmg: 0,
            color: msg.color || "#38bdf8",
            age: 0,
          });
        } else if (msg.type === "summon_bratva") {
          state.punchRings.push({ x: msg.x, y: msg.y - 36, age: 0, maxAge: 0.45 });
          state.popups.push({
            x: msg.x,
            y: msg.y - 135,
            text: `${msg.name}: БРАТВА!`,
            color: "#c084fc",
            age: 0,
            maxAge: 1.0,
          });
        } else if (msg.type === "chat") {
          appendChatLine(msg.name, msg.color, msg.text);
        }
      };
      ws.onclose = () => {
        coop.connected = false;
        coop.remotes.clear();
        updateCoopHUD();
      };
      ws.onerror = () => {
        coop.connected = false;
        updateCoopHUD();
      };
    } catch (_) {
      coop.connected = false;
      updateCoopHUD();
    }
  }

  function startGame() {
    unlockAudio();
    state.started = true;
    state.dead = false;
    startOverlay.classList.add("hidden");
    gameoverOverlay.classList.add("hidden");
    syncBratvaHUD();
    connectCoop();
    spawnZoneDog(state.zoneId);
    showZoneBanner(ZONES[state.zoneId].name);
  }

  function retryGame() {
    unlockAudio();
    state.dead = false;
    state.player.hp = state.player.maxHp;
    state.player.x = 200;
    state.player.y = 520;
    state.player.regenDelay = 0;
    state.damageFlash = 0;
    state.bills = [];
    state.bullets = [];
    state.popups = [];
    state.mangoPuddles = [];
    state.bossGrenades = [];
    state.bossLaser = null;
    gameoverOverlay.classList.add("hidden");
    updateHpHUD();
    spawnZoneDog(state.zoneId);
    if (state.zoneId === "shops_plaza") startPrioraMusicRandom();
  }

  function findAutoAimTarget() {
    if (!settings.autoAim) return null;
    const p = state.player;
    const zone = ZONES[state.zoneId];
    let best = null;
    let bestDist = 660;

    for (const g of zone.guys) {
      if (g.hp > 0 && g.koTimer <= 0) {
        const d = Math.hypot(g.x - p.x, g.y - 46 - (p.y - 68));
        if (d < bestDist) {
          bestDist = d;
          best = { x: g.x, y: g.y - 46, kind: "guy" };
        }
      }
    }
    if (state.litBoss && state.litBoss.hp > 0 && state.litBoss.koTimer <= 0) {
      const d = Math.hypot(state.litBoss.x - p.x, state.litBoss.y - 68 - (p.y - 68));
      if (d < bestDist) {
        bestDist = d;
        best = { x: state.litBoss.x, y: state.litBoss.y - 68, kind: "boss" };
      }
    }
    if (state.dog && state.dog.hp > 0 && state.dog.koTimer <= 0) {
      const d = Math.hypot(state.dog.x - p.x, state.dog.y - 26 - (p.y - 68));
      if (d < bestDist) {
        bestDist = d;
        best = { x: state.dog.x, y: state.dog.y - 26, kind: "dog" };
      }
    }
    for (const bench of zone.benches) {
      for (const b of bench.occupants) {
        if (b.hp > 0 && b.koTimer <= 0) {
          const bPos = getBabkaPos(b, bench);
          const d = Math.hypot(bPos.x - p.x, bPos.y - 39 - (p.y - 68));
          if (d < bestDist) {
            bestDist = d;
            best = { x: bPos.x, y: bPos.y - 39, kind: "babka" };
          }
        }
      }
    }
    return best;
  }

  function triggerAttack() {
    const p = state.player;
    if (state.transition.active || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.invOpen || isBossCutsceneLocked() || p.attackCooldown > 0) return;

    if (state.drivingPriora) {
      p.attackCooldown = 0.45;
      sfxCarHorn();
      state.popups.push({ x: p.x, y: p.y - 120, text: "БИ-БИП!", color: "#fef08a", age: 0, maxAge: 0.55 });
      return;
    }

    // If holding PM or AK with ammo > 0: shoot with strict 0.5s cooldown from exact muzzle tip!
    if ((p.weapon === "pm" || p.weapon === "ak") && p.ammo > 0) {
      p.attackCooldown = 0.5; // strictly 1 shot per 0.5s, cannot spam!
      p.ammo -= 1;
      const isAk = p.weapon === "ak";
      sfxGunshot(isAk);

      const target = findAutoAimTarget();
      let aimAngle = Math.atan2(p.facingY, p.facingX);
      if (target) {
        const pivotX = p.x + (target.x >= p.x ? 16 : -16);
        const pivotY = p.y - 68;
        aimAngle = Math.atan2(target.y - pivotY, target.x - pivotX);
        p.facingX = Math.cos(aimAngle);
        p.facingY = Math.sin(aimAngle);
      }
      p.aimAngle = aimAngle;

      const nx = Math.cos(aimAngle);
      const ny = Math.sin(aimAngle);
      const pivotX = p.x + (nx >= 0 ? 16 : -16);
      const pivotY = p.y - 68;
      const barrelLen = isAk ? 40 : 25;
      const muzzleX = pivotX + nx * barrelLen;
      const muzzleY = pivotY + ny * barrelLen;

      state.bullets.push({
        fromPlayer: true,
        x: muzzleX,
        y: muzzleY,
        vx: nx * 820,
        vy: ny * 820,
        dmg: isAk ? 3 : 2,
        color: isAk ? "#fde047" : "#fb923c",
        age: 0,
      });
      if (window.MurinoEffects) {
        window.MurinoEffects.spawnMuzzleFlash(muzzleX, muzzleY, aimAngle, isAk ? "#fde047" : "#fb923c");
        window.MurinoEffects.spawnShellCasing(pivotX, p.y, nx >= 0 ? 1 : -1);
      }
      coopSend({
        type: "bullet",
        x: muzzleX,
        y: muzzleY,
        vx: nx * 820,
        vy: ny * 820,
        color: isAk ? "#fde047" : "#fb923c",
      });
      state.punchRings.push({ x: muzzleX, y: muzzleY, age: 0, maxAge: 0.14 });

      if (p.ammo <= 0) {
        p.weapon = null;
        state.popups.push({ x: p.x, y: p.y - 120, text: "ПАТРОНЫ ВСЁ!", color: "#f87171", age: 0, maxAge: 0.9 });
      }
      updateWeaponHUD();
      return;
    }

    // Melee "НА!" punch (or hammer swing!)
    p.attackTimer = p.attackDuration;
    p.attackCooldown = 0.48;
    p.hitApplied = false;
    playPunchNaSound();
    if (window.MurinoEffects) {
      const isHammer = p.weapon === "hammer" && p.ammo > 0;
      const dirAng = Math.atan2(p.facingY, p.facingX);
      window.MurinoEffects.spawnSlash(
        p.x + Math.cos(dirAng) * 22,
        p.y - 62 + Math.sin(dirAng) * 16,
        dirAng,
        isHammer ? "#fb923c" : "#fef08a",
        isHammer ? 64 : 52,
        isHammer ? 14 : 10
      );
    }
  }

  function spawnFollarBills(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 0.15 + Math.random() * Math.PI * 0.7;
      const spd = 75 + Math.random() * 105;
      state.bills.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y + 12,
        z: 36 + Math.random() * 20,
        vx: Math.cos(angle) * spd * (Math.random() < 0.5 ? -1 : 1),
        vy: Math.sin(angle) * spd * 0.55,
        vz: 130 + Math.random() * 65,
        age: 0,
        rot: (Math.random() - 0.5) * 0.6,
        rotSpeed: (Math.random() - 0.5) * 7,
      });
    }
  }

  function damageBabka(babka, bench, dmg, knockDirX, fromRemote = false, fromBullet = false) {
    if (!fromRemote && coop.connected) {
      const occIdx = bench.occupants.indexOf(babka);
      coopSend({ type: "enemy_hit", targetType: "babka", benchId: bench.id, occIdx, dmg, knockX: knockDirX, knockY: 0 });
    }
    const bPos = getBabkaPos(babka, bench);
    const bx = bPos.x;
    const by = bPos.y - 33;
    babka.hp = Math.max(0, babka.hp - dmg);
    babka.hitFlash = 0.18;
    babka.shakeTimer = 0.26;
    babka.bubbleText = BABKA_LINES[Math.floor(Math.random() * BABKA_LINES.length)];
    babka.bubbleTimer = 1.4;
    if (!fromRemote && window.MurinoAudio) {
      if (fromBullet) window.MurinoAudio.playBulletHit(audioCtx, settings.sfxVol);
      else if (dmg !== 3) window.MurinoAudio.playMeleeHit(audioCtx, settings.sfxVol, dmg === 2);
    }
    if (window.MurinoEffects) {
      window.MurinoEffects.spawnHitSparks(bx, by, "#fde047", 8);
    }
    state.punchRings.push({ x: bx, y: by, age: 0, maxAge: 0.25 });
    state.popups.push({
      x: bx + (Math.random() - 0.5) * 20,
      y: by - 64,
      text: HIT_WORDS[Math.floor(Math.random() * HIT_WORDS.length)],
      color: "#fde047",
      age: 0,
      maxAge: 0.55,
    });
    if (babka.hp <= 0) {
      babka.koTimer = 0.65;
      babka.koVx = (knockDirX >= 0 ? 1 : -1) * 195;
      babka.koVy = -145;
      babka.koOffsetX = 0;
      babka.koOffsetY = 0;
      babka.koAngle = 0;
      babka.respawnTimer = 16.0;
      babka.bubbleText = "ОЙ-ЁЙ-ЁЙ!";
      babka.bubbleTimer = 1.0;
      spawnFollarBills(bx, bench.y + 18, 2 + Math.floor(Math.random() * 3));
      state.shakeTimer = 0.18;
      state.shakePower = 7;
    } else {
      state.shakeTimer = 0.1;
      state.shakePower = 4;
    }
  }

  function damageDog(dog, dmg, knockDirX, knockDirY, fromRemote = false, fromBullet = false) {
    if (!fromRemote && coop.connected) {
      coopSend({ type: "enemy_hit", targetType: "dog", dmg, knockX: knockDirX, knockY: knockDirY });
    }
    const zone = ZONES[state.zoneId];
    dog.hp = Math.max(0, dog.hp - dmg);
    dog.hitFlash = 0.18;
    dog.shakeTimer = 0.22;
    dog.aggro = true;
    dog.x = Math.max(36, Math.min(zone.width - 36, dog.x + knockDirX * 36));
    dog.y = Math.max(360, Math.min(675, dog.y + knockDirY * 22));
    if (!fromRemote && window.MurinoAudio) {
      if (fromBullet) window.MurinoAudio.playBulletHit(audioCtx, settings.sfxVol);
      else if (dmg !== 3) window.MurinoAudio.playMeleeHit(audioCtx, settings.sfxVol, dmg === 2);
    }
    if (window.MurinoEffects) {
      window.MurinoEffects.spawnHitSparks(dog.x, dog.y - 26, "#f87171", 9);
    }
    state.punchRings.push({ x: dog.x, y: dog.y - 26, age: 0, maxAge: 0.25 });
    state.popups.push({
      x: dog.x, y: dog.y - 68,
      text: dog.hp <= 0 ? "СКУЛЁЖ!" : "НА!",
      color: "#f87171", age: 0, maxAge: 0.55,
    });
    if (dog.hp <= 0) {
      stopDogBarkLoop();
      dog.koTimer = 0.65;
      dog.koVx = (knockDirX >= 0 ? 1 : -1) * 210;
      dog.koVy = -155;
      dog.koAngle = 0;
      dog.respawnTimer = 24.0;
      spawnFollarBills(dog.x, dog.y + 8, 2);
      state.shakeTimer = 0.18;
      state.shakePower = 7;
    } else {
      startDogBarkLoop();
      state.shakeTimer = 0.1;
      state.shakePower = 4;
    }
  }

  function damageGuy(guy, dmg, knockDirX, fromRemote = false, fromBullet = false) {
    if (!fromRemote && coop.connected) {
      const zone = ZONES[state.zoneId];
      const targetId = zone.guys.indexOf(guy);
      coopSend({ type: "enemy_hit", targetType: "guy", targetId, dmg, knockX: knockDirX, knockY: 0 });
    }
    guy.hp = Math.max(0, guy.hp - dmg);
    guy.hitFlash = 0.18;
    guy.shakeTimer = 0.25;
    guy.aggro = true;
    if (guy.voiceCooldown <= 0) {
      playGuyVoice(guy.idx);
      guy.voiceCooldown = 4.5;
    }
    if (!fromRemote && window.MurinoAudio) {
      if (fromBullet) window.MurinoAudio.playBulletHit(audioCtx, settings.sfxVol);
      else if (dmg !== 3) window.MurinoAudio.playMeleeHit(audioCtx, settings.sfxVol, dmg === 2);
    }
    if (window.MurinoEffects) {
      window.MurinoEffects.spawnHitSparks(guy.x, guy.y - 52, "#fde047", 9);
    }
    state.punchRings.push({ x: guy.x, y: guy.y - 50, age: 0, maxAge: 0.25 });
    state.popups.push({
      x: guy.x + (Math.random() - 0.5) * 22,
      y: guy.y - 125,
      text: HIT_WORDS[Math.floor(Math.random() * HIT_WORDS.length)],
      color: "#fde047",
      age: 0,
      maxAge: 0.55,
    });

    if (guy.hp <= 0) {
      guy.koTimer = 0.65;
      guy.koVx = (knockDirX >= 0 ? 1 : -1) * 200;
      guy.koVy = -150;
      guy.koAngle = 0;
      guy.respawnTimer = 15.0; // Respawns 15s after kill!
      spawnFollarBills(guy.x, guy.y + 10, 2 + Math.floor(Math.random() * 2));

      // Chance to drop equipped PM, AK, or Hammer!
      if (guy.weapon && Math.random() < (guy.dropChance || 0.09)) {
        state.weaponDrops.push({
          type: guy.weapon,
          x: guy.x,
          y: guy.y + 14,
          age: 0,
        });
        const dropLabel =
          guy.weapon === "ak"
            ? "ВЫПАЛ КАЛАШ!"
            : guy.weapon === "pm"
            ? "ВЫПАЛ МАКАРОВ!"
            : "ВЫПАЛ МОЛОТОК!";
        state.popups.push({
          x: guy.x, y: guy.y - 145,
          text: dropLabel,
          color: "#f59e0b", age: 0, maxAge: 1.2,
        });
      }
      state.shakeTimer = 0.18;
      state.shakePower = 7;
    } else {
      state.shakeTimer = 0.1;
      state.shakePower = 4;
    }
  }

  function damagePlayer(amount, label, hurtKind = null) {
    const p = state.player;
    if (state.dead) return;
    const armorMul = state.inv.helmet === "helmet" ? 0.65 : state.inv.helmet === "bucket" ? 0.8 : 1.0;
    const dmgFinal = Math.max(1, Math.round(amount * armorMul));
    p.hp = Math.max(0, p.hp - dmgFinal);
    p.regenDelay = 2.6;
    state.damageFlash = 0.92;
    state.shakeTimer = 0.22;
    state.shakePower = 8;
    const resolvedKind =
      hurtKind ||
      (label.includes("КУСЬ")
        ? "bite"
        : label.includes("ПУЛЯ") || label.includes("БАНКА")
        ? "bullet"
        : label.includes("ЛУЧ") || label.includes("ЛУЖА") || label.includes("МАНГО") || label.includes("ГРАНАТ") || label.includes("ГАЗЯВА")
        ? "burn"
        : "hit");
    if (window.MurinoAudio) {
      window.MurinoAudio.playPlayerHurt(audioCtx, settings.sfxVol, resolvedKind);
    } else {
      sfxBite();
    }
    updateHpHUD();
    state.popups.push({
      x: p.x,
      y: p.y - 108,
      text: `${label} -${dmgFinal} HP`,
      color: "#ef4444",
      age: 0,
      maxAge: 0.75,
    });
    if (p.hp <= 0) {
      state.dead = true;
      stopDogBarkLoop();
      stopPrioraMusic();
      stopLitvinAudio();
      if (window.MurinoAudio) {
        window.MurinoAudio.stopPrioraEngine();
        window.MurinoAudio.stopFactoryAmbience();
        window.MurinoAudio.stopStreetAmbience();
        window.MurinoAudio.stopShopAmbience();
      }
      gameoverTitleEl.textContent = label.includes("КУСЬ")
        ? "ЗАГРЫЗЛА СОБАКА"
        : state.zoneId === "lit_arena"
        ? "ПОВЕРЖЕН КОРОЛЁМ LIT ENERGY"
        : "ПОДСТРЕЛИЛИ У ПРИОРЫ";
      gameoverStatsEl.textContent = `Собранные Фоллары: ${state.follars} F$`;
      gameoverOverlay.classList.remove("hidden");
    }
  }

  function checkPunchHits() {
    const p = state.player;
    const zone = ZONES[state.zoneId];

    const dirLen = Math.hypot(p.facingX, p.facingY) || 1;
    const nx = p.facingX / dirLen;
    const ny = p.facingY / dirLen;
    const hitX = p.x + nx * 62;
    const hitY = p.y - 26 + ny * 40;
    const hitRadius = 84;
    const meleeDmg = p.weapon === "hammer" && p.ammo > 0 ? 2 : 1;

    let hitSomething = false;
    for (const bench of zone.benches) {
      for (const babka of bench.occupants) {
        if (babka.koTimer > 0 || babka.respawnTimer > 0) continue;
        const bPos = getBabkaPos(babka, bench);
        const bx = bPos.x;
        const by = bPos.y - 33;
        if (Math.hypot(hitX - bx, hitY - by) <= hitRadius) {
          hitSomething = true;
          damageBabka(babka, bench, meleeDmg, nx);
        }
      }
    }

    for (const guy of zone.guys) {
      if (guy.hp <= 0 || guy.koTimer > 0) continue;
      if (Math.hypot(hitX - guy.x, hitY - (guy.y - 45)) <= hitRadius + 10) {
        hitSomething = true;
        damageGuy(guy, meleeDmg, nx);
      }
    }

    const dog = state.dog;
    if (dog && dog.hp > 0 && dog.koTimer <= 0) {
      if (Math.hypot(hitX - dog.x, hitY - (dog.y - 28)) <= hitRadius + 14) {
        hitSomething = true;
        damageDog(dog, meleeDmg, nx, ny);
      }
    }

    if (state.litBoss && state.litBoss.hp > 0 && state.litBoss.koTimer <= 0) {
      if (Math.hypot(hitX - state.litBoss.x, hitY - (state.litBoss.y - 60)) <= hitRadius + 28) {
        hitSomething = true;
        damageLitBoss(meleeDmg, nx);
      }
    }

    if (hitSomething) {
      p.hitApplied = true;
      if (p.weapon === "hammer" && p.ammo > 0) {
        p.ammo -= 1;
        if (p.ammo <= 0) p.weapon = null;
        updateWeaponHUD();
      }
    }
  }

  function startTransition(exitObj) {
    if (state.transition.active) return;
    stopDogBarkLoop();
    stopPrioraMusic();
    stopLitvinAudio();
    if (window.MurinoAudio) {
      window.MurinoAudio.stopPrioraEngine();
      window.MurinoAudio.stopFactoryAmbience();
      window.MurinoAudio.stopStreetAmbience();
      window.MurinoAudio.stopShopAmbience();
      if (exitObj.doorSound) {
        window.MurinoAudio.playDoorOpen(audioCtx, settings.sfxVol, exitObj.doorSound);
      }
    }
    if (window.MurinoEffects) window.MurinoEffects.clearAll();
    if (!exitObj.doorSound) sfxTransition();
    state.transition = {
      active: true,
      phase: "out",
      alpha: 0,
      targetZone: exitObj.targetZone,
      spawnX: exitObj.spawnX,
      spawnY: exitObj.spawnY,
    };
  }

  function resolveCollisions(px, py) {
    const zone = ZONES[state.zoneId];
    let x = Math.max(28, Math.min(zone.width - 28, px));
    const minY =
      zone.interior === "lit_arena"
        ? 452
        : zone.interior === "dorm_interior" || zone.interior === "army_barracks"
        ? 395
        : 365;
    let y = Math.max(minY, Math.min(682, py));

    for (const b of zone.benches) {
      const left = b.x - b.w * 0.48 - 16;
      const right = b.x + b.w * 0.48 + 16;
      const top = b.y - 24;
      const bottom = b.y + 18;
      if (x > left && x < right && y > top && y < bottom) {
        const dLeft = Math.abs(x - left);
        const dRight = Math.abs(right - x);
        const dTop = Math.abs(y - top);
        const dBot = Math.abs(bottom - y);
        const m = Math.min(dLeft, dRight, dTop, dBot);
        if (m === dBot) y = bottom;
        else if (m === dTop) y = top;
        else if (m === dLeft) x = left;
        else x = right;
      }
    }

    // Priora collider
    if (zone.priora) {
      const pr = zone.priora;
      const left = pr.x - 175, right = pr.x + 175;
      const top = pr.y - 42, bottom = pr.y + 18;
      if (x > left && x < right && y > top && y < bottom) {
        const dLeft = Math.abs(x - left);
        const dRight = Math.abs(right - x);
        const dTop = Math.abs(y - top);
        const dBot = Math.abs(bottom - y);
        const m = Math.min(dLeft, dRight, dTop, dBot);
        if (m === dBot) y = bottom;
        else if (m === dTop) y = top;
        else if (m === dLeft) x = left;
        else x = right;
      }
    }
    // EblanShop display fridge & stall colliders
    if (zone.interior === "eblan_shop") {
      const boxes = [
        { left: 195, right: 615, top: 455, bottom: 605 },
        { left: 775, right: 1185, top: 435, bottom: 510 },
      ];
      for (const box of boxes) {
        if (x > box.left && x < box.right && y > box.top && y < box.bottom) {
          const dLeft = Math.abs(x - box.left);
          const dRight = Math.abs(box.right - x);
          const dTop = Math.abs(y - box.top);
          const dBot = Math.abs(box.bottom - y);
          const m = Math.min(dLeft, dRight, dTop, dBot);
          if (m === dBot) y = box.bottom;
          else if (m === dTop) y = box.top;
          else if (m === dLeft) x = box.left;
          else x = box.right;
        }
      }
    }

    return { x, y };
  }

  function update(dt) {
    const zone = ZONES[state.zoneId];

    for (const w of fogWisps) {
      w.x -= w.speed * dt;
      if (w.x + w.r < -120) w.x = zone.width + 140;
    }
    for (const s of snowFlakes) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.y > CANVAS_H) { s.y = -4; s.x = Math.random() * CANVAS_W; }
      if (s.x < 0) s.x += CANVAS_W;
      if (s.x > CANVAS_W) s.x -= CANVAS_W;
    }

    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.invOpen) return;

    // Fade-to-black zone transition
    if (state.transition.active) {
      const tr = state.transition;
      if (tr.phase === "out") {
        tr.alpha = Math.min(1, tr.alpha + dt * 3.4);
        if (tr.alpha >= 1) {
          const prevZoneId = state.zoneId;
          const prevX = state.player.x;
          state.zoneId = tr.targetZone;
          state.player.x = tr.spawnX;
          state.player.y = tr.spawnY;
          state.bills = [];
          state.weaponDrops = [];
          state.bullets = [];
          state.popups = [];
          state.punchRings = [];
          const newZone = ZONES[state.zoneId];
          if (state.drivingPriora) {
            if (newZone.interior) {
              state.drivingPriora = false;
              state.parkedPriora = {
                zoneId: prevZoneId,
                x: prevX,
                y: 445,
                facingX: state.player.facingX >= 0 ? 1 : -1,
              };
            } else {
              state.parkedPriora.zoneId = state.zoneId;
              state.parkedPriora.x = state.player.x;
              state.parkedPriora.y = state.player.y;
            }
          }
          state.cameraX = Math.max(0, Math.min(newZone.width - CANVAS_W, state.player.x - CANVAS_W * 0.5));
          for (let bi = 0; bi < state.bratvaSummons.length; bi++) {
            state.bratvaSummons[bi].x = Math.max(40, Math.min(newZone.width - 40, state.player.x + (bi - 1) * 60));
            state.bratvaSummons[bi].y = Math.max(380, Math.min(675, state.player.y + 18));
          }
          spawnZoneDog(state.zoneId);
          if (state.zoneId === "shops_plaza") {
            startPrioraMusicRandom();
          }
          tr.phase = "in";
          showZoneBanner(newZone.name);
        }
      } else {
        tr.alpha = Math.max(0, tr.alpha - dt * 3.4);
        if (tr.alpha <= 0) tr.active = false;
      }
    }

    const p = state.player;
    // Respawn Litvin automatically when 60s cooldown finishes
    if (state.zoneId === "lit_arena" && !state.litBoss && !state.transition.active && Date.now() >= state.litBossRespawnAt) {
      spawnLitBoss("lit_arena");
    }
    if (state.litBoss && state.litBoss.stage === "pending_cam" && !state.transition.active) {
      state.litBoss.stage = "cam_player";
      state.litBoss.stageTimer = 0;
    }
    const bossLocked = isBossCutsceneLocked();

    let mx = joy.dx;
    let my = joy.dy;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) my -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) my += 1;
    if (bossLocked) {
      mx = 0;
      my = 0;
    }

    if (state.puddleSlowTimer > 0) state.puddleSlowTimer = Math.max(0, state.puddleSlowTimer - dt);
    if (state.puddleDamageCd > 0) state.puddleDamageCd = Math.max(0, state.puddleDamageCd - dt);
    if (state.drinkBuffTimer > 0) state.drinkBuffTimer = Math.max(0, state.drinkBuffTimer - dt);

    const mag = Math.hypot(mx, my);
    if (mag > 0.05 && !state.transition.active && !bossLocked) {
      const clampedMag = Math.min(1, mag);
      const nx = (mx / mag) * clampedMag;
      const ny = (my / mag) * clampedMag;
      const puddleMeta = state.puddleSlowTimer > 0 && window.MurinoEffects
        ? window.MurinoEffects.getFlavorMeta(state.puddleFlavor)
        : null;
      const slowMul = puddleMeta ? puddleMeta.slowMul : (state.puddleSlowTimer > 0 ? 0.6 : 1.0);
      const buffMul = state.drinkBuffTimer > 0 ? 1.28 : 1.0;
      const spd = (state.drivingPriora ? 510 : p.speed * buffMul) * slowMul;
      p.vx = nx * spd;
      p.vy = ny * spd;
      p.facingX = nx;
      p.facingY = ny;
      p.isMoving = true;
      p.walkTime += dt;
      if (!state.drivingPriora && window.MurinoAudio) {
        const surf =
          zone.interior === "lit_arena"
            ? "metal"
            : zone.interior === "eblan_shop" || zone.interior === "dorm_interior"
            ? "tile"
            : zone.interior === "apartment" || zone.interior === "army_barracks"
            ? "wood"
            : zone.interior === "entrance"
            ? "concrete"
            : "snow";
        window.MurinoAudio.playFootstep(audioCtx, settings.sfxVol, surf);
      }
      const res = resolveCollisions(p.x + p.vx * dt, p.y + p.vy * dt);
      p.x = res.x;
      p.y = res.y;
      if (state.drivingPriora) {
        state.parkedPriora.zoneId = state.zoneId;
        state.parkedPriora.x = p.x;
        state.parkedPriora.y = p.y;
        state.parkedPriora.facingX = p.facingX >= 0 ? 1 : -1;
      }
    } else {
      p.vx = 0;
      p.vy = 0;
      p.isMoving = false;
    }

    if (window.MurinoAudio) {
      const speedRatio = state.drivingPriora ? Math.min(1, Math.hypot(p.vx, p.vy) / 510) : 0;
      window.MurinoAudio.updatePrioraEngine(
        audioCtx,
        state.drivingPriora && !state.dead && !state.transition.active,
        speedRatio,
        state.paused,
        settings.sfxVol
      );
      window.MurinoAudio.updateFactoryAmbience(
        audioCtx,
        state.zoneId === "lit_arena" && !state.dead && !state.transition.active,
        state.paused,
        settings.sfxVol
      );
      window.MurinoAudio.updateStreetAmbience(
        audioCtx,
        !zone.interior && !state.dead && !state.transition.active,
        zone.fogDensity,
        state.paused,
        settings.sfxVol
      );
      window.MurinoAudio.updateShopAmbience(
        audioCtx,
        zone.interior === "eblan_shop" && !state.dead && !state.transition.active,
        state.paused,
        settings.sfxVol
      );
    }

    // Driving Priora ramming: run over EVERY enemy on the map except real players (and own bratva)!
    if (state.drivingPriora) {
      const movingFast = Math.hypot(p.vx, p.vy) > 40;
      const ramDir = (p.facingX || 1) >= 0 ? 1 : -1;
      for (const g of zone.guys) {
        if (g.carHitCd > 0) g.carHitCd = Math.max(0, g.carHitCd - dt);
        if (movingFast && g.hp > 0 && g.koTimer <= 0 && (!g.carHitCd || g.carHitCd <= 0)) {
          if (Math.abs(g.x - p.x) <= 155 && Math.abs(g.y - p.y) <= 56) {
            g.carHitCd = 0.55;
            g.x = Math.max(40, Math.min(zone.width - 40, g.x + ramDir * 48));
            damageGuy(g, 14, ramDir);
            sfxBite();
            state.popups.push({ x: g.x, y: g.y - 138, text: "💥 СБИЛ НА ПРИОРЕ!", color: "#f97316", age: 0, maxAge: 0.7 });
          }
        }
      }
      if (state.dog) {
        if (state.dog.carHitCd > 0) state.dog.carHitCd = Math.max(0, state.dog.carHitCd - dt);
        if (movingFast && state.dog.hp > 0 && state.dog.koTimer <= 0 && (!state.dog.carHitCd || state.dog.carHitCd <= 0)) {
          if (Math.abs(state.dog.x - p.x) <= 155 && Math.abs(state.dog.y - p.y) <= 54) {
            state.dog.carHitCd = 0.55;
            damageDog(state.dog, 12, ramDir, 0);
            sfxBite();
            state.popups.push({ x: state.dog.x, y: state.dog.y - 84, text: "💥 СБИЛ!", color: "#f97316", age: 0, maxAge: 0.65 });
          }
        }
      }
      if (state.litBoss) {
        if (state.litBoss.carHitCd > 0) state.litBoss.carHitCd = Math.max(0, state.litBoss.carHitCd - dt);
        if (movingFast && state.litBoss.hp > 0 && state.litBoss.koTimer <= 0 && (!state.litBoss.carHitCd || state.litBoss.carHitCd <= 0)) {
          if (Math.abs(state.litBoss.x - p.x) <= 165 && Math.abs(state.litBoss.y - p.y) <= 62) {
            state.litBoss.carHitCd = 0.55;
            damageLitBoss(18, ramDir);
            sfxBite();
            state.popups.push({ x: state.litBoss.x, y: state.litBoss.y - 165, text: "💥 ТАРАН БОССА!", color: "#34d399", age: 0, maxAge: 0.75 });
          }
        }
      }
      for (const bench of zone.benches) {
        for (const bk of bench.occupants) {
          if (bk.carHitCd > 0) bk.carHitCd = Math.max(0, bk.carHitCd - dt);
          if (movingFast && bk.hp > 0 && bk.koTimer <= 0 && (!bk.carHitCd || bk.carHitCd <= 0)) {
            const bPos = getBabkaPos(bk, bench);
            const bx = bPos.x;
            const by = bPos.y + 20;
            if (Math.abs(bx - p.x) <= 155 && Math.abs(by - p.y) <= 58) {
              bk.carHitCd = 0.55;
              damageBabka(bk, bench, 12, ramDir);
              sfxBite();
              state.popups.push({ x: bx, y: bPos.y - 75, text: "💥 СБИЛ!", color: "#f97316", age: 0, maxAge: 0.65 });
            }
          }
        }
      }
    }

    // Priora distance volume & bass shake
    if (zone.priora) {
      updatePrioraMusicVolume(Math.abs(p.x - zone.priora.x));
      state.bassLevel = getBassLevel();
    } else {
      state.bassLevel = 0;
    }

    // HP regeneration (faster on apartment sofa or shared dorm kitchen!)
    const onSofa =
      (zone.interior === "apartment" && p.x >= 450 && p.x <= 850 && p.y <= 540) ||
      (zone.interior === "dorm_interior" && p.x >= 1120 && p.x <= 1500 && p.y <= 540);
    if (p.regenDelay > 0 && !onSofa) {
      p.regenDelay = Math.max(0, p.regenDelay - dt);
    } else if (p.hp < p.maxHp) {
      const prevHp = p.hp;
      p.hp = Math.min(p.maxHp, p.hp + (onSofa ? 12.0 : 3.2) * dt);
      updateHpHUD();
      checkFullHpChime(prevHp);
    }

    // Auto-aim target lock & 360-degree gun aim angle
    if ((p.weapon === "pm" || p.weapon === "ak") && p.ammo > 0) {
      state.autoAimTarget = findAutoAimTarget();
      if (state.autoAimTarget) {
        const pivotX = p.x + (state.autoAimTarget.x >= p.x ? 16 : -16);
        const pivotY = p.y - 68;
        p.aimAngle = Math.atan2(state.autoAimTarget.y - pivotY, state.autoAimTarget.x - pivotX);
        p.facingX = Math.cos(p.aimAngle);
        p.facingY = Math.sin(p.aimAngle);
      } else {
        p.aimAngle = Math.atan2(p.facingY, p.facingX);
      }
    } else {
      state.autoAimTarget = null;
      p.aimAngle = Math.atan2(p.facingY, p.facingX);
    }

    // Door, Wizard, Tajik & Secret Priora proximity detection
    state.nearDoor = null;
    if (!state.transition.active) {
      const pp = state.parkedPriora;
      if (state.drivingPriora) {
        // Priority: allow entering street arch or exiting Priora!
        let archDoor = null;
        if (zone.doors && zone.doors.length > 0) {
          for (const d of zone.doors) {
            if (d.targetZone === "playground_yard" || d.targetZone === "fog_alley" || d.targetZone === "mytishchi") {
              if (Math.hypot(p.x - d.x, p.y - d.y) < 120) {
                archDoor = d;
                break;
              }
            }
          }
        }
        state.nearDoor = archDoor || { x: p.x, y: p.y, label: "ВЫЙТИ ИЗ ПРИОРЫ", action: "toggle_priora" };
      } else if (zone.tajik && Math.hypot(p.x - zone.tajik.x, p.y - zone.tajik.y) < 165) {
        state.nearDoor = { x: zone.tajik.x, y: zone.tajik.y, label: "ПОГОВОРИТЬ С ТАДЖИКОМ", action: "talk_tajik" };
      } else if (zone.merchant && Math.hypot(p.x - zone.merchant.x, p.y - zone.merchant.y) < 130) {
        state.nearDoor = {
          x: zone.merchant.x,
          y: zone.merchant.y,
          label: zone.merchant.label,
          action: "talk_merchant",
          merchantId: zone.merchant.id,
        };
      } else if (pp.zoneId === state.zoneId && Math.hypot(p.x - pp.x, p.y - pp.y) < 155) {
        state.nearDoor = {
          x: pp.x,
          y: pp.y,
          label: state.inv.hasPrioraKey ? "СЕСТЬ В ПРИОРУ" : "ПРИОРА (НУЖЕН КЛЮЧ)",
          action: "toggle_priora",
        };
      } else if (zone.wizard && Math.hypot(p.x - zone.wizard.x, p.y - (zone.wizard.y + 18)) < 105) {
        state.nearDoor = { x: zone.wizard.x, y: zone.wizard.y, label: "ПОГОВОРИТЬ С ДЕДОМ", action: "talk_wizard" };
      } else if (zone.doors && zone.doors.length > 0) {
        for (const d of zone.doors) {
          if (d.requiresBoss && !state.litBossDefeated) continue;
          if (Math.hypot(p.x - d.x, p.y - d.y) < 105) {
            state.nearDoor = d;
            break;
          }
        }
      } else if (zone.entrances && zone.entrances.length > 0) {
        for (const ent of zone.entrances) {
          if (ent.doorOnly) continue;
          if (p.y < 435 && Math.abs(p.x - ent.x) < 78) {
            state.nearDoor = { x: ent.x, y: 390, label: `ВОЙТИ В ${ent.label}`, action: "enter_entrance" };
            break;
          }
        }
      }
    }
    if (interactBtn) {
      if (state.nearDoor) {
        interactBtn.classList.remove("hidden");
        const ico =
          state.nearDoor.action === "talk_wizard"
            ? "🧙"
            : state.nearDoor.action === "talk_tajik"
            ? "🥬"
            : state.nearDoor.action === "talk_merchant"
            ? state.nearDoor.merchantId === "prapor"
              ? "🪖"
              : "🍜"
            : state.nearDoor.action === "toggle_priora"
            ? "🚗"
            : "🚪";
        interactBtn.textContent = `${ico} ${state.nearDoor.label} (E)`;
      } else {
        interactBtn.classList.add("hidden");
      }
    }

    // Skill cooldown & 3 summoned Bratva companions (hit CD = 2.0s, dmg = 3 HP!)
    if (state.bratvaCooldown > 0) {
      state.bratvaCooldown = Math.max(0, state.bratvaCooldown - dt);
      syncBratvaHUD();
    }
    for (let bi = state.bratvaSummons.length - 1; bi >= 0; bi--) {
      const b = state.bratvaSummons[bi];
      b.life -= dt;
      if (b.life <= 0) {
        state.bratvaSummons.splice(bi, 1);
        continue;
      }
      if (b.hitCooldown > 0) b.hitCooldown = Math.max(0, b.hitCooldown - dt);
      if (b.attackFlash > 0) b.attackFlash = Math.max(0, b.attackFlash - dt);
      b.jumpPhase += dt * 10;

      // Find nearest living enemy in current zone (guys > dog > babkas)
      let target = null;
      let targetDist = 820;
      for (const g of zone.guys) {
        if (g.hp > 0 && g.koTimer <= 0) {
          const d = Math.hypot(g.x - b.x, g.y - b.y);
          if (d < targetDist) {
            targetDist = d;
            target = { kind: "guy", ref: g, x: g.x, y: g.y };
          }
        }
      }
      if (state.litBoss && state.litBoss.hp > 0 && state.litBoss.koTimer <= 0) {
        const d = Math.hypot(state.litBoss.x - b.x, state.litBoss.y - b.y);
        if (d < targetDist) {
          targetDist = d;
          target = { kind: "boss", ref: state.litBoss, x: state.litBoss.x, y: state.litBoss.y };
        }
      }
      if (state.dog && state.dog.hp > 0 && state.dog.koTimer <= 0) {
        const d = Math.hypot(state.dog.x - b.x, state.dog.y - b.y);
        if (d < targetDist) {
          targetDist = d;
          target = { kind: "dog", ref: state.dog, x: state.dog.x, y: state.dog.y };
        }
      }
      if (!target) {
        for (const bench of zone.benches) {
          for (const bk of bench.occupants) {
            if (bk.hp > 0 && bk.koTimer <= 0) {
              const bPos = getBabkaPos(bk, bench);
              const bx = bPos.x;
              const by = bPos.y + 20;
              const d = Math.hypot(bx - b.x, by - b.y);
              if (d < targetDist) {
                targetDist = d;
                target = { kind: "babka", ref: bk, bench, x: bx, y: by };
              }
            }
          }
        }
      }

      if (target) {
        const dx = target.x - b.x;
        const dy = target.y - b.y;
        const dist = Math.hypot(dx, dy) || 1;
        b.facingX = dx >= 0 ? 1 : -1;
        if (dist > 46) {
          const spd = 250;
          b.x = Math.max(36, Math.min(zone.width - 36, b.x + (dx / dist) * spd * dt));
          b.y = Math.max(375, Math.min(675, b.y + (dy / dist) * spd * dt));
        }
        if (dist <= 62 && b.hitCooldown <= 0 && !bossLocked) {
          b.hitCooldown = 2.0; // Strictly 2 seconds cooldown per hit!
          b.attackFlash = 0.22;
          const kdir = dx >= 0 ? 1 : -1;
          if (window.MurinoAudio) window.MurinoAudio.playBratvaShout(audioCtx, settings.voiceVol, "attack");
          if (window.MurinoEffects) {
            const slashAng = Math.atan2(dy, dx);
            window.MurinoEffects.spawnSlash(b.x + Math.cos(slashAng) * 20, b.y - 36, slashAng, "#c084fc", 46, 9);
          }
          if (target.kind === "guy") damageGuy(target.ref, 3, kdir);
          else if (target.kind === "boss") damageLitBoss(3, kdir);
          else if (target.kind === "dog") damageDog(target.ref, 3, kdir, dy >= 0 ? 1 : -1);
          else if (target.kind === "babka") damageBabka(target.ref, target.bench, 3, kdir);
          state.popups.push({
            x: target.x,
            y: target.y - 88,
            text: "-3 HP (БРАТВА)",
            color: "#e9d5ff",
            age: 0,
            maxAge: 0.65,
          });
        }
      } else {
        // Follow Mellstroy in formation when no enemies around
        const formX = p.x + (b.idx - 1) * 72;
        const formY = Math.max(380, Math.min(675, p.y + 24));
        const dx = formX - b.x;
        const dy = formY - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          b.facingX = dx >= 0 ? 1 : -1;
          b.x += (dx / dist) * 230 * dt;
          b.y += (dy / dist) * 230 * dt;
        }
      }
    }

    if (state.damageFlash > 0) state.damageFlash = Math.max(0, state.damageFlash - dt * 1.45);

    if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - dt);
    if (p.attackTimer > 0) {
      p.attackTimer = Math.max(0, p.attackTimer - dt);
      if (!p.hitApplied && p.attackTimer <= p.attackDuration * 0.72) {
        checkPunchHits();
      }
    }

    let targetCamX = Math.max(0, Math.min(zone.width - CANVAS_W, p.x - CANVAS_W * 0.48));
    let targetZoom = 1.0;
    let targetFocusX = CANVAS_W * 0.5;
    let targetFocusY = CANVAS_H * 0.5;
    if (state.litBoss && state.zoneId === "lit_arena" && state.litBoss.hp > 0) {
      const bs = state.litBoss.stage;
      if (bs === "cam_player") {
        targetCamX = Math.max(0, Math.min(zone.width - CANVAS_W, p.x - CANVAS_W * 0.5));
        targetZoom = 1.42;
        targetFocusX = p.x;
        targetFocusY = p.y - 78;
      } else if (
        bs === "cam_boss" ||
        bs === "dialog" ||
        bs === "video" ||
        bs === "cans_reveal" ||
        bs === "cans_spin" ||
        bs === "phase2_trans"
      ) {
        targetCamX = Math.max(0, Math.min(zone.width - CANVAS_W, state.litBoss.x - CANVAS_W * 0.5));
        targetZoom =
          bs === "phase2_trans"
            ? 1.48
            : bs === "video"
            ? 1.52
            : bs === "cans_reveal" || bs === "cans_spin"
            ? 1.24
            : 1.42;
        targetFocusX = state.litBoss.x;
        targetFocusY = state.litBoss.y - 102;
      }
    }
    state.cameraX += (targetCamX - state.cameraX) * Math.min(1, dt * 8);
    state.camZoom += (targetZoom - state.camZoom) * Math.min(1, dt * 4.2);
    state.camFocusX += (targetFocusX - state.camFocusX) * Math.min(1, dt * 4.8);
    state.camFocusY += (targetFocusY - state.camFocusY) * Math.min(1, dt * 4.8);

    if (!state.transition.active) {
      for (const ex of zone.exits) {
        if (ex.requiresBoss && !state.litBossDefeated) continue;
        if (p.x >= ex.x && p.x <= ex.x + ex.w && p.y >= ex.y && p.y <= ex.y + ex.h) {
          startTransition(ex);
          break;
        }
      }
    }

    // King Lit Energy Boss AI (Cutscene -> Phase 1 -> 700 HP Vibe Phase 2)
    if (state.litBoss) {
      const boss = state.litBoss;
      if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);
      if (boss.shakeTimer > 0) boss.shakeTimer = Math.max(0, boss.shakeTimer - dt);
      if (boss.meleeCooldown > 0) boss.meleeCooldown = Math.max(0, boss.meleeCooldown - dt);
      if (boss.attackActiveTimer > 0) boss.attackActiveTimer = Math.max(0, boss.attackActiveTimer - dt);
      if (boss.angryTimer > 0) boss.angryTimer = Math.max(0, boss.angryTimer - dt);
      if (boss.recentDmgDecay > 0) {
        boss.recentDmgDecay = Math.max(0, boss.recentDmgDecay - dt);
        if (boss.recentDmgDecay <= 0) boss.recentDmg = 0;
      }

      if (boss.koTimer > 0) {
        boss.koTimer = Math.max(0, boss.koTimer - dt);
        boss.x += boss.koVx * dt;
        boss.y += boss.koVy * dt;
        boss.koVy += 420 * dt;
        boss.koAngle += (boss.koVx >= 0 ? 1 : -1) * 8 * dt;
      } else if (boss.hp > 0 && !state.transition.active) {
        if (boss.stage === "cam_player") {
          boss.stageTimer += dt;
          if (boss.stageTimer >= 1.15) {
            boss.stage = "cam_boss";
            boss.stageTimer = 0;
          }
        } else if (boss.stage === "cam_boss") {
          boss.stageTimer += dt;
          if (boss.stageTimer >= 1.25) {
            showBossDialogStep(0);
          }
        } else if (boss.stage === "video") {
          boss.videoTimer += dt;
          if (
            litvinIntroVoiceEl &&
            !litvinIntroVoiceEl.paused &&
            Number.isFinite(litvinIntroVoiceEl.currentTime) &&
            litvinIntroVoiceEl.currentTime > 0.05
          ) {
            boss.videoTimer = Math.max(boss.videoTimer, litvinIntroVoiceEl.currentTime);
          }
          if (boss.videoTimer >= INTRO_DUR) {
            finishBossIntroVideo();
          }
        } else if (boss.stage === "cans_reveal") {
          boss.stageTimer += dt;
          while (
            boss.revealedCount < BOSS_CAN_REVEALS.length &&
            boss.stageTimer >= BOSS_CAN_REVEALS[boss.revealedCount].t
          ) {
            const cInfo = BOSS_CAN_REVEALS[boss.revealedCount];
            boss.revealedCount += 1;
            sfxMenuPickup();
            state.punchRings.push({
              x: boss.x + cInfo.dx,
              y: boss.y + cInfo.dy,
              age: 0,
              maxAge: 0.45,
            });
            state.popups.push({
              x: boss.x + cInfo.dx,
              y: boss.y + cInfo.dy - 36,
              text: `⚡ ${cInfo.label}`,
              color: cInfo.key === "granat" ? "#f87171" : cInfo.key === "mango" ? "#facc15" : "#6ee7b7",
              age: 0,
              maxAge: 1.0,
            });
          }
          if (
            boss.revealedCount >= BOSS_CAN_REVEALS.length &&
            boss.stageTimer >= BOSS_CAN_REVEALS[BOSS_CAN_REVEALS.length - 1].t + 1.05
          ) {
            boss.stage = "cans_spin";
            boss.spinTimer = 0;
            boss.spinSpeed = 1.8;
            state.popups.push({
              x: boss.x,
              y: boss.y - 230,
              text: "🌪️ СИЛА 7 БАНОК LIT ENERGY!",
              color: "#34d399",
              age: 0,
              maxAge: 1.8,
            });
          }
        } else if (boss.stage === "cans_spin") {
          boss.spinTimer += dt;
          boss.spinSpeed = Math.min(11.5, boss.spinSpeed + dt * 4.8);
          boss.spinAngle += boss.spinSpeed * dt;
          if (boss.spinTimer >= 3.2) {
            boss.stage = "fight";
            boss.attackCooldown = 0.85;
            updateBossHUD();
            state.popups.push({
              x: boss.x,
              y: boss.y - 220,
              text: "⚡ В БОЙ!",
              color: "#a7f3d0",
              age: 0,
              maxAge: 1.2,
            });
          }
        } else if (boss.stage === "phase2_trans") {
          boss.stageTimer += dt;
          boss.spinAngle += dt * 7.5;
        } else if (boss.stage === "fight") {
          const isP2 = boss.phase === 2;
          const speedMult = isP2 ? 1.38 : 1.0;
          boss.spinAngle += (isP2 ? 3.2 : 2.1) * dt;

          const wantTilt = boss.attackType === "pure_laser" ? 1 : 0;
          boss.origTilt += (wantTilt - boss.origTilt) * Math.min(1, dt * 6);

          const dx = p.x - boss.x;
          const dy = p.y - boss.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (Math.abs(dx) > 10) boss.facingX = dx >= 0 ? 1 : -1;

          // Litvin stands still when preparing/executing Granat Bomb, Mango Splash, or Pure Laser!
          const standsStill =
            boss.attackType === "granat_bomb" ||
            boss.attackType === "mango_splash" ||
            boss.attackType === "pure_laser";

          if (!standsStill && dist > 110) {
            const bSpd = isP2 ? 205 : 155;
            boss.x = Math.max(120, Math.min(zone.width - 120, boss.x + (dx / dist) * bSpd * dt));
            boss.y = Math.max(468, Math.min(668, boss.y + (dy / dist) * bSpd * dt));
          }

          if (dist <= 78 && boss.meleeCooldown <= 0) {
            boss.meleeCooldown = isP2 ? 1.05 : 1.35;
            damagePlayer(isP2 ? 14 : 11, "КОРОЛЬ LIT ENERGY!");
          }

          if (boss.attackType) {
            boss.attackActiveTimer = 0.25; // keeps Phase 2 finger sprite up throughout attack
            boss.attackStepTimer += dt;

            if (boss.attackType === "can_barrage") {
              const interval = 0.34 / speedMult;
              const maxShots = isP2 ? 6 : 5;
              const barrageCans = ["blueberry", "cola", "peach", "strawberry", "granat", "mango"];
              while (boss.attackStep < maxShots && boss.attackStepTimer >= boss.attackStep * interval) {
                const ck = barrageCans[boss.attackStep % barrageCans.length];
                const ang = Math.atan2((p.y - 54) - (boss.y - 90), p.x - boss.x);
                const spd = 470 * speedMult;
                sfxGunshot(false);
                if (window.MurinoEffects) {
                  window.MurinoEffects.spawnSodaSpray(boss.x + boss.facingX * 26, boss.y - 90, ck, 7, 145);
                }
                const fMeta = window.MurinoEffects ? window.MurinoEffects.getFlavorMeta(ck) : { color: "#10b981" };
                state.bullets.push({
                  fromPlayer: false,
                  canKey: ck,
                  flavor: ck,
                  x: boss.x + boss.facingX * 26,
                  y: boss.y - 90,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  rot: ang,
                  spin: (boss.attackStep % 2 === 0 ? 1 : -1) * 10,
                  dmg: isP2 ? 12 : 10,
                  color: fMeta.color,
                  age: 0,
                });
                boss.attackStep += 1;
              }
              if (boss.attackStep >= maxShots && boss.attackStepTimer >= maxShots * interval + 0.25) {
                boss.attackType = null;
                boss.attackCooldown = 1.45 / speedMult;
              }
            } else if (boss.attackType === "granat_bomb") {
              const windup = 0.65 / speedMult;
              if (boss.attackStep === 0) {
                boss.attackStep = 1;
                state.popups.push({
                  x: boss.x,
                  y: boss.y - 195,
                  text: "💣 ГОТОВИТ ГРАНАТОВУЮ БОМБУ!",
                  color: "#f87171",
                  age: 0,
                  maxAge: 0.9,
                });
              }
              if (boss.attackStep === 1 && boss.attackStepTimer >= windup) {
                boss.attackStep = 2;
                const count = isP2 ? 2 : 1;
                for (let gi = 0; gi < count; gi++) {
                  const spreadX = gi === 0 ? 0 : (Math.random() < 0.5 ? -130 : 130);
                  const tx = Math.max(90, Math.min(zone.width - 90, p.x + spreadX));
                  const ty = Math.max(465, Math.min(675, p.y + (gi * 25)));
                  state.bossGrenades.push({
                    startX: boss.x,
                    startY: boss.y - 110,
                    targetX: tx,
                    targetY: ty,
                    x: boss.x,
                    y: boss.y - 110,
                    z: 0,
                    age: 0,
                    flightDur: 0.68 / speedMult,
                    landed: false,
                    fuse: 1.0, // Explodes strictly 1.0 second after landing!
                    dmg: isP2 ? 22 : 19,
                  });
                }
                sfxGunshot(true);
              }
              if (boss.attackStep === 2 && boss.attackStepTimer >= windup + 0.45) {
                boss.attackType = null;
                boss.attackCooldown = 1.65 / speedMult;
              }
            } else if (boss.attackType === "mango_splash") {
              const globInterval = 0.44 / speedMult;
              const maxGlobs = isP2 ? 5 : 4;
              const splashFlavors = ["mango", "blueberry", "granat", "cola", "peach", "strawberry"];
              if (boss.attackStep === 0 && boss.attackStepTimer < 0.05) {
                state.popups.push({
                  x: boss.x,
                  y: boss.y - 195,
                  text: "🥤 ВСПЛЕСК ГАЗЯВЫ!",
                  color: "#facc15",
                  age: 0,
                  maxAge: 0.9,
                });
              }
              while (boss.attackStep < maxGlobs && boss.attackStepTimer >= 0.25 + boss.attackStep * globInterval) {
                const flavor = splashFlavors[(boss.attackCycleIdx + boss.attackStep) % splashFlavors.length];
                const fMeta = window.MurinoEffects ? window.MurinoEffects.getFlavorMeta(flavor) : { color: "#f59e0b" };
                const tx = Math.max(95, Math.min(zone.width - 95, p.x + (Math.random() - 0.5) * 120));
                const ty = Math.max(468, Math.min(672, p.y + (Math.random() - 0.5) * 55));
                const gdx = tx - boss.x;
                const gdy = ty - (boss.y - 84);
                const gDist = Math.hypot(gdx, gdy) || 1;
                const gSpd = 430 * speedMult;
                const travelTime = Math.min(1.3, gDist / gSpd);
                sfxBite();
                if (window.MurinoEffects) {
                  window.MurinoEffects.spawnSodaSpray(boss.x, boss.y - 84, flavor, 8, 160);
                }
                state.bullets.push({
                  fromPlayer: false,
                  kind: "mango_glob",
                  flavor,
                  x: boss.x,
                  y: boss.y - 84,
                  vx: (gdx / gDist) * gSpd,
                  vy: (gdy / gDist) * gSpd,
                  targetX: tx,
                  targetY: ty,
                  maxFly: travelTime,
                  dmg: isP2 ? 10 : 8,
                  color: fMeta.color,
                  age: 0,
                });
                boss.attackStep += 1;
              }
              if (boss.attackStep >= maxGlobs && boss.attackStepTimer >= 0.4 + maxGlobs * globInterval) {
                boss.attackType = null;
                boss.attackCooldown = 1.6 / speedMult;
              }
            } else if (boss.attackType === "pure_laser") {
              const chargeDur = 0.85 / speedMult;
              const activeDur = isP2 ? 3.8 : 3.3;
              const origX = boss.x;
              const origY = boss.y - 192;
              if (boss.attackStep === 0) {
                boss.attackStep = 1;
                const initAng = Math.atan2((p.y - 54) - origY, p.x - origX);
                state.bossLaser = {
                  x: origX,
                  y: origY,
                  angle: initAng,
                  charging: true,
                  timer: 0,
                  chargeDur,
                  activeDur,
                  hitCd: 0,
                  dmg: isP2 ? 10 : 8,
                };
                state.popups.push({
                  x: boss.x,
                  y: boss.y - 225,
                  text: "⚡ ЛУЧ ЧИСТОЙ ЭНЕРГИИ!",
                  color: "#6ee7b7",
                  age: 0,
                  maxAge: 1.1,
                });
              }
              if (state.bossLaser) {
                const lz = state.bossLaser;
                lz.x = origX;
                lz.y = origY;
                lz.timer += dt;
                if (lz.charging) {
                  if (window.MurinoEffects && Math.random() < 0.6) {
                    window.MurinoEffects.spawnLaserChargeParticle(origX, origY, "#6ee7b7");
                  }
                  if (lz.timer >= lz.chargeDur) {
                    lz.charging = false;
                    lz.timer = 0;
                    sfxCarHorn();
                  }
                } else {
                  const wantAng = Math.atan2((p.y - 54) - origY, p.x - origX);
                  let diffAng = wantAng - lz.angle;
                  while (diffAng > Math.PI) diffAng -= Math.PI * 2;
                  while (diffAng < -Math.PI) diffAng += Math.PI * 2;
                  const maxTurn = (isP2 ? 0.94 : 0.66) * dt;
                  lz.angle += Math.max(-maxTurn, Math.min(maxTurn, diffAng));
                  if (lz.hitCd > 0) lz.hitCd = Math.max(0, lz.hitCd - dt);
                  if (window.MurinoEffects && Math.random() < 0.55) {
                    const beamDist = 80 + Math.random() * 540;
                    window.MurinoEffects.spawnSodaSpray(
                      origX + Math.cos(lz.angle) * beamDist,
                      origY + Math.sin(lz.angle) * beamDist,
                      "original",
                      1,
                      120
                    );
                  }

                  // Beam line collision against player torso
                  const pxCenter = p.x;
                  const pyCenter = p.y - 54;
                  const rx = Math.cos(lz.angle);
                  const ry = Math.sin(lz.angle);
                  const proj = (pxCenter - origX) * rx + (pyCenter - origY) * ry;
                  if (proj > 12) {
                    const perp = Math.abs((pxCenter - origX) * (-ry) + (pyCenter - origY) * rx);
                    if (perp <= 26 && lz.hitCd <= 0) {
                      lz.hitCd = 0.36;
                      damagePlayer(lz.dmg, "⚡ ЛУЧ ЭНЕРГИИ!");
                    }
                  }
                  if (lz.timer >= lz.activeDur) {
                    state.bossLaser = null;
                    boss.attackType = null;
                    boss.attackCooldown = 1.85 / speedMult;
                  }
                }
              }
            }
          } else {
            boss.attackCooldown = Math.max(0, boss.attackCooldown - dt);
            if (boss.attackCooldown <= 0) {
              const cycle = ["can_barrage", "granat_bomb", "mango_splash", "pure_laser"];
              boss.attackType = cycle[boss.attackCycleIdx % cycle.length];
              boss.attackCycleIdx += 1;
              boss.attackStep = 0;
              boss.attackStepTimer = 0;
              boss.attackActiveTimer = 0.4;
              if (boss.attackType === "can_barrage") {
                state.popups.push({
                  x: boss.x,
                  y: boss.y - 195,
                  text: "🥤 УДАР БАНКАМИ!",
                  color: "#34d399",
                  age: 0,
                  maxAge: 0.75,
                });
              }
            }
          }
        }
      }
    }

    // Update Granat bombs (1.0s fuse after landing!)
    for (let i = state.bossGrenades.length - 1; i >= 0; i--) {
      const g = state.bossGrenades[i];
      if (!g.landed) {
        g.age += dt;
        const u = Math.min(1, g.age / g.flightDur);
        g.x = g.startX + (g.targetX - g.startX) * u;
        g.y = g.startY + (g.targetY - g.startY) * u;
        g.z = Math.sin(u * Math.PI) * 145;
        if (u >= 1) {
          g.landed = true;
          g.x = g.targetX;
          g.y = g.targetY;
          g.z = 0;
          g.fuse = 1.0;
          sfxBite();
        }
      } else {
        g.fuse -= dt;
        if (g.fuse <= 0) {
          sfxGunshot(true);
          state.shakeTimer = 0.35;
          state.shakePower = 11;
          state.punchRings.push({ x: g.x, y: g.y - 12, age: 0, maxAge: 0.55 });
          if (window.MurinoEffects) {
            window.MurinoEffects.spawnSodaSpray(g.x, g.y - 12, "granat", 28, 310);
          }
          state.mangoPuddles.push({
            x: g.x,
            y: Math.max(465, Math.min(675, g.y)),
            rx: 66,
            ry: 28,
            flavor: "granat",
            age: 0,
            maxAge: 6.0,
          });
          state.popups.push({
            x: g.x,
            y: g.y - 72,
            text: "💥 БУМ! GRANAT!",
            color: "#ef4444",
            age: 0,
            maxAge: 0.85,
          });
          if (Math.hypot(p.x - g.x, (p.y - 24) - g.y) <= 132) {
            damagePlayer(g.dmg, "💣 ГРАНАТ!", "burn");
          }
          state.bossGrenades.splice(i, 1);
        }
      }
    }

    // Update colorful soda puddles (slow + fizzy bubbles + periodic flavor tick damage)
    let standingInPuddle = false;
    let standingFlavor = "mango";
    for (let i = state.mangoPuddles.length - 1; i >= 0; i--) {
      const mp = state.mangoPuddles[i];
      mp.age += dt;
      if (mp.age >= mp.maxAge) {
        state.mangoPuddles.splice(i, 1);
        continue;
      }
      if (window.MurinoEffects && Math.random() < dt * 3.5) {
        window.MurinoEffects.spawnPuddleBubble(mp.x, mp.y, mp.rx, mp.ry, mp.flavor || "mango");
      }
      const ndx = (p.x - mp.x) / mp.rx;
      const ndy = (p.y - mp.y) / mp.ry;
      if (ndx * ndx + ndy * ndy <= 1.0) {
        standingInPuddle = true;
        standingFlavor = mp.flavor || "mango";
      }
    }
    if (standingInPuddle && !bossLocked && state.litBoss && state.litBoss.hp > 0) {
      state.puddleSlowTimer = 0.16;
      state.puddleFlavor = standingFlavor;
      const fMeta = window.MurinoEffects
        ? window.MurinoEffects.getFlavorMeta(standingFlavor)
        : { tickDmg: 5, name: "МАНГО" };
      if (state.puddleDamageCd <= 0) {
        state.puddleDamageCd = 0.65;
        damagePlayer(fMeta.tickDmg, `🥤 ЛУЖА ${fMeta.name}!`, "burn");
      }
    }

    // Babkas update (with natural entrance emergence animation!)
    for (const bench of zone.benches) {
      for (const b of bench.occupants) {
        if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
        if (b.shakeTimer > 0) b.shakeTimer = Math.max(0, b.shakeTimer - dt);
        if (b.bubbleTimer > 0) b.bubbleTimer = Math.max(0, b.bubbleTimer - dt);
        if (b.koTimer > 0) {
          b.koTimer = Math.max(0, b.koTimer - dt);
          b.koOffsetX += b.koVx * dt;
          b.koOffsetY += b.koVy * dt;
          b.koVy += 420 * dt;
          b.koAngle += (b.koVx >= 0 ? 1 : -1) * 9 * dt;
        } else if (b.hp <= 0 && b.respawnTimer > 0) {
          b.respawnTimer = Math.max(0, b.respawnTimer - dt);
          if (b.respawnTimer <= 0) {
            const origin = getNearestSpawnOrigin(zone, bench.x + b.offsetX);
            b.hp = b.maxHp;
            b.koOffsetX = 0;
            b.koOffsetY = 0;
            b.koAngle = 0;
            b.walkState = "entering";
            b.walkX = origin.x;
            b.walkY = origin.y;
            b.walkFacingX = bench.x + b.offsetX >= origin.x ? 1 : -1;
            b.walkPhase = 0;
            b.walkAlpha = 0.05;
            if (window.MurinoAudio && Math.abs(p.x - origin.x) < 620 && (origin.kind === "entrance" || origin.kind === "door")) {
              window.MurinoAudio.playDoorOpen(audioCtx, settings.sfxVol * 0.65, "metal");
            }
          }
        } else if (b.hp > 0 && b.walkState === "entering") {
          const tx = bench.x + b.offsetX;
          const ty = bench.y - 5;
          const dx = tx - b.walkX;
          const dy = ty - b.walkY;
          const dist = Math.hypot(dx, dy);
          b.walkAlpha = Math.min(1, b.walkAlpha + dt * 2.5);
          b.walkPhase += dt * 11;
          if (Math.abs(dx) > 2) b.walkFacingX = dx >= 0 ? 1 : -1;
          const spd = 92;
          if (dist <= spd * dt + 4) {
            b.walkState = "seated";
            b.walkAlpha = 1;
          } else {
            b.walkX += (dx / dist) * spd * dt;
            b.walkY += (dy / dist) * spd * dt;
          }
        }
      }
    }

    // 3 Guys update (aggressive squad chase, hammer melee, faster shooting, 15s respawn)
    const anyGuyAggro = zone.guys.some((gg) => gg.aggro && gg.hp > 0);
    for (const g of zone.guys) {
      if (g.hitFlash > 0) g.hitFlash = Math.max(0, g.hitFlash - dt);
      if (g.shakeTimer > 0) g.shakeTimer = Math.max(0, g.shakeTimer - dt);
      if (g.voiceCooldown > 0) g.voiceCooldown = Math.max(0, g.voiceCooldown - dt);
      if (g.meleeCooldown > 0) g.meleeCooldown = Math.max(0, g.meleeCooldown - dt);

      if (g.koTimer > 0) {
        g.koTimer = Math.max(0, g.koTimer - dt);
        g.x += g.koVx * dt;
        g.y += g.koVy * dt;
        g.koVy += 420 * dt;
        g.koAngle += (g.koVx >= 0 ? 1 : -1) * 9 * dt;
      } else if (g.hp <= 0) {
        g.respawnTimer = Math.max(0, g.respawnTimer - dt);
        if (g.respawnTimer <= 0) {
          g.hp = g.maxHp;
          g.x = g.homeX;
          g.y = g.homeY;
          g.koAngle = 0;
          g.aggro = false;
          g.shootTimer = 1.0 + g.idx * 0.5;
        }
      } else if (!state.transition.active) {
        const dx = p.x - g.x;
        const dy = p.y - g.y;
        const distToP = Math.hypot(dx, dy);

        // Aggro when Mellstroy approaches within 560px or hits any squadmate
        if (!g.aggro && (distToP < 560 || anyGuyAggro)) {
          g.aggro = true;
          if (g.voiceCooldown <= 0) {
            playGuyVoice(g.idx);
            g.voiceCooldown = 5.0;
          }
        }

        if (g.aggro) {
          // Aggressive chasing! Hammer guy runs right into melee; gun guys pursue within mid-range
          const stopDist = g.weapon === "hammer" ? 42 : 185;
          if (distToP > stopDist && distToP > 1) {
            const spd = g.weapon === "hammer" ? 205 : 165;
            g.x = Math.max(40, Math.min(zone.width - 40, g.x + (dx / distToP) * spd * dt));
            g.y = Math.max(380, Math.min(675, g.y + (dy / distToP) * spd * dt));
          }

          if (g.weapon === "hammer") {
            if (distToP <= 56 && g.meleeCooldown <= 0) {
              g.meleeCooldown = 1.15;
              damagePlayer(12, "МОЛОТКОМ!");
            }
          } else if (g.weapon === "pm" || g.weapon === "ak") {
            const aimDx = p.x - g.x;
            const aimDy = (p.y - 60) - (g.y - 46);
            g.aimAngle = Math.atan2(aimDy, aimDx);

            g.shootTimer -= dt;
            if (g.shootTimer <= 0) {
              const isAk = g.weapon === "ak";
              g.shootTimer = isAk ? 2.6 : 2.1; // MUCH more frequent gunfire!
              sfxGunshot(isAk);
              const nx = Math.cos(g.aimAngle);
              const ny = Math.sin(g.aimAngle);
              const pivotX = g.x + (nx >= 0 ? 18 : -18);
              const pivotY = g.y - 46;
              const barrelLen = isAk ? 38 : 24;
              const muzzleX = pivotX + nx * barrelLen;
              const muzzleY = pivotY + ny * barrelLen;

              state.bullets.push({
                fromPlayer: false,
                x: muzzleX,
                y: muzzleY,
                vx: nx * 520,
                vy: ny * 520,
                dmg: isAk ? 15 : 7, // AK = 15 HP, Makarov = 7 HP
                color: isAk ? "#ef4444" : "#f97316",
                age: 0,
              });
              if (window.MurinoEffects) {
                window.MurinoEffects.spawnMuzzleFlash(muzzleX, muzzleY, g.aimAngle, isAk ? "#ef4444" : "#f97316");
                window.MurinoEffects.spawnShellCasing(pivotX, g.y, nx >= 0 ? 1 : -1);
              }
              state.punchRings.push({ x: muzzleX, y: muzzleY, age: 0, maxAge: 0.14 });
              state.popups.push({
                x: g.x, y: g.y - 125,
                text: isAk ? "ТРА-ТА-ТА!" : "ПИФ-ПАФ!",
                color: "#fca5a5", age: 0, maxAge: 0.55,
              });
            }
          }
        }
      }
    }

    // Bullets update
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.age += dt;
      if (b.spin) b.rot = (b.rot || 0) + b.spin * dt;
      if (b.kind === "mango_glob" && b.age >= b.maxFly) {
        const puddleFlavor = b.flavor || "mango";
        const px = b.targetX || b.x;
        const py = Math.max(465, Math.min(675, b.targetY || b.y));
        state.mangoPuddles.push({
          x: px,
          y: py,
          rx: 76,
          ry: 32,
          flavor: puddleFlavor,
          age: 0,
          maxAge: 7.5,
        });
        if (window.MurinoEffects) {
          window.MurinoEffects.spawnSodaSpray(px, py, puddleFlavor, 16, 200);
        }
        state.bullets.splice(i, 1);
        continue;
      }
      if (b.age > 2.2 || b.x < 0 || b.x > zone.width || b.y < 100 || b.y > 720) {
        state.bullets.splice(i, 1);
        continue;
      }
      if (b.fromPlayer) {
        let hit = false;
        for (const g of zone.guys) {
          if (g.hp > 0 && g.koTimer <= 0 && Math.hypot(b.x - g.x, b.y - (g.y - 55)) < 42) {
            damageGuy(g, b.dmg, b.vx, false, true);
            hit = true;
            break;
          }
        }
        if (!hit && state.litBoss && state.litBoss.hp > 0 && state.litBoss.koTimer <= 0 && Math.hypot(b.x - state.litBoss.x, b.y - (state.litBoss.y - 68)) < 58) {
          damageLitBoss(b.dmg, b.vx, true);
          hit = true;
        }
        if (!hit && state.dog && state.dog.hp > 0 && state.dog.koTimer <= 0 && Math.hypot(b.x - state.dog.x, b.y - (state.dog.y - 28)) < 42) {
          damageDog(state.dog, b.dmg, b.vx >= 0 ? 1 : -1, 0, false, true);
          hit = true;
        }
        if (!hit) {
          for (const bench of zone.benches) {
            for (const babka of bench.occupants) {
              if (babka.hp > 0 && babka.koTimer <= 0) {
                const bPos = getBabkaPos(babka, bench);
                if (Math.hypot(b.x - bPos.x, b.y - (bPos.y - 33)) < 38) {
                  damageBabka(babka, bench, b.dmg, b.vx, false, true);
                  hit = true;
                  break;
                }
              }
            }
            if (hit) break;
          }
        }
        if (hit) state.bullets.splice(i, 1);
      } else if (!b.remoteFriendly) {
        // Enemy projectile hits player
        if (Math.hypot(b.x - p.x, b.y - (p.y - 60)) < (b.canKey ? 38 : 34)) {
          if (b.kind === "mango_glob") {
            const puddleFlavor = b.flavor || "mango";
            const fMeta = window.MurinoEffects
              ? window.MurinoEffects.getFlavorMeta(puddleFlavor)
              : { name: "МАНГО" };
            const py = Math.max(465, Math.min(675, p.y));
            state.mangoPuddles.push({
              x: p.x,
              y: py,
              rx: 76,
              ry: 32,
              flavor: puddleFlavor,
              age: 0,
              maxAge: 7.5,
            });
            if (window.MurinoEffects) {
              window.MurinoEffects.spawnSodaSpray(p.x, py, puddleFlavor, 16, 210);
            }
            damagePlayer(b.dmg, `🥤 ${fMeta.name}!`, "burn");
          } else {
            if (b.canKey && window.MurinoEffects) {
              window.MurinoEffects.spawnSodaSpray(b.x, b.y, b.flavor || b.canKey, 12, 180);
            }
            damagePlayer(b.dmg, b.canKey ? "🥤 БАНКА LIT!" : "ПУЛЯ!", b.canKey ? "hit" : "bullet");
          }
          state.bullets.splice(i, 1);
        }
      }
    }

    // Stray Dog AI
    const dog = state.dog;
    if (dog) {
      if (dog.hitFlash > 0) dog.hitFlash = Math.max(0, dog.hitFlash - dt);
      if (dog.shakeTimer > 0) dog.shakeTimer = Math.max(0, dog.shakeTimer - dt);
      if (dog.biteCooldown > 0) dog.biteCooldown = Math.max(0, dog.biteCooldown - dt);

      if (dog.koTimer > 0) {
        dog.koTimer = Math.max(0, dog.koTimer - dt);
        dog.x += dog.koVx * dt;
        dog.y += dog.koVy * dt;
        dog.koVy += 420 * dt;
        dog.koAngle += (dog.koVx >= 0 ? 1 : -1) * 9 * dt;
      } else if (dog.hp <= 0) {
        dog.respawnTimer = Math.max(0, dog.respawnTimer - dt);
        if (dog.respawnTimer <= 0) spawnZoneDog(state.zoneId);
      } else if (zone.entrances.length > 0) {
        const ent = zone.entrances[dog.entranceIdx];
        if (dog.spawnTimer > 0) {
          dog.spawnTimer = Math.max(0, dog.spawnTimer - dt);
          const dx = (dog.patrolX || ent.x) - dog.x;
          const dy = (dog.patrolY || 425) - dog.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 2) {
            dog.facingX = dx >= 0 ? 1 : -1;
            const step = Math.min(dist, 95 * dt);
            dog.x += (dx / dist) * step;
            dog.y += (dy / dist) * step;
            dog.runPhase += dt * 15;
          }
        }
        if (!dog.aggro && dog.spawnTimer <= 0.15 && Math.abs(p.x - ent.x) <= 275 && p.y <= 595) {
          dog.aggro = true;
          startDogBarkLoop();
          state.popups.push({ x: dog.x, y: dog.y - 65, text: "ГАВ! ГАВ!", color: "#ef4444", age: 0, maxAge: 0.9 });
        }
        if (dog.aggro && !state.transition.active) {
          const dx = p.x - dog.x;
          const dy = p.y - dog.y;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dx) > 4) dog.facingX = dx >= 0 ? 1 : -1;
          if (dist > 34) {
            dog.x += (dx / dist) * 215 * dt;
            dog.y += (dy / dist) * 215 * dt;
            dog.runPhase += dt * 16;
          }
          if (dist <= 46 && dog.biteCooldown <= 0) {
            dog.biteCooldown = 1.05;
            damagePlayer(20, "КУСЬ!");
          }
        }
      }
    }

    // Weapon drops pickup (20 ammo/durability!)
    for (let i = state.weaponDrops.length - 1; i >= 0; i--) {
      const wd = state.weaponDrops[i];
      wd.age += dt;
      if (Math.hypot(p.x - wd.x, p.y - wd.y) < 46) {
        p.weapon = wd.type;
        p.ammo = 20;
        updateWeaponHUD();
        sfxMenuPickup();
        const gotLabel =
          wd.type === "ak"
            ? "+АК-47 (20 ПАТР.)"
            : wd.type === "pm"
            ? "+МАКАРОВ (20 ПАТР.)"
            : "+МОЛОТОК (20 УДАРОВ)";
        state.popups.push({
          x: p.x, y: p.y - 125,
          text: gotLabel,
          color: "#f59e0b", age: 0, maxAge: 1.1,
        });
        state.weaponDrops.splice(i, 1);
      }
    }

    // Follar paper bills bounce & pickup
    for (let i = state.bills.length - 1; i >= 0; i--) {
      const c = state.bills[i];
      c.age += dt;
      if (c.z > 0 || c.vz > 0) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.z += c.vz * dt;
        c.vz -= 440 * dt;
        c.rot += c.rotSpeed * dt;
        if (c.z <= 0) {
          c.z = 0;
          if (Math.abs(c.vz) > 55) {
            c.vz = -c.vz * 0.35;
            c.vx *= 0.5;
            c.vy *= 0.5;
          } else {
            c.vz = 0; c.vx = 0; c.vy = 0;
          }
        }
      }
      c.x = Math.max(24, Math.min(zone.width - 24, c.x));
      c.y = Math.max(365, Math.min(675, c.y));
      if (c.age > 0.25) {
        const dx = p.x - c.x;
        const dy = p.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 115 && dist > 1) {
          const pull = (1 - dist / 115) * 520;
          c.x += (dx / dist) * pull * dt;
          c.y += (dy / dist) * pull * dt;
        }
        if (dist < 38) {
          state.bills.splice(i, 1);
          state.follars += 1;
          try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
          updateFollarsHUD(true);
          sfxBillPickup();
          state.popups.push({
            x: p.x + (Math.random() - 0.5) * 20,
            y: p.y - 110,
            text: "+1 FOLLAR",
            color: "#bef264",
            age: 0,
            maxAge: 0.7,
          });
        }
      }
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.age += dt;
      pop.y -= 42 * dt;
      if (pop.age >= pop.maxAge) state.popups.splice(i, 1);
    }

    for (let i = state.punchRings.length - 1; i >= 0; i--) {
      const r = state.punchRings[i];
      r.age += dt;
      if (r.age >= r.maxAge) state.punchRings.splice(i, 1);
    }

    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (window.MurinoEffects) window.MurinoEffects.update(dt);

    // Co-op sync: send local state at 20 Hz & advance remote walk animations
    if (coop.connected) {
      coop.sendAcc += dt;
      if (coop.sendAcc >= 0.05) {
        coop.sendAcc = 0;
        coopSend({
          type: "state",
          zoneId: state.zoneId,
          x: Math.round(p.x * 10) / 10,
          y: Math.round(p.y * 10) / 10,
          facingX: Math.round(p.facingX * 100) / 100,
          facingY: Math.round(p.facingY * 100) / 100,
          aimAngle: Math.round((p.aimAngle || 0) * 100) / 100,
          isMoving: p.isMoving,
          attackTimer: Math.round(p.attackTimer * 100) / 100,
          weapon: p.weapon,
          ammo: p.ammo,
          hp: Math.round(p.hp),
          maxHp: p.maxHp,
        });
      }
      for (const rp of coop.remotes.values()) {
        if (rp.isMoving) rp.walkTime = (rp.walkTime || 0) + dt;
        if (rp.attackTimer > 0) rp.attackTimer = Math.max(0, rp.attackTimer - dt);
      }
    }
  }

  // Drawing
  function drawInteriorBackdrop(zone, camX) {
    const t = performance.now() * 0.001;
    if (zone.interior === "entrance") {
      // Upper peeling plaster + lower classic green-gray Murino stairwell paint
      ctx.fillStyle = "#3b4244";
      ctx.fillRect(0, 0, CANVAS_W, 185);
      ctx.fillStyle = "#1f302b";
      ctx.fillRect(0, 185, CANVAS_W, 195);
      ctx.fillStyle = "#131b18";
      ctx.fillRect(0, 182, CANVAS_W, 6);

      // Grime & wall cracks
      ctx.strokeStyle = "rgba(10, 14, 12, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(310 - camX, 45);
      ctx.lineTo(328 - camX, 130);
      ctx.lineTo(318 - camX, 210);
      ctx.moveTo(890 - camX, 80);
      ctx.lineTo(905 - camX, 165);
      ctx.stroke();

      // Flickering caged stairwell bulb
      const flick = Math.sin(t * 17) > 0.9 ? 0.35 : 1.0;
      const bulbX = 640 - camX;
      const cone = ctx.createRadialGradient(bulbX, 55, 8, bulbX, 220, 320);
      cone.addColorStop(0, `rgba(253, 224, 71, ${0.32 * flick})`);
      cone.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, CANVAS_W, 380);
      ctx.fillStyle = `rgba(254, 240, 138, ${0.9 * flick})`;
      ctx.beginPath();
      ctx.arc(bulbX, 34, 8, 0, Math.PI * 2);
      ctx.fill();

      // Exit iron door (left)
      const dx1 = 210 - camX;
      ctx.fillStyle = "#1f2429";
      ctx.fillRect(dx1 - 48, 178, 96, 198);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.strokeRect(dx1 - 48, 178, 96, 198);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(dx1 + 26, 265, 8, 12);
      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(dx1 - 56, 146, 112, 22);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("НА УЛИЦУ", dx1, 161);

      // Rusty mailboxes
      const mx = 415 - camX;
      ctx.fillStyle = "#334155";
      ctx.fillRect(mx - 65, 195, 130, 86);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.strokeRect(mx - 58 + c * 29, 202 + r * 38, 25, 32);
        }
      }

      // Broken elevator ("ЛИФТ НЕ РАБОТАЕТ")
      const ex = 640 - camX;
      ctx.fillStyle = "#181c22";
      ctx.fillRect(ex - 62, 168, 124, 208);
      ctx.strokeStyle = "#475569";
      ctx.strokeRect(ex - 62, 168, 124, 208);
      ctx.beginPath();
      ctx.moveTo(ex, 168);
      ctx.lineTo(ex, 376);
      ctx.stroke();
      ctx.fillStyle = "rgba(127, 29, 29, 0.92)";
      ctx.fillRect(ex - 72, 136, 144, 22);
      ctx.fillStyle = "#fecaca";
      ctx.fillText("ЛИФТ НЕ РАБОТАЕТ", ex, 151);

      // Concrete stairs leading up
      const stx = 845 - camX;
      ctx.fillStyle = "#2b3238";
      for (let s = 0; s < 6; s++) {
        ctx.fillRect(stx - 55, 344 - s * 28, 110, 26);
        ctx.strokeStyle = "#111827";
        ctx.strokeRect(stx - 55, 344 - s * 28, 110, 26);
      }

      // Apartment door #556 (right)
      const dx2 = 1050 - camX;
      ctx.fillStyle = "#3f2318";
      ctx.fillRect(dx2 - 48, 178, 96, 198);
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 3;
      ctx.strokeRect(dx2 - 48, 178, 96, 198);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(dx2 - 32, 275, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(dx2 - 64, 146, 128, 22);
      ctx.fillStyle = "#fde68a";
      ctx.fillText("КВАРТИРА №556", dx2, 161);
    } else if (zone.interior === "apartment") {
      // Apartment interior: dingy warm wallpaper + Soviet rug + sofa + PC desk + fridge + window
      ctx.fillStyle = "#2b2520";
      ctx.fillRect(0, 0, CANVAS_W, 380);
      ctx.fillStyle = "#1c1714";
      ctx.fillRect(0, 358, CANVAS_W, 22);

      // Exit door back to pod'ezd
      const dx1 = 200 - camX;
      ctx.fillStyle = "#3b2316";
      ctx.fillRect(dx1 - 46, 176, 92, 200);
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 3;
      ctx.strokeRect(dx1 - 46, 176, 92, 200);
      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(dx1 - 54, 144, 108, 22);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("В ПОДЪЕЗД", dx1, 159);

      // Foggy window looking out to Murino night
      const wx = 365 - camX;
      ctx.fillStyle = "#15202b";
      ctx.fillRect(wx - 55, 118, 110, 120);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.strokeRect(wx - 55, 118, 110, 120);
      ctx.beginPath();
      ctx.moveTo(wx, 118);
      ctx.lineTo(wx, 238);
      ctx.moveTo(wx - 55, 178);
      ctx.lineTo(wx + 55, 178);
      ctx.stroke();

      // Soviet wall carpet above sofa
      const rx = 640 - camX;
      ctx.fillStyle = "#5c1d1d";
      ctx.fillRect(rx - 140, 120, 280, 130);
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 4;
      ctx.strokeRect(rx - 130, 130, 260, 110);
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx - 95, 150, 190, 70);

      // Sofa (healing zone!)
      ctx.fillStyle = "#4c2b21";
      ctx.fillRect(rx - 175, 290, 350, 88);
      ctx.fillStyle = "#6b3d2e";
      ctx.fillRect(rx - 165, 315, 330, 56);
      ctx.fillStyle = "#86efac";
      ctx.font = "bold 11px Courier New";
      ctx.fillText("ДИВАН • БЫСТРЫЙ ХИЛ (+HP)", rx, 278);

      // Streaming / PC Desk
      const px = 945 - camX;
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(px - 68, 285, 136, 90);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(px - 38, 225, 76, 52);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 38, 225, 76, 52);
      const pcGlow = ctx.createRadialGradient(px, 250, 8, px, 275, 115);
      pcGlow.addColorStop(0, "rgba(56, 189, 248, 0.25)");
      pcGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = pcGlow;
      ctx.fillRect(px - 115, 160, 230, 200);

      // Fridge
      const fx = 1130 - camX;
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(fx - 42, 162, 84, 214);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.strokeRect(fx - 42, 162, 84, 214);
      ctx.beginPath();
      ctx.moveTo(fx - 42, 248);
      ctx.lineTo(fx + 42, 248);
      ctx.stroke();
    } else if (zone.interior === "eblan_shop") {
      // Exact 2D grocery store backdrop matching user's reference
      if (sprites.eblanInterior.complete && sprites.eblanInterior.naturalWidth > 0) {
        ctx.drawImage(sprites.eblanInterior, 0, 0, CANVAS_W, CANVAS_H);
      } else {
        ctx.fillStyle = "#3f3e38";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Neat interactive door sign above left metal door
      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 16, 0.86)";
      ctx.fillRect(130 - camX, 66, 116, 22);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(130 - camX, 66, 116, 22);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("НА УЛИЦУ (E)", 188 - camX, 81);
      ctx.restore();
    } else if (zone.interior === "lit_arena") {
      if (window.MurinoEffects) {
        window.MurinoEffects.drawLitFactoryBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state);
      } else if (sprites.litArenaBg.complete && sprites.litArenaBg.naturalWidth > 0) {
        ctx.drawImage(sprites.litArenaBg, 0, 0, CANVAS_W, CANVAS_H);
      }
    } else if (zone.interior === "dorm_interior" && window.MurinoEffects) {
      window.MurinoEffects.drawDormInteriorBackdrop(ctx, camX, CANVAS_W, zone);
    } else if (zone.interior === "army_barracks" && window.MurinoEffects) {
      window.MurinoEffects.drawArmyBarracksBackdrop(ctx, camX, CANVAS_W);
    }
  }

  function drawScaryMurinoBackdrop(zone, camX) {
    if (zone.interior) {
      drawInteriorBackdrop(zone, camX);
      return;
    }
    if (zone.exteriorType === "dorm_yard" && window.MurinoEffects) {
      window.MurinoEffects.drawDormYardBackdrop(ctx, camX, CANVAS_W, zone, sprites);
      return;
    }
    if (zone.exteriorType === "army_base" && window.MurinoEffects) {
      window.MurinoEffects.drawArmyBaseBackdrop(ctx, camX, CANVAS_W, zone, sprites);
      return;
    }
    ctx.fillStyle = "#0e1217";
    ctx.fillRect(0, 0, CANVAS_W, 380);

    const isMyt = zone.facadeType === "mytishchi";
    const fac = isMyt ? sprites.mytishchiFacade : sprites.facade;
    if (fac.complete && fac.naturalWidth > 0) {
      // Exact seam-to-seam wall span so no windows are ever sliced at tile boundaries
      const wallSrcX = isMyt ? 567 : 561;
      const wallSrcW = isMyt ? 294 : 743;
      const wallDrawW = Math.round(wallSrcW * FACADE_SCALE);
      let flip = false;
      let panelIdx = 0;
      for (let wx = 0; wx < zone.width; wx += wallDrawW) {
        const sx = wx - camX;
        if (sx + wallDrawW >= -10 && sx <= CANVAS_W + 10) {
          ctx.save();
          if (flip) {
            ctx.translate(sx + wallDrawW, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(fac, wallSrcX, 0, wallSrcW, 768, 0, 0, wallDrawW + 1, FACADE_DRAW_H);
          } else {
            ctx.drawImage(fac, wallSrcX, 0, wallSrcW, 768, sx, 0, wallDrawW + 1, FACADE_DRAW_H);
          }
          ctx.restore();
          // Crisp vertical concrete panel seam & occasional drainpipe hiding tile boundary
          ctx.fillStyle = "rgba(8, 10, 14, 0.72)";
          ctx.fillRect(sx - 1, 0, 3, FACADE_DRAW_H);
          if (panelIdx % 2 === 1) {
            ctx.fillStyle = "#1f2937";
            ctx.fillRect(sx + 4, 0, 7, FACADE_DRAW_H - 8);
            ctx.fillStyle = "#334155";
            ctx.fillRect(sx + 5, 0, 2, FACADE_DRAW_H - 8);
          }
        }
        flip = !flip;
        panelIdx += 1;
      }

      // Winter snowdrifts along the building foundation
      ctx.fillStyle = "rgba(203, 213, 225, 0.24)";
      const snowStep = 140;
      const snowStart = Math.floor(camX / snowStep) * snowStep;
      for (let swx = snowStart; swx <= camX + CANVAS_W + snowStep; swx += snowStep) {
        const srx = swx - camX;
        ctx.beginPath();
        ctx.ellipse(srx + 42, FACADE_DRAW_H - 2, 54, 7, 0, Math.PI, Math.PI * 2);
        ctx.fill();
      }

      // Draw entrances cropped strictly from panel seam to panel seam (never slicing adjacent wall windows!)
      const entSrcX = isMyt ? 296 : 327;
      const entSrcW = isMyt ? 271 : 234;
      const entDoorOffset = Math.round((429 - entSrcX) * FACADE_SCALE);
      const entDrawW = Math.round(entSrcW * FACADE_SCALE);
      for (const ent of zone.entrances) {
        const drawX = Math.round(ent.x - entDoorOffset - camX);
        if (drawX + entDrawW < -20 || drawX > CANVAS_W + 20) continue;
        ctx.drawImage(fac, entSrcX, 0, entSrcW, 768, drawX, 0, entDrawW, FACADE_DRAW_H);
        // Clean vertical joint seams framing the entrance shaft
        ctx.fillStyle = "rgba(8, 10, 14, 0.8)";
        ctx.fillRect(drawX - 1, 0, 3, FACADE_DRAW_H);
        ctx.fillRect(drawX + entDrawW - 2, 0, 3, FACADE_DRAW_H);

        const entScreenX = ent.x - camX;
        ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
        ctx.fillRect(entScreenX - 48, 206, 96, 22);
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(entScreenX - 48, 206, 96, 22);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 12px Courier New";
        ctx.textAlign = "center";
        ctx.fillText(ent.label, entScreenX, 221);

        ctx.fillStyle = "rgba(95, 16, 16, 0.92)";
        ctx.fillRect(entScreenX + 54, 245, 74, 20);
        ctx.fillStyle = "#fecaca";
        ctx.font = "bold 11px Courier New";
        ctx.fillText(ent.floorSign, entScreenX + 91, 259);
      }
    }

    // Draw photorealistic Shops in shops_plaza ("EblanShop" & Neon "Все от Фога")
    for (const shop of zone.shops) {
      const sx = shop.x - camX;
      if (sx < -420 || sx > CANVAS_W + 420) continue;
      const t = performance.now() * 0.001;

      if (shop.type === "eblan") {
        const sw = 540, sh = 230;
        const dx = sx - sw / 2, dy = 376 - sh;
        if (sprites.shopEblan.complete && sprites.shopEblan.naturalWidth > 0) {
          ctx.drawImage(sprites.shopEblan, dx, dy, sw, sh);
        }
        // Subtle animated neon flicker & warm interior doorway spill onto wet sidewalk
        const flick = Math.sin(t * 14) > 0.92 ? 0.45 : 1.0;
        const doorSpill = ctx.createRadialGradient(sx - 115, 385, 8, sx - 115, 395, 130);
        doorSpill.addColorStop(0, `rgba(255, 185, 105, ${0.26 * flick})`);
        doorSpill.addColorStop(1, "rgba(255, 185, 105, 0)");
        ctx.fillStyle = doorSpill;
        ctx.fillRect(sx - 245, 355, 260, 95);
      } else if (shop.type === "fog") {
        const sw = 560, sh = 240;
        const dx = sx - sw / 2, dy = 376 - sh;
        if (sprites.shopFog.complete && sprites.shopFog.naturalWidth > 0) {
          ctx.drawImage(sprites.shopFog, dx, dy, sw, sh);
        }
        // Animated eerie crimson neon aura spilling onto wet asphalt
        const pulse = 0.72 + Math.sin(t * 5) * 0.28;
        const fogSpill = ctx.createRadialGradient(sx - 140, 388, 12, sx - 140, 402, 165);
        fogSpill.addColorStop(0, `rgba(239, 68, 68, ${0.28 * pulse})`);
        fogSpill.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = fogSpill;
        ctx.fillRect(sx - 305, 355, 330, 115);

        // Prompt when player approaches "Все от Фога"
        if (Math.abs(state.player.x - shop.x) < 260) {
          ctx.save();
          ctx.font = "bold 13px Courier New";
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
          ctx.fillRect(sx - 115, dy - 32, 230, 24);
          ctx.strokeStyle = "#ef4444";
          ctx.strokeRect(sx - 115, dy - 32, 230, 24);
          ctx.fillStyle = "#fecaca";
          ctx.fillText("ПОЧТИ ВСЁ • СКОРО", sx, dy - 16);
          ctx.restore();
        }
      }
    }

    if (zone.arch) {
      const archImg = sprites.archGate;
      const archSrcX = 590;
      const archSrcW = 298;
      const archDrawW = Math.round(archSrcW * FACADE_SCALE);
      const archOffset = Math.round((760 - archSrcX) * FACADE_SCALE);
      const drawX = Math.round(zone.arch.x - archOffset - camX);
      if (drawX + archDrawW >= -20 && drawX <= CANVAS_W + 20) {
        if (archImg.complete && archImg.naturalWidth > 0) {
          ctx.drawImage(archImg, archSrcX, 0, archSrcW, archImg.naturalHeight, drawX, 0, archDrawW, FACADE_DRAW_H);
        }
        ctx.fillStyle = "rgba(8, 10, 14, 0.82)";
        ctx.fillRect(drawX - 1, 0, 3, FACADE_DRAW_H);
        ctx.fillRect(drawX + archDrawW - 2, 0, 3, FACADE_DRAW_H);
        const ax = zone.arch.x - camX;
        ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
        ctx.fillRect(ax - 62, 182, 124, 21);
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ax - 62, 182, 124, 21);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 12px Courier New";
        ctx.textAlign = "center";
        ctx.fillText(zone.arch.label || "АРКА ВО ДВОР", ax, 197);
      }
    }

    if (zone.arenaDoor) {
      const dImg = sprites.litArenaDoor;
      const dSrcX = 327;
      const dSrcW = 234;
      const dDrawW = Math.round(dSrcW * FACADE_SCALE);
      const dOffset = Math.round((429 - dSrcX) * FACADE_SCALE);
      const drawX = Math.round(zone.arenaDoor.x - dOffset - camX);
      if (drawX + dDrawW >= -20 && drawX <= CANVAS_W + 20) {
        if (dImg.complete && dImg.naturalWidth > 0) {
          ctx.drawImage(dImg, dSrcX, 0, dSrcW, dImg.naturalHeight, drawX, 0, dDrawW, FACADE_DRAW_H);
        }
        ctx.fillStyle = "rgba(8, 10, 14, 0.82)";
        ctx.fillRect(drawX - 1, 0, 3, FACADE_DRAW_H);
        ctx.fillRect(drawX + dDrawW - 2, 0, 3, FACADE_DRAW_H);
        const ax = zone.arenaDoor.x - camX;
        const pulse = 0.72 + Math.sin(performance.now() * 0.004) * 0.28;
        const aura = ctx.createRadialGradient(ax, 345, 10, ax, 355, 120);
        aura.addColorStop(0, `rgba(16, 185, 129, ${0.32 * pulse})`);
        aura.addColorStop(1, "rgba(16, 185, 129, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(ax - 120, 260, 240, 140);
      }
    }

    if (zone.playground) {
      if (window.MurinoEffects) {
        window.MurinoEffects.drawDetailedPlayground(ctx, camX, CANVAS_W);
      }
    }

    if (zone.hasFogMonster) {
      const fx = 2360 - camX;
      if (fx > -200 && fx < CANVAS_W + 200) {
        const pulse = 0.5 + Math.sin(performance.now() * 0.003) * 0.3;
        ctx.save();
        ctx.globalAlpha = 0.35 * pulse;
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.ellipse(fx, 290, 56, 110, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.85 * pulse;
        ctx.fillStyle = "#fef2f2";
        ctx.beginPath();
        ctx.arc(fx - 15, 240, 4, 0, Math.PI * 2);
        ctx.arc(fx + 15, 240, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawTexturedGround(zone, camX) {
    if (zone.interior === "eblan_shop" || zone.interior === "lit_arena") return;
    if (zone.interior) {
      ctx.fillStyle =
        zone.interior === "entrance"
          ? "#262c30"
          : zone.interior === "dorm_interior"
          ? "#283431"
          : zone.interior === "army_barracks"
          ? "#2c2419"
          : "#30231b";
      ctx.fillRect(0, 360, CANVAS_W, 360);
      ctx.strokeStyle =
        zone.interior === "entrance" || zone.interior === "dorm_interior"
          ? "rgba(15, 23, 42, 0.45)"
          : "rgba(20, 12, 8, 0.45)";
      ctx.lineWidth = 1.5;
      const step = zone.interior === "entrance" ? 80 : 64;
      for (let gx = 0; gx < CANVAS_W; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 360);
        ctx.lineTo(gx, 720);
        ctx.stroke();
      }
      for (let gy = 360; gy < 720; gy += 45) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CANVAS_W, gy);
        ctx.stroke();
      }
      return;
    }

    const tileW = asphaltTile.width;
    const startIdx = Math.floor(camX / tileW);
    const endIdx = Math.ceil((camX + CANVAS_W) / tileW);
    for (let i = startIdx; i <= endIdx; i++) {
      ctx.drawImage(asphaltTile, Math.round(i * tileW - camX), 360);
    }

    const seamGrad = ctx.createLinearGradient(0, 355, 0, 392);
    seamGrad.addColorStop(0, "rgba(6, 7, 9, 0.85)");
    seamGrad.addColorStop(1, "rgba(6, 7, 9, 0)");
    ctx.fillStyle = seamGrad;
    ctx.fillRect(0, 355, CANVAS_W, 37);

    if (state.dog && state.dog.hp > 0 && state.dog.koTimer <= 0 && zone.entrances.length > 0) {
      const ent = zone.entrances[state.dog.entranceIdx];
      const sx = ent.x - camX;
      if (sx > -340 && sx < CANVAS_W + 340) {
        const g = ctx.createRadialGradient(sx, 435, 30, sx, 435, 260);
        g.addColorStop(0, "rgba(185, 28, 28, 0.14)");
        g.addColorStop(1, "rgba(185, 28, 28, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx - 260, 360, 520, 240);
      }
    }

    ctx.fillStyle = "#161a20";
    ctx.fillRect(0, 692, CANVAS_W, 28);

    const pulse = 0.65 + Math.sin(performance.now() * 0.005) * 0.35;
    for (const ex of zone.exits) {
      const sx = ex.x - camX;
      if (sx + ex.w < 0 || sx > CANVAS_W) continue;
      if (ex.requiresBoss && !state.litBossDefeated) {
        ctx.fillStyle = "rgba(148, 163, 184, 0.55)";
        ctx.font = "bold 12px Courier New";
        ctx.textAlign = "center";
        ctx.fillText("🔒 БОСС", sx + ex.w / 2, ex.y + ex.h / 2);
        continue;
      }
      const grad = ctx.createLinearGradient(
        ex.x === 0 ? sx : sx + ex.w, 0,
        ex.x === 0 ? sx + ex.w : sx, 0
      );
      grad.addColorStop(0, `rgba(163, 230, 53, ${0.28 * pulse})`);
      grad.addColorStop(1, "rgba(163, 230, 53, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(sx, ex.y, ex.w, ex.h);

      ctx.fillStyle = `rgba(217, 249, 157, ${0.9 * pulse})`;
      ctx.font = "bold 16px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(ex.label, sx + ex.w / 2, ex.y + ex.h / 2);
    }
  }

  function drawHorrorStreetLamps(zone, camX) {
    const t = performance.now() * 0.001;
    for (let i = 0; i < zone.lamps.length; i++) {
      const sx = zone.lamps[i] - camX;
      if (sx < -220 || sx > CANVAS_W + 220) continue;
      const flicker = (i % 2 === 1 && Math.sin(t * 19 + i) > 0.88) ? 0.3 : 1.0;
      if (window.MurinoEffects) {
        window.MurinoEffects.drawDetailedLamp(ctx, sx, i, flicker, t);
      } else {
        const light = ctx.createRadialGradient(sx, 450, 10, sx, 450, 210);
        light.addColorStop(0, `rgba(245, 158, 66, ${0.24 * flicker})`);
        light.addColorStop(1, "rgba(180, 100, 35, 0)");
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.ellipse(sx, 455, 210, 130, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawPriora(pr, camX) {
    const sx = pr.x - camX;
    if (sx < -420 || sx > CANVAS_W + 420) return;

    const bass = state.bassLevel;
    const shakeX = (Math.random() - 0.5) * bass * 10;
    const shakeY = -Math.abs(Math.sin(performance.now() * 0.04)) * bass * 11;
    const scalePump = 1 + bass * 0.035;

    // Bass shockwave ring around Priora!
    if (bass > 0.25) {
      ctx.strokeStyle = `rgba(236, 72, 153, ${bass * 0.45})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(sx, pr.y + 8, 185 + bass * 42, 34 + bass * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Shadow under Priora
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.beginPath();
    ctx.ellipse(sx, pr.y + 12, 182, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = sprites.priora;
    const drawH = 122;
    const drawW = img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 420;
    ctx.save();
    ctx.translate(sx + shakeX, pr.y - drawH / 2 + 12 + shakeY);
    ctx.scale(scalePump, scalePump);
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();
  }

  // Rotate PM / AK / Hammer cleanly 360° (gun_pm.png & gun_ak.png point LEFT by default!)
  function drawRotatedGun(weapon, pivotX, pivotY, angle, scaleMul = 1) {
    const gunImg =
      weapon === "ak"
        ? sprites.gunAk
        : weapon === "pm"
        ? sprites.gunPm
        : sprites.hammer;
    if (!gunImg || !gunImg.complete || gunImg.naturalWidth <= 0) return;
    const gw = (weapon === "ak" ? 72 : weapon === "hammer" ? 50 : 44) * scaleMul;
    const gh = (weapon === "ak" ? 38 : weapon === "hammer" ? 46 : 34) * scaleMul;

    ctx.save();
    ctx.translate(pivotX, pivotY);
    if (weapon === "hammer") {
      if (Math.cos(angle) >= 0) ctx.scale(-1, 1);
      ctx.drawImage(gunImg, -gw / 2, -gh / 2, gw, gh);
    } else if (Math.cos(angle) >= 0) {
      ctx.rotate(angle);
      ctx.scale(-1, 1);
      ctx.drawImage(gunImg, -gw * 0.55, -gh * 0.45, gw, gh);
    } else {
      ctx.rotate(angle - Math.PI);
      ctx.drawImage(gunImg, -gw * 0.55, -gh * 0.45, gw, gh);
    }
    ctx.restore();
  }

  function drawDancingGuy(guy, camX) {
    if (guy.hp <= 0 && guy.koTimer <= 0) return;
    const sx = guy.x - camX;
    if (sx < -150 || sx > CANVAS_W + 150) return;

    // Jump-only animation (no drawn arms or legs!)
    const speed = guy.aggro ? 0.014 : 0.009;
    const t = performance.now() * speed + guy.idx * 2.1;
    const jumpH = Math.abs(Math.sin(t)) * (guy.aggro ? 24 : 18 + state.bassLevel * 14);
    const tilt = Math.sin(t * 0.5) * 0.07;
    const shakeX = guy.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;

    // Ground shadow shrinks as guy jumps up
    const shScale = Math.max(0.55, 1 - jumpH / 65);
    ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
    ctx.beginPath();
    ctx.ellipse(sx, guy.y + 2, 32 * shScale, 9 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = sprites.guys[guy.idx];
    const bustH = 92;
    const bustW = img && img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * bustH : 90;

    ctx.save();
    ctx.translate(sx + shakeX, guy.y - bustH / 2 - jumpH);
    if (guy.koTimer > 0) {
      ctx.rotate(guy.koAngle);
      ctx.globalAlpha = Math.max(0, guy.koTimer / 0.65);
    } else {
      ctx.rotate(tilt);
    }

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -bustW / 2, -bustH / 2, bustW, bustH);
    }

    if (guy.hitFlash > 0) {
      ctx.fillStyle = "rgba(239, 68, 68, 0.5)";
      ctx.fillRect(-bustW / 2, -bustH / 2, bustW, bustH);
    }
    ctx.restore();

    // Draw equipped weapon rotated toward Mellstroy (or resting angle)!
    if (guy.weapon && guy.koTimer <= 0) {
      const aimAngle = typeof guy.aimAngle === "number" ? guy.aimAngle : 0;
      const pivotX = sx + shakeX + (Math.cos(aimAngle) >= 0 ? 18 : -18);
      const pivotY = guy.y - 46 - jumpH;
      drawRotatedGun(guy.weapon, pivotX, pivotY, aimAngle, 0.94);
    }

    if (guy.hp < guy.maxHp && guy.hp > 0) {
      const barW = 54;
      ctx.fillStyle = "#090b0f";
      ctx.fillRect(sx - barW / 2, guy.y - bustH - jumpH - 14, barW, 7);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(sx - barW / 2 + 1, guy.y - bustH - jumpH - 13, ((barW - 2) * guy.hp) / guy.maxHp, 5);
    }
  }

  function drawSingleBabka(babka, px, py) {
    const img = sprites.babkas[babka.bType];
    const isEntering = babka.walkState === "entering";
    const shakeX = babka.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
    const shakeY = babka.shakeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
    const drawPx = px + (isEntering ? 0 : babka.koOffsetX) + shakeX;
    const drawPy = py + (isEntering ? 0 : babka.koOffsetY) + shakeY;

    const drawH = 76;
    const drawW = img && img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 64;

    if (isEntering) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(drawPx, drawPy + 2, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const walkBob = isEntering ? Math.abs(Math.sin(babka.walkPhase || 0)) * 5 : 0;
    const walkTilt = isEntering ? Math.sin(babka.walkPhase || 0) * 0.06 : 0;

    ctx.save();
    if (isEntering) {
      ctx.globalAlpha = Math.max(0.05, Math.min(1, babka.walkAlpha != null ? babka.walkAlpha : 1));
    }
    ctx.translate(drawPx, drawPy - drawH / 2 - walkBob);
    if (babka.koTimer > 0) {
      ctx.rotate(babka.koAngle);
      ctx.globalAlpha = Math.max(0, babka.koTimer / 0.65);
    } else if (isEntering) {
      ctx.rotate(walkTilt);
      if (babka.walkFacingX < 0) ctx.scale(-1, 1);
    }
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    if (babka.hitFlash > 0) {
      ctx.fillStyle = "rgba(220, 38, 38, 0.55)";
      ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();

    if (babka.hp > 0 && babka.hp < babka.maxHp) {
      const barW = 46;
      ctx.fillStyle = "#090b0f";
      ctx.fillRect(drawPx - barW / 2, drawPy - drawH - 12 - walkBob, barW, 7);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(drawPx - barW / 2 + 1, drawPy - drawH - 11 - walkBob, ((barW - 2) * babka.hp) / babka.maxHp, 5);
    }

    if (babka.bubbleTimer > 0 && babka.bubbleText) {
      ctx.save();
      ctx.font = "bold 13px Courier New";
      const tw = ctx.measureText(babka.bubbleText).width;
      const bwBox = tw + 16;
      const bxBox = drawPx - bwBox / 2;
      const byBox = drawPy - drawH - 42 - walkBob;
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(bxBox, byBox, bwBox, 24);
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.strokeRect(bxBox, byBox, bwBox, 24);
      ctx.fillStyle = "#000000";
      ctx.textAlign = "center";
      ctx.fillText(babka.bubbleText, drawPx, byBox + 16);
      ctx.restore();
    }
  }

  function drawBenchAndBabkas(bench, camX) {
    const bx = bench.x - camX;
    if (bx < -220 || bx > CANVAS_W + 220) return;

    const by = bench.y;
    const bw = bench.w;
    const drawSeated = () => {
      for (const babka of bench.occupants) {
        if (babka.walkState === "entering") continue;
        if (babka.hp <= 0 && babka.koTimer <= 0) continue;
        drawSingleBabka(babka, bx + babka.offsetX, by - 5);
      }
    };

    if (window.MurinoEffects && window.MurinoEffects.drawDetailedBench) {
      window.MurinoEffects.drawDetailedBench(ctx, bx, by, bw, drawSeated);
      return;
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(bx, by + 10, bw * 0.54, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2e1f14";
    ctx.fillRect(bx - bw / 2, by - 54, bw, 11);
    ctx.fillRect(bx - bw / 2, by - 39, bw, 11);
    ctx.strokeStyle = "#160e08";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx - bw / 2, by - 54, bw, 11);
    ctx.strokeRect(bx - bw / 2, by - 39, bw, 11);
    ctx.fillStyle = "rgba(203, 213, 225, 0.35)";
    ctx.fillRect(bx - bw / 2 + 2, by - 55, bw - 4, 3);

    drawSeated();

    ctx.fillStyle = "#422c1d";
    ctx.fillRect(bx - bw / 2 - 4, by - 12, bw + 8, 14);
    ctx.strokeStyle = "#160e08";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx - bw / 2 - 4, by - 12, bw + 8, 14);

    ctx.fillStyle = "#0f1318";
    ctx.fillRect(bx - bw / 2 + 4, by + 2, 7, 13);
    ctx.fillRect(bx + bw / 2 - 11, by + 2, 7, 13);
    ctx.fillRect(bx - bw / 2 - 5, by - 26, 6, 22);
    ctx.fillRect(bx + bw / 2 - 1, by - 26, 6, 22);
  }

  function drawWizardNpc(w, camX) {
    const sx = w.x - camX;
    if (sx < -160 || sx > CANVAS_W + 160) return;

    const bob = Math.sin(performance.now() * 0.004) * 3;
    const pulse = 0.65 + Math.sin(performance.now() * 0.005) * 0.35;

    // Magic purple aura under wizard grandpa
    const aura = ctx.createRadialGradient(sx, w.y + 4, 8, sx, w.y + 4, 64);
    aura.addColorStop(0, `rgba(168, 85, 247, ${0.42 * pulse})`);
    aura.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(sx, w.y + 6, 54, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(sx, w.y + 6, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = sprites.dedWizard;
    const drawH = 112;
    const drawW = img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 112;
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, sx - drawW / 2, w.y - drawH + 8 + bob, drawW, drawH);
    }

    ctx.save();
    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";
    const tag = state.bratvaOwned ? "ДЕД-МАГ • СКИЛЛ ✓" : "ДЕД-МАГ • 200 $F";
    ctx.fillStyle = "rgba(24, 10, 42, 0.9)";
    ctx.fillRect(sx - 68, w.y - drawH - 22 + bob, 136, 20);
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 68, w.y - drawH - 22 + bob, 136, 20);
    ctx.fillStyle = "#f3e8ff";
    ctx.fillText(tag, sx, w.y - drawH - 8 + bob);
    ctx.restore();
  }

  function drawBratvaCompanion(b, camX) {
    const sx = b.x - camX;
    if (sx < -140 || sx > CANVAS_W + 140) return;

    const jumpH = Math.abs(Math.sin(b.jumpPhase)) * 12;
    const shScale = Math.max(0.6, 1 - jumpH / 40);
    ctx.fillStyle = "rgba(88, 28, 135, 0.45)";
    ctx.beginPath();
    ctx.ellipse(sx, b.y + 4, 30 * shScale, 9 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = sprites.bratva[b.idx];
    const drawH = 88;
    const drawW = img && img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 74;

    ctx.save();
    ctx.translate(sx, b.y - drawH / 2 - jumpH);
    if (b.attackFlash > 0) ctx.rotate(b.facingX * 0.25);
    if (b.facingX < 0) ctx.scale(-1, 1);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();

    // Remaining summon duration bar
    const barW = 46;
    ctx.fillStyle = "#090b0f";
    ctx.fillRect(sx - barW / 2, b.y - drawH - 18 - jumpH, barW, 5);
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(sx - barW / 2 + 1, b.y - drawH - 17 - jumpH, ((barW - 2) * b.life) / b.maxLife, 3);
  }

  function drawMangoPuddles(camX) {
    for (const mp of state.mangoPuddles) {
      const sx = mp.x - camX;
      if (sx < -220 || sx > CANVAS_W + 220) continue;
      const fadeOut = mp.age > mp.maxAge - 1.0 ? Math.max(0, mp.maxAge - mp.age) : 1;
      const appear = Math.min(1, mp.age * 5);
      const fMeta = window.MurinoEffects
        ? window.MurinoEffects.getFlavorMeta(mp.flavor || "mango")
        : { glow: "rgba(245, 158, 11, 0.24)" };
      ctx.save();
      ctx.globalAlpha = fadeOut * 0.92;
      ctx.fillStyle = fMeta.glow;
      ctx.beginPath();
      ctx.ellipse(sx, mp.y + 4, mp.rx * 1.15 * appear, mp.ry * 1.15 * appear, 0, 0, Math.PI * 2);
      ctx.fill();
      const img = window.MurinoEffects
        ? window.MurinoEffects.getTintedPuddle(sprites.mangoPuddle, mp.flavor || "mango")
        : sprites.mangoPuddle;
      if (img && (img instanceof HTMLCanvasElement || (img.complete && img.naturalWidth > 0))) {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const w = mp.rx * 2.15 * appear;
        const h = (ih / iw) * w * 0.72;
        ctx.drawImage(img, sx - w / 2, mp.y - h * 0.52, w, h);
      }
      ctx.restore();
    }
  }

  function drawLitBoss(camX) {
    const boss = state.litBoss;
    if (!boss || (boss.hp <= 0 && boss.koTimer <= 0)) return;
    const sx = boss.x - camX;
    if (sx < -260 || sx > CANVAS_W + 260) return;

    const now = performance.now();
    const pulse = 0.65 + Math.sin(now * 0.006) * 0.35;
    const auraRadius = boss.phase === 2 ? 128 : 114;
    const aura = ctx.createRadialGradient(sx, boss.y + 4, 14, sx, boss.y + 4, auraRadius);
    const isP2Visual =
      boss.phase === 2 && (boss.stage !== "phase2_trans" || boss.stageTimer >= 0.65);
    const auraRgb =
      boss.attackType === "granat_bomb"
        ? "239, 68, 68"
        : boss.attackType === "mango_splash"
        ? "245, 158, 11"
        : boss.angryTimer > 0
        ? "220, 38, 38"
        : isP2Visual
        ? "16, 185, 129"
        : "52, 211, 153";
    aura.addColorStop(
      0,
      `rgba(${auraRgb}, ${(isP2Visual ? 0.64 : 0.42) * pulse})`
    );
    aura.addColorStop(1, `rgba(${auraRgb}, 0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(sx, boss.y + 4, 92, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    if (boss.hp > 0 && boss.koTimer <= 0 && boss.stage === "fight") {
      ctx.save();
      ctx.strokeStyle = `rgba(${auraRgb}, ${0.42 * pulse})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(sx, boss.y + 4, 68 + pulse * 18, 17 + pulse * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (boss.stage === "video" && sprites.litvinIntroSheet.complete && sprites.litvinIntroSheet.naturalWidth > 0) {
      const fIdx = Math.min(
        INTRO_FRAMES - 1,
        Math.max(0, Math.floor((boss.videoTimer / INTRO_DUR) * INTRO_FRAMES))
      );
      const col = fIdx % INTRO_COLS;
      const row = Math.floor(fIdx / INTRO_COLS);
      const drawH = 192;
      const drawW = (INTRO_FW / INTRO_FH) * drawH;
      ctx.save();
      ctx.translate(sx, boss.y - drawH / 2 + 8);
      ctx.drawImage(
        sprites.litvinIntroSheet,
        col * INTRO_FW, row * INTRO_FH, INTRO_FW, INTRO_FH,
        -drawW / 2, -drawH / 2, drawW, drawH
      );
      ctx.restore();
    } else {
      let img = sprites.litvinP1;
      if (isP2Visual) {
        if (boss.angryTimer > 0) img = sprites.litvinAngry;
        else if (boss.attackActiveTimer > 0 || boss.attackType) img = sprites.litvinFinger;
        else img = sprites.litvinKing;
      }

      const drawH = isP2Visual ? 174 : 158;
      const drawW = img && img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 185;
      const bob = boss.koTimer > 0 ? 0 : Math.abs(Math.sin(now * 0.005)) * 6;
      const shakeX = boss.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
      const atkScale = boss.attackActiveTimer > 0 ? 1 + Math.sin(now * 0.03) * 0.045 : 1;
      const squashX = boss.hitFlash > 0 ? 1.07 : atkScale;
      const squashY = boss.hitFlash > 0 ? 0.94 : (2 - atkScale);

      ctx.save();
      ctx.translate(sx + shakeX, boss.y - drawH / 2 + 8 - bob);
      ctx.scale(squashX, squashY);
      if (boss.koTimer > 0) {
        ctx.rotate(boss.koAngle);
        ctx.globalAlpha = Math.max(0, boss.koTimer);
      }
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      if (boss.hitFlash > 0) {
        ctx.fillStyle = "rgba(52, 211, 153, 0.42)";
        ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
      }
      ctx.restore();
    }

    // Draw the 7 Lit Energy cans around Litvin (cutscene reveal, spin vortex, and combat)
    if (boss.hp > 0 && boss.koTimer <= 0 && (boss.stage === "cans_reveal" || boss.stage === "cans_spin" || boss.stage === "phase2_trans" || boss.stage === "fight")) {
      if (boss.stage === "cans_reveal") {
        for (let i = 0; i < boss.revealedCount; i++) {
          const cInfo = BOSS_CAN_REVEALS[i];
          const canImg = sprites.cans[cInfo.key];
          const floatY = Math.sin(now * 0.005 + i * 1.1) * 5;
          const cx = sx + cInfo.dx;
          const cy = boss.y + cInfo.dy + floatY;
          const ch = cInfo.key === "original" ? 66 : 56;
          const cw = canImg && canImg.complete && canImg.naturalWidth ? (canImg.naturalWidth / canImg.naturalHeight) * ch : 24;
          const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
          cg.addColorStop(0, "rgba(52, 211, 153, 0.55)");
          cg.addColorStop(1, "rgba(52, 211, 153, 0)");
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.fill();
          if (canImg && canImg.complete && canImg.naturalWidth > 0) {
            ctx.drawImage(canImg, cx - cw / 2, cy - ch / 2, cw, ch);
          }
        }
      } else {
        // 6 flavored cans orbit in a rapid ring around Litvin; Original levitates on top!
        const outerKeys = ["blueberry", "granat", "mango", "cola", "peach", "strawberry"];
        const radX = boss.stage === "cans_spin" ? 132 : 108;
        const radY = boss.stage === "cans_spin" ? 72 : 52;
        const centerY = boss.y - 96;
        for (let i = 0; i < outerKeys.length; i++) {
          const cKey = outerKeys[i];
          const canImg = sprites.cans[cKey];
          const ang = boss.spinAngle + (i * Math.PI * 2) / outerKeys.length;
          const cx = sx + Math.cos(ang) * radX;
          const cy = centerY + Math.sin(ang) * radY;
          const scaleD = 0.86 + (Math.sin(ang) + 1) * 0.12;
          const ch = 48 * scaleD;
          const cw = canImg && canImg.complete && canImg.naturalWidth ? (canImg.naturalWidth / canImg.naturalHeight) * ch : 20;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(Math.sin(ang) * 0.18);
          if (canImg && canImg.complete && canImg.naturalWidth > 0) {
            ctx.drawImage(canImg, -cw / 2, -ch / 2, cw, ch);
          }
          ctx.restore();
        }

        // Levitating Original can right above Litvin (turns horizontal for Pure Energy Laser!)
        const origImg = sprites.cans.original;
        const ox = sx;
        const oy = boss.y - 192 + Math.sin(now * 0.007) * 5;
        const laserAng = state.bossLaser ? state.bossLaser.angle : 0;
        const rotAng = boss.origTilt * (laserAng + Math.PI / 2);
        const og = ctx.createRadialGradient(ox, oy, 4, ox, oy, 38);
        og.addColorStop(0, "rgba(110, 231, 183, 0.7)");
        og.addColorStop(1, "rgba(16, 185, 129, 0)");
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(ox, oy, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(rotAng);
        const oh = 64;
        const ow = origImg && origImg.complete && origImg.naturalWidth ? (origImg.naturalWidth / origImg.naturalHeight) * oh : 25;
        if (origImg && origImg.complete && origImg.naturalWidth > 0) {
          ctx.drawImage(origImg, -ow / 2, -oh / 2, ow, oh);
        }
        ctx.restore();
      }
    }
  }

  function drawStrayDog(camX) {
    const dog = state.dog;
    if (!dog || (dog.hp <= 0 && dog.koTimer <= 0)) return;
    const sx = dog.x - camX;
    if (sx < -160 || sx > CANVAS_W + 160) return;

    const img = sprites.dog;
    const isEmerging = (dog.spawnTimer || 0) > 0;
    const bob = (dog.aggro || isEmerging) ? Math.abs(Math.sin(dog.runPhase)) * 7 : Math.sin(performance.now() * 0.005) * 1.5;
    const shakeX = dog.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
    const drawH = 74;
    const drawW = img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 90;

    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(sx, dog.y + 4, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (isEmerging) {
      ctx.globalAlpha = Math.max(0.12, Math.min(1, 1.05 - dog.spawnTimer));
    }
    ctx.translate(sx + shakeX, dog.y - drawH / 2 - bob);
    if (dog.koTimer > 0) {
      ctx.rotate(dog.koAngle);
      ctx.globalAlpha = Math.max(0, dog.koTimer / 0.65);
    }
    if (dog.facingX < 0) ctx.scale(-1, 1);
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    if (dog.hitFlash > 0) {
      ctx.fillStyle = "rgba(239, 68, 68, 0.55)";
      ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();

    if ((dog.aggro || dog.hp < dog.maxHp) && dog.hp > 0) {
      const barW = 54;
      ctx.fillStyle = "#090b0f";
      ctx.fillRect(sx - barW / 2, dog.y - drawH - 16, barW, 7);
      ctx.fillStyle = "#f97316";
      ctx.fillRect(sx - barW / 2 + 1, dog.y - drawH - 15, ((barW - 2) * dog.hp) / dog.maxHp, 5);
    }
  }

  function drawDropsAndBullets(camX) {
    // Follar bills
    const billImg = sprites.bill;
    for (const c of state.bills) {
      const sx = c.x - camX;
      if (sx < -60 || sx > CANVAS_W + 60) continue;
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(sx, c.y + 4, 17, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      const cy = c.y - c.z - 10;
      const flutter = Math.sin(c.age * 5 + c.rot) * 0.14;
      ctx.save();
      ctx.translate(sx, cy);
      ctx.rotate(c.rot + flutter);
      const bw = 42, bh = 21;
      if (billImg.complete && billImg.naturalWidth > 0) {
        ctx.drawImage(billImg, -bw / 2, -bh / 2, bw, bh);
      }
      ctx.restore();
    }

    // Dropped weapons (PM / AK / Hammer)
    for (const wd of state.weaponDrops) {
      const sx = wd.x - camX;
      if (sx < -60 || sx > CANVAS_W + 60) continue;
      const hover = Math.sin(wd.age * 5) * 4;
      const gunImg =
        wd.type === "ak"
          ? sprites.gunAk
          : wd.type === "pm"
          ? sprites.gunPm
          : sprites.hammer;
      const gw = wd.type === "ak" ? 72 : wd.type === "hammer" ? 50 : 46;
      const gh = wd.type === "ak" ? 38 : wd.type === "hammer" ? 46 : 34;

      ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
      ctx.beginPath();
      ctx.ellipse(sx, wd.y + 4, 30, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      if (gunImg.complete && gunImg.naturalWidth > 0) {
        ctx.drawImage(gunImg, sx - gw / 2, wd.y - gh - 4 + hover, gw, gh);
      }
    }

    // Granat bombs & 1.0s fuse blast radius warning
    for (const g of state.bossGrenades) {
      const gx = g.x - camX;
      const gtx = g.targetX - camX;
      const pulse = g.landed ? 0.5 + Math.sin((1 - g.fuse) * 28) * 0.35 : 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(239, 68, 68, ${Math.min(1, 0.45 + pulse)})`;
      ctx.fillStyle = `rgba(239, 68, 68, ${g.landed ? 0.16 + (1 - g.fuse) * 0.18 : 0.1})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(gtx, g.targetY, 128, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (g.landed) {
        ctx.strokeStyle = "#fca5a5";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(gtx, g.targetY, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, g.fuse));
        ctx.stroke();
      }

      const gImg = sprites.cans.granat;
      const gy = g.y - g.z;
      ctx.translate(gx, gy - 16);
      ctx.rotate(g.landed ? Math.sin(performance.now() * 0.04) * 0.15 : performance.now() * 0.014);
      const gh = 48;
      const gw = gImg && gImg.complete && gImg.naturalWidth ? (gImg.naturalWidth / gImg.naturalHeight) * gh : 20;
      if (gImg && gImg.complete && gImg.naturalWidth > 0) {
        ctx.drawImage(gImg, -gw / 2, -gh / 2, gw, gh);
      }
      ctx.restore();
    }

    // Pure Energy Laser sweeping beam from the horizontal Original can
    if (state.bossLaser) {
      const lz = state.bossLaser;
      const lx = lz.x - camX;
      const ly = lz.y;
      const mx = lx + Math.cos(lz.angle) * 24;
      const my = ly + Math.sin(lz.angle) * 24;
      const endX = mx + Math.cos(lz.angle) * 1600;
      const endY = my + Math.sin(lz.angle) * 1600;
      ctx.save();
      if (lz.charging) {
        const chProg = Math.min(1, lz.timer / Math.max(0.05, lz.chargeDur));
        ctx.strokeStyle = `rgba(110, 231, 183, ${0.35 + chProg * 0.55})`;
        ctx.setLineDash([12, 10]);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(167, 243, 208, 0.9)";
        ctx.beginPath();
        ctx.arc(mx, my, 8 + chProg * 16, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(16, 185, 129, 0.35)";
        ctx.lineWidth = 46;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        ctx.strokeStyle = "#ecfdf5";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Carbonated energy arcs & rushing bubbles along the laser beam!
        const tNow = performance.now() * 0.015;
        const ux = Math.cos(lz.angle);
        const uy = Math.sin(lz.angle);
        const pxVec = -uy;
        const pyVec = ux;
        ctx.strokeStyle = "rgba(167, 243, 208, 0.85)";
        ctx.lineWidth = 2.5;
        for (const phaseMul of [1, -1]) {
          ctx.beginPath();
          for (let d = 0; d <= 900; d += 36) {
            const amp = Math.sin(d * 0.035 - tNow * 1.4) * 14 * phaseMul;
            const wx = mx + ux * d + pxVec * amp;
            const wy = my + uy * d + pyVec * amp;
            if (d === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
        }
        ctx.fillStyle = "#d1fae5";
        for (let bIdx = 0; bIdx < 12; bIdx++) {
          const dist = ((tNow * 42 + bIdx * 85) % 920);
          const jitter = Math.sin(bIdx * 2.1 + tNow * 0.5) * 12;
          ctx.beginPath();
          ctx.arc(mx + ux * dist + pxVec * jitter, my + uy * dist + pyVec * jitter, 3.2 + (bIdx % 3), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#ecfdf5";
        ctx.beginPath();
        ctx.arc(mx, my, 18 + Math.sin(performance.now() * 0.04) * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Bullets, Thrown Lit Energy Cans & Colorful Soda Globs
    for (const b of state.bullets) {
      const sx = b.x - camX;
      if (b.canKey && sprites.cans[b.canKey]) {
        const cImg = sprites.cans[b.canKey];
        const ch = 42;
        const cw = cImg.complete && cImg.naturalWidth ? (cImg.naturalWidth / cImg.naturalHeight) * ch : 18;
        ctx.save();
        ctx.translate(sx, b.y);
        ctx.rotate(b.rot || 0);
        if (cImg.complete && cImg.naturalWidth > 0) {
          ctx.drawImage(cImg, -cw / 2, -ch / 2, cw, ch);
        }
        ctx.restore();
      } else if (b.kind === "mango_glob") {
        const fMeta = window.MurinoEffects
          ? window.MurinoEffects.getFlavorMeta(b.flavor || "mango")
          : { light: "#fef08a", color: "#f59e0b", glow: "rgba(245, 158, 11, 0)" };
        ctx.save();
        const og = ctx.createRadialGradient(sx, b.y, 3, sx, b.y, 20);
        og.addColorStop(0, fMeta.light);
        og.addColorStop(0.55, fMeta.color);
        og.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(sx, b.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const speed = Math.hypot(b.vx, b.vy) || 1;
        const tx = sx - (b.vx / speed) * 22;
        const ty = b.y - (b.vy / speed) * 22;
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.lineCap = "round";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(sx, b.y);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(sx, b.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawRemotePlayer(rp, camX) {
    const sx = rp.x - camX;
    if (sx < -160 || sx > CANVAS_W + 160) return;
    const sy = rp.y;

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (rp.attackTimer > 0 && sprites.mellPunch.complete && sprites.mellPunch.naturalWidth > 0) {
      const prog = Math.min(0.999, Math.max(0, 1 - rp.attackTimer / 0.46));
      const frameIdx = Math.floor(prog * PUNCH_FRAMES);
      const col = frameIdx % PUNCH_COLS;
      const row = Math.floor(frameIdx / PUNCH_COLS);
      const drawH = 148;
      const drawW = (PUNCH_FW / PUNCH_FH) * drawH;
      ctx.save();
      ctx.translate(sx, sy - drawH / 2);
      if (rp.facingX >= 0) ctx.scale(-1, 1);
      ctx.drawImage(sprites.mellPunch, col * PUNCH_FW, row * PUNCH_FH, PUNCH_FW, PUNCH_FH, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    } else if (rp.isMoving && sprites.mellWalk.complete && sprites.mellWalk.naturalWidth > 0) {
      const frameIdx = Math.floor((rp.walkTime || 0) * 22) % WALK_FRAMES;
      const col = frameIdx % WALK_COLS;
      const row = Math.floor(frameIdx / WALK_COLS);
      const drawH = 148;
      const drawW = (WALK_FW / WALK_FH) * drawH;
      ctx.save();
      ctx.translate(sx, sy - drawH / 2);
      if (rp.facingX < -0.15) ctx.scale(-1, 1);
      ctx.drawImage(sprites.mellWalk, col * WALK_FW, row * WALK_FH, WALK_FW, WALK_FH, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    } else {
      const img = sprites.mellIdle;
      const drawH = 148;
      const drawW = img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 60;
      ctx.save();
      ctx.translate(sx, sy - drawH / 2);
      if (rp.facingX < -0.15) ctx.scale(-1, 1);
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      ctx.restore();
    }

    if (rp.weapon && rp.ammo > 0) {
      const aimAngle = typeof rp.aimAngle === "number" ? rp.aimAngle : 0;
      const pivotX = sx + (Math.cos(aimAngle) >= 0 ? 16 : -16);
      const pivotY = sy - 68;
      drawRotatedGun(rp.weapon, pivotX, pivotY, aimAngle, 1.0);
    }

    // Nickname & HP bar above friend's head
    ctx.save();
    ctx.font = "bold 12px Courier New";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(9, 12, 18, 0.85)";
    ctx.fillRect(sx - 56, sy - 178, 112, 18);
    ctx.fillStyle = rp.color || "#38bdf8";
    ctx.fillText(rp.name || "КЕНТ", sx, sy - 165);
    const barW = 54;
    ctx.fillStyle = "#090b0f";
    ctx.fillRect(sx - barW / 2, sy - 157, barW, 5);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(sx - barW / 2 + 1, sy - 156, ((barW - 2) * Math.max(0, rp.hp || 100)) / (rp.maxHp || 100), 3);
    ctx.restore();
  }

  function drawBucketOnHead(cx, headY) {
    if (state.inv.helmet === "bucket" && sprites.bucket.complete && sprites.bucket.naturalWidth > 0) {
      const bw = 46;
      const bh = 44;
      ctx.save();
      ctx.translate(cx, headY);
      ctx.rotate(Math.PI);
      ctx.drawImage(sprites.bucket, -bw / 2, -bh / 2, bw, bh);
      ctx.restore();
      return;
    }
    if (state.inv.helmet === "helmet") {
      ctx.save();
      ctx.translate(cx, headY - 7);
      // Olive SSh-68 steel dome seated above eyes
      const domeGrad = ctx.createRadialGradient(-4, -8, 2, 0, -2, 18);
      domeGrad.addColorStop(0, "#7c8d52");
      domeGrad.addColorStop(0.55, "#4d5a32");
      domeGrad.addColorStop(1, "#29331a");
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.ellipse(0, -1, 16, 12, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(18, 2);
      ctx.quadraticCurveTo(0, 5, -18, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#1a2210";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Specular gleam
      ctx.strokeStyle = "rgba(217, 249, 157, 0.35)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(-4, -5, 8, Math.PI * 1.15, Math.PI * 1.68);
      ctx.stroke();
      // Faded red star badge on front
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.arc(0, -5, 2.4, 0, Math.PI * 2);
      ctx.fill();
      // Subtle chin strap along jaw edges
      ctx.strokeStyle = "rgba(63, 46, 30, 0.78)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-12, 3);
      ctx.quadraticCurveTo(-9, 18, 0, 21);
      ctx.quadraticCurveTo(9, 18, 12, 3);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawTajikStall(camX) {
    const cx = 980 - camX;
    const tx = 1108 - camX;
    const tImg = sprites.tajikIdle;
    if (tImg.complete && tImg.naturalWidth > 0) {
      const th = 172;
      const tw = (tImg.naturalWidth / tImg.naturalHeight) * th;
      ctx.drawImage(tImg, tx - tw / 2, 196, tw, th);
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(cx, 502, 205, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    const cImg = sprites.cashierCounter;
    if (cImg.complete && cImg.naturalWidth > 0) {
      const sw = 410;
      const sh = (cImg.naturalHeight / cImg.naturalWidth) * sw;
      ctx.drawImage(cImg, cx - sw / 2, 508 - sh, sw, sh);
    }
  }

  function drawSecretPriora(sp, camX) {
    const sx = sp.x - camX;
    if (sx < -420 || sx > CANVAS_W + 420) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.68)";
    ctx.beginPath();
    ctx.ellipse(sx, sp.y + 12, 185, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = sprites.prioraSecret;
    const drawH = 126;
    const drawW = img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 375;

    ctx.save();
    ctx.translate(sx, sp.y - drawH / 2 + 12);
    if (sp.facingX < 0) ctx.scale(-1, 1);
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    if (state.drivingPriora) {
      // Headlight beam forward!
      const beam = ctx.createLinearGradient(drawW / 2 - 10, 0, drawW / 2 + 260, 0);
      beam.addColorStop(0, "rgba(254, 240, 138, 0.5)");
      beam.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(drawW / 2 - 10, 4);
      ctx.lineTo(drawW / 2 + 260, -35);
      ctx.lineTo(drawW / 2 + 260, 58);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (!state.drivingPriora) {
      ctx.save();
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(sx - 92, sp.y - drawH - 22, 184, 22);
      ctx.strokeStyle = state.inv.hasPrioraKey ? "#bef264" : "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx - 92, sp.y - drawH - 22, 184, 22);
      ctx.fillStyle = state.inv.hasPrioraKey ? "#ecfccb" : "#fde68a";
      ctx.fillText(state.inv.hasPrioraKey ? "ТВОЯ ПРИОРА (E)" : "ЗАВЕТНАЯ ПРИОРА 🔒", sx, sp.y - drawH - 7);
      ctx.restore();
    }
  }

  function drawPlayer(camX) {
    if (state.drivingPriora) return;
    const p = state.player;
    const sx = p.x - camX;
    const sy = p.y;

    ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (p.attackTimer > 0 && sprites.mellPunch.complete && sprites.mellPunch.naturalWidth > 0) {
      const prog = Math.min(0.999, Math.max(0, 1 - p.attackTimer / p.attackDuration));
      const frameIdx = Math.floor(prog * PUNCH_FRAMES);
      const col = frameIdx % PUNCH_COLS;
      const row = Math.floor(frameIdx / PUNCH_COLS);
      const drawH = 148;
      const drawW = (PUNCH_FW / PUNCH_FH) * drawH;

      ctx.save();
      ctx.translate(sx, sy - drawH / 2);
      if (p.facingX >= 0) ctx.scale(-1, 1);
      ctx.drawImage(
        sprites.mellPunch,
        col * PUNCH_FW, row * PUNCH_FH, PUNCH_FW, PUNCH_FH,
        -drawW / 2, -drawH / 2, drawW, drawH
      );
      ctx.restore();
      drawBucketOnHead(sx, sy - 124);
      return;
    }

    if (p.isMoving && sprites.mellWalk.complete && sprites.mellWalk.naturalWidth > 0) {
      const frameIdx = Math.floor(p.walkTime * 22) % WALK_FRAMES;
      const col = frameIdx % WALK_COLS;
      const row = Math.floor(frameIdx / WALK_COLS);
      const drawH = 148;
      const drawW = (WALK_FW / WALK_FH) * drawH;

      ctx.save();
      ctx.translate(sx, sy - drawH / 2);
      if (p.facingX < -0.15) ctx.scale(-1, 1);
      ctx.drawImage(
        sprites.mellWalk,
        col * WALK_FW, row * WALK_FH, WALK_FW, WALK_FH,
        -drawW / 2, -drawH / 2, drawW, drawH
      );
      ctx.restore();
      drawBucketOnHead(sx, sy - 126);
    } else {
      const img = sprites.mellIdle;
      const drawH = 148;
      const drawW = img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 60;
      const idleBob = Math.sin(performance.now() * 0.004) * 1.5;

      ctx.save();
      ctx.translate(sx, sy - drawH / 2 - idleBob);
      if (p.facingX < -0.15) ctx.scale(-1, 1);
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      ctx.restore();
      drawBucketOnHead(sx, sy - 126 - idleBob);
    }

    // Draw equipped Makarov, AK, or Hammer rotated 360° toward aim direction!
    if (p.weapon && p.ammo > 0) {
      const aimAngle = typeof p.aimAngle === "number" ? p.aimAngle : Math.atan2(p.facingY, p.facingX);
      const pivotX = sx + (Math.cos(aimAngle) >= 0 ? 16 : -16);
      const pivotY = sy - 68;
      drawRotatedGun(p.weapon, pivotX, pivotY, aimAngle, 1.0);
    }
  }

  function drawScaryFogAndVignette(zone, camX) {
    for (const r of state.punchRings) {
      const sx = r.x - camX;
      const prog = r.age / r.maxAge;
      ctx.strokeStyle = `rgba(254, 240, 138, ${1 - prog})`;
      ctx.lineWidth = 4 * (1 - prog);
      ctx.beginPath();
      ctx.arc(sx, r.y, 18 + prog * 52, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const pop of state.popups) {
      const sx = pop.x - camX;
      const alpha = Math.max(0, 1 - pop.age / pop.maxAge);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "900 18px Courier New";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#000000";
      ctx.strokeText(pop.text, sx, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, sx, pop.y);
      ctx.restore();
    }

    for (const w of fogWisps) {
      const sx = w.x - camX;
      if (sx + w.r < 0 || sx - w.r > CANVAS_W) continue;
      const g = ctx.createRadialGradient(sx, w.y, 12, sx, w.y, w.r);
      g.addColorStop(0, `rgba(148, 163, 184, ${w.alpha * (0.8 + zone.fogDensity)})`);
      g.addColorStop(1, "rgba(148, 163, 184, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(sx - w.r, w.y - w.r, w.r * 2, w.r * 2);
    }

    if (state.autoAimTarget && settings.autoAim) {
      const tx = state.autoAimTarget.x - camX;
      const ty = state.autoAimTarget.y;
      const pulse = 1 + Math.sin(performance.now() * 0.015) * 0.14;
      ctx.save();
      ctx.strokeStyle = "rgba(239, 68, 68, 0.9)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tx, ty, 22 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - 28, ty);
      ctx.lineTo(tx - 14, ty);
      ctx.moveTo(tx + 14, ty);
      ctx.lineTo(tx + 28, ty);
      ctx.moveTo(tx, ty - 28);
      ctx.lineTo(tx, ty - 14);
      ctx.moveTo(tx, ty + 14);
      ctx.lineTo(tx, ty + 28);
      ctx.stroke();
      ctx.restore();
    }

    if (!zone.interior) {
      for (const s of snowFlakes) {
        ctx.fillStyle = `rgba(203, 213, 225, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const vig = ctx.createRadialGradient(
      CANVAS_W * 0.5, CANVAS_H * 0.52, CANVAS_W * 0.28,
      CANVAS_W * 0.5, CANVAS_H * 0.5, CANVAS_W * 0.72
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(3, 4, 6, 0.76)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (window.MurinoEffects) {
      window.MurinoEffects.drawBloodScreenOverlay(
        ctx,
        CANVAS_W,
        CANVAS_H,
        state.damageFlash,
        state.player.hp / state.player.maxHp
      );
    } else if (state.damageFlash > 0) {
      const dmg = ctx.createRadialGradient(
        CANVAS_W * 0.5, CANVAS_H * 0.5, CANVAS_W * 0.22,
        CANVAS_W * 0.5, CANVAS_H * 0.5, CANVAS_W * 0.68
      );
      dmg.addColorStop(0, "rgba(185, 28, 28, 0)");
      dmg.addColorStop(1, `rgba(185, 28, 28, ${state.damageFlash * 0.72})`);
      ctx.fillStyle = dmg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    if (state.transition.active && state.transition.alpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${state.transition.alpha})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  function render() {
    const zone = ZONES[state.zoneId];
    const camX = state.cameraX;

    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate(
        (Math.random() - 0.5) * state.shakePower * 2,
        (Math.random() - 0.5) * state.shakePower * 2
      );
    }

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.save();
    if (state.camZoom > 1.002) {
      const z = state.camZoom;
      const rawFx = state.camFocusX - camX;
      const rawFy = state.camFocusY;
      const halfW = CANVAS_W / (2 * z);
      const halfH = CANVAS_H / (2 * z);
      const cx = Math.max(halfW, Math.min(CANVAS_W - halfW, rawFx));
      const cy = Math.max(halfH, Math.min(CANVAS_H - halfH, rawFy));
      ctx.translate(CANVAS_W * 0.5, CANVAS_H * 0.5);
      ctx.scale(z, z);
      ctx.translate(-cx, -cy);
    }

    drawScaryMurinoBackdrop(zone, camX);
    drawTexturedGround(zone, camX);
    drawMangoPuddles(camX);
    drawHorrorStreetLamps(zone, camX);

    const drawList = [];
    if (zone.priora) {
      drawList.push({ sortY: zone.priora.y, fn: () => drawPriora(zone.priora, camX) });
    }
    if (zone.tajik) {
      drawList.push({ sortY: 505, fn: () => drawTajikStall(camX) });
    }
    if (state.drivingPriora) {
      const activePriora = { x: state.player.x, y: state.player.y, facingX: state.player.facingX >= 0 ? 1 : -1 };
      drawList.push({ sortY: activePriora.y, fn: () => drawSecretPriora(activePriora, camX) });
    } else if (state.parkedPriora.zoneId === state.zoneId) {
      drawList.push({ sortY: state.parkedPriora.y, fn: () => drawSecretPriora(state.parkedPriora, camX) });
    }
    for (const g of zone.guys) {
      drawList.push({ sortY: g.y, fn: () => drawDancingGuy(g, camX) });
    }
    for (const bench of zone.benches) {
      drawList.push({ sortY: bench.y + 4, fn: () => drawBenchAndBabkas(bench, camX) });
      for (const babka of bench.occupants) {
        if (babka.walkState === "entering" && (babka.hp > 0 || babka.koTimer > 0)) {
          drawList.push({ sortY: babka.walkY, fn: () => drawSingleBabka(babka, babka.walkX - camX, babka.walkY) });
        }
      }
    }
    if (zone.wizard) {
      drawList.push({ sortY: zone.wizard.y, fn: () => drawWizardNpc(zone.wizard, camX) });
    }
    for (const b of state.bratvaSummons) {
      drawList.push({ sortY: b.y, fn: () => drawBratvaCompanion(b, camX) });
    }
    if (state.litBoss) {
      drawList.push({ sortY: state.litBoss.y, fn: () => drawLitBoss(camX) });
    }
    if (state.dog) {
      drawList.push({ sortY: state.dog.y, fn: () => drawStrayDog(camX) });
    }
    for (const rp of coop.remotes.values()) {
      if (rp.zoneId === state.zoneId) {
        drawList.push({ sortY: rp.y, fn: () => drawRemotePlayer(rp, camX) });
      }
    }
    drawList.push({ sortY: state.player.y, fn: () => drawPlayer(camX) });
    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.fn();

    drawDropsAndBullets(camX);
    if (window.MurinoEffects) window.MurinoEffects.drawWorld(ctx, camX);
    ctx.restore();
    drawScaryFogAndVignette(zone, camX);
    ctx.restore();
  }

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
