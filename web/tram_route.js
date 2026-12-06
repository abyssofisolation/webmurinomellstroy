(() => {
  "use strict";

  const STORAGE_KEY = "mellstroy_tram_route_v1";
  const CACHE_TAG = "20261206i";
  const FARE_PRICE = 20;
  const BRAT_COMMISSION = 3;
  const FIRST_TRIP_REWARD = 2000;
  const LEG_MIN_SEC = 30;
  const LEG_MAX_SEC = 40;
  const BRAT_CUSTOM_VOICE_URL = `assets/brat_voice.mp3?v=${CACHE_TAG}`;
  const TRAM_RIDE_AUDIO_URL = `assets/tram_ride_loop.mp3?v=${CACHE_TAG}`;

  // Exact wheel axle centers measured directly on tram_exterior.png (1120x287)
  const NATIVE_TRAM_W = 1120;
  const NATIVE_TRAM_H = 287;
  const AXLES_NATIVE = [
    { x: 208.0, y: 254.0, r: 31.0, bogie: 0 },
    { x: 350.5, y: 254.0, r: 31.0, bogie: 0 },
    { x: 677.0, y: 254.0, r: 31.0, bogie: 1 },
    { x: 819.5, y: 254.0, r: 31.0, bogie: 1 },
  ];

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

  // 30 distinct verified characters across Murino, Border & Mytishchi (zero duplicates onboard!)
  const PASSENGER_ROSTER = [
    { id: "babka_1", archetype: "babka", name: "Баба Клава", tag: "ПАССАЖИР", sprite: "assets/babka_1.png", portrait: "assets/babka_1.png" },
    { id: "babka_2", archetype: "babka", name: "Баба Люба", tag: "ПАССАЖИР", sprite: "assets/babka_2.png", portrait: "assets/babka_2.png" },
    { id: "babka_3", archetype: "babka", name: "Баба Зина", tag: "ПАССАЖИР", sprite: "assets/babka_3.png", portrait: "assets/babka_3.png" },
    { id: "babka_4", archetype: "babka", name: "Баба Рая", tag: "ПАССАЖИР", sprite: "assets/babka_4.png", portrait: "assets/babka_4.png" },
    { id: "babka_5", archetype: "babka", name: "Баба Тома", tag: "ПАССАЖИР", sprite: "assets/babka_5.png", portrait: "assets/babka_5.png" },

    { id: "ded_1", archetype: "ded", name: "Дед Семён", tag: "ДВОРНИК", sprite: "assets/janitor_1_calm.png", portrait: "assets/janitor_1_portrait.jpg" },
    { id: "ded_2", archetype: "ded", name: "Дворник Петрович", tag: "ДВОРНИК", sprite: "assets/janitor_2_calm.png", portrait: "assets/janitor_2_portrait.jpg" },
    { id: "ded_3", archetype: "ded", name: "Дед Михалыч", tag: "ДВОРНИК", sprite: "assets/janitor_3_calm.png", portrait: "assets/janitor_3_portrait.jpg" },
    { id: "ded_4", archetype: "ded", name: "Дед Валера", tag: "ДВОРНИК", sprite: "assets/janitor_4_calm.png", portrait: "assets/janitor_4_portrait.jpg" },
    { id: "ded_5", archetype: "ded", name: "Дядя Рашид", tag: "ДВОРНИК", sprite: "assets/janitor_5_calm.png", portrait: "assets/janitor_5_portrait.jpg" },

    { id: "guy_1", archetype: "priora", name: "Арсен (Приора)", tag: "У ПРИОРЫ", sprite: "assets/guy_1.png", portrait: "assets/guy_1.png", seatCrop: [0.06, 0.0, 0.88, 1.0] },
    { id: "guy_2", archetype: "priora", name: "Руслан с района", tag: "У ПРИОРЫ", sprite: "assets/guy_2.png", portrait: "assets/guy_2.png" },
    { id: "guy_3", archetype: "priora", name: "Каха (Заниженный)", tag: "У ПРИОРЫ", sprite: "assets/guy_3.png", portrait: "assets/guy_3.png" },

    { id: "bratva_1", archetype: "bratva", name: "Браток Серый", tag: "БРАТВА", sprite: "assets/bratva_1.png", portrait: "assets/bratva_1.png", seatScale: 0.94 },
    { id: "bratva_2", archetype: "bratva", name: "Браток Толян", tag: "БРАТВА", sprite: "assets/bratva_2.png", portrait: "assets/bratva_2.png", seatScale: 0.94 },
    { id: "bratva_3", archetype: "bratva", name: "Браток Лёха", tag: "БРАТВА", sprite: "assets/bratva_3.png", portrait: "assets/bratva_3.png", seatScale: 0.94 },

    { id: "myt_big", archetype: "myt", name: "Большой Мытя", tag: "МЫТЯ", sprite: "assets/mytishchi_big_myt.png", portrait: "assets/mytishchi_big_myt_portrait.jpg", seatScale: 0.96 },
    { id: "myt_artur", archetype: "myt", name: "Артур", tag: "МЫТЯ", sprite: "assets/mytishchi_artur.png", portrait: "assets/mytishchi_artur_portrait.jpg" },
    { id: "myt_border", archetype: "myt", name: "Мытя-Пограничник", tag: "МЫТЯ", sprite: "assets/border_mytya.png", portrait: "assets/border_mytya_portrait.jpg", seatScale: 0.94 },
    { id: "myt_life", archetype: "myt", name: "Спасатель Мытя", tag: "МЫТЯ", sprite: "assets/lifeguard_myt.png", portrait: "assets/lifeguard_myt_portrait.jpg", seatScale: 0.94 },
    { id: "myt_moy", archetype: "myt", name: "Мойдодыр", tag: "МЫТЯ", sprite: "assets/moydodyr.png", portrait: "assets/moydodyr_portrait.jpg", seatScale: 0.94 },
    { id: "myt_bar", archetype: "myt", name: "Бармен Мытя", tag: "МЫТЯ", sprite: "assets/bar_barmen.png", portrait: "assets/bar_barmen_portrait.jpg", seatScale: 0.94 },

    { id: "loc_wiz", archetype: "local", name: "Дед-Маг", tag: "МУРИНО", sprite: "assets/ded_wizard.png", portrait: "assets/ded_wizard.png" },
    { id: "loc_rustam", archetype: "local", name: "Рустам (Лавка)", tag: "МУРИНО", sprite: "assets/tajik_idle.png", portrait: "assets/tajik_idle.png", seatCrop: [0.02, 0.0, 0.96, 0.84] },
    { id: "loc_chupap", archetype: "local", name: "Чюпеп WB", tag: "МУРИНО", sprite: "assets/wb_chupap.png", portrait: "assets/wb_chupap_portrait.jpg", seatCrop: [0.0, 0.0, 1.0, 0.52] },
    { id: "loc_flug", archetype: "local", name: "Mr. Flug", tag: "АНТЕЙКУ", sprite: "assets/flug_idle.png", portrait: "assets/flug_idle.png" },
    { id: "loc_tom", archetype: "local", name: "Том Пёрл", tag: "АНТЕЙКУ", sprite: "assets/tom_pearl.png", portrait: "assets/tom_portrait.jpg" },
    { id: "loc_adam", archetype: "local", name: "Адам", tag: "ПОДВАЛ", sprite: "assets/adam_kadyrov.png", portrait: "assets/adam_portrait.jpg", seatCrop: [0.0, 0.0, 1.0, 0.66] },
    { id: "loc_gun", archetype: "local", name: "Рамзан Оружейник", tag: "ТИР", sprite: "assets/gunsmith_kadyrov.png", portrait: "assets/gunsmith_portrait.jpg", seatCrop: [0.0, 0.0, 1.0, 0.54] },
    { id: "loc_litvin", archetype: "local", name: "Литвин", tag: "LIT ARENA", sprite: "assets/litvin_p1.png", portrait: "assets/litvin_p1.png", seatCrop: [0.22, 0.0, 0.56, 0.82] },
  ];

  // Exact seat cushion anchors calibrated to tram_interior_bg.jpg (all seats face right +1 toward cab!)
  const SEAT_GROUPS = [
    {
      id: "upper_left",
      seats: [
        { x: 344, y: 298, facing: 1, underWindow: true, row: "upper" },
        { x: 476, y: 298, facing: 1, underWindow: true, row: "upper" },
      ],
    },
    {
      id: "upper_right",
      seats: [
        { x: 688, y: 298, facing: 1, underWindow: true, row: "upper" },
        { x: 787, y: 292, facing: 1, underWindow: true, row: "upper" },
        { x: 891, y: 296, facing: 1, underWindow: true, row: "upper" },
      ],
    },
    {
      id: "lower_left",
      seats: [
        { x: 332, y: 454, facing: 1, underWindow: false, row: "lower" },
        { x: 462, y: 454, facing: 1, underWindow: false, row: "lower" },
      ],
    },
    {
      id: "lower_right",
      seats: [
        { x: 692, y: 454, facing: 1, underWindow: false, row: "lower" },
        { x: 782, y: 454, facing: 1, underWindow: false, row: "lower" },
      ],
    },
    {
      id: "rear_bench",
      seats: [
        { x: 148, y: 294, facing: 1, underWindow: false, row: "rear" },
        { x: 146, y: 368, facing: 1, underWindow: false, row: "rear" },
        { x: 138, y: 442, facing: 1, underWindow: false, row: "rear" },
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

  const BANK_NAMES = ["МУРИНО-БАНК", "МЫТИЩИ PAY", "ФОГ-КАРД"];

  let api = null;
  let routeSprites = {};
  const paxImgCache = {};
  let trackBedTile = null;
  let interiorTrackTiles = {};
  const featheredStationCache = {};
  let customBratVoiceAudio = null;
  let tramRideAudio = null;

  let save = {
    firstRouteDone: false,
    chapter2BannerShown: false,
    bratHired: false,
    tripsCompleted: 0,
    totalEarned: 0,
    bratTotalPaid: 0,
  };

  let debugLegDuration = 0;

  const rt = {
    active: false,
    phase: "idle",
    phaseTimer: 0,
    chapterBannerTimer: 0,
    time: 0,
    viewMode: "exterior",
    legIdx: 0,
    legTimer: 35,
    legDuration: 35,
    lastRolledDuration: 35,
    worldOffset: 0,
    wheelAngle: 0,
    speedFactor: 0,
    stationApproach: 0,
    departStationKey: null,
    departSlideProgress: 0,
    currentStopId: "depot",
    boardingQueue: [],
    boardingCursor: 0,
    boardingTotal: 0,
    boardingDelay: 0,
    passengers: [],
    recentCharIds: [],
    nextPaxId: 1,
    tripEarned: 0,
    tripPaxCount: 0,
    tripBratCut: 0,
    bratOfferShownThisTrip: false,
    activeEvent: null,
    babkaChatCooldown: 7.0,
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
      y: 348,
      targetX: 590,
      targetY: 348,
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
      routeLoc: document.getElementById("tram-route-loc"),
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
          save.chapter2BannerShown =
            parsed.chapter2BannerShown !== undefined
              ? Boolean(parsed.chapter2BannerShown)
              : Boolean(parsed.firstRouteDone || (Number(parsed.tripsCompleted) || 0) > 0);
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

  function getRosterImage(entry) {
    if (!entry) return null;
    if (!paxImgCache[entry.id]) {
      const im = new Image();
      im.src = `${entry.sprite}?v=${CACHE_TAG}`;
      paxImgCache[entry.id] = im;
    }
    return paxImgCache[entry.id];
  }

  function buildTrackBedTile() {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 160;
    const tctx = cv.getContext("2d");

    // Layered granite gravel bed gradient (no flat solid stripe!)
    const g = tctx.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, "#47433d");
    g.addColorStop(0.22, "#57524b");
    g.addColorStop(0.65, "#3e3b36");
    g.addColorStop(1, "#272523");
    tctx.fillStyle = g;
    tctx.fillRect(0, 0, 256, 160);

    // Crushed stone speckles (tileable horizontally)
    let seed = 9187;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 620; i++) {
      const rx = rnd() * 256;
      const ry = rnd() * 160;
      const rw = 1.5 + rnd() * 3.5;
      const rh = 1.2 + rnd() * 2.2;
      const tone = rnd() > 0.5 ? `rgba(180, 174, 162, ${0.14 + rnd() * 0.16})` : `rgba(15, 13, 12, ${0.18 + rnd() * 0.2})`;
      tctx.fillStyle = tone;
      tctx.fillRect(rx, ry, rw, rh);
      if (rx > 250) tctx.fillRect(rx - 256, ry, rw, rh);
    }

    // Weathered timber/concrete sleepers with rail chair plates every 42.67px (6 per 256 tile)
    for (let k = 0; k < 6; k++) {
      const sx = k * (256 / 6) + 8;
      tctx.fillStyle = "#1f1c19";
      tctx.fillRect(sx, 12, 22, 19);
      tctx.fillStyle = "#36302a";
      tctx.fillRect(sx + 2, 13, 18, 12);
      tctx.fillStyle = "#6b7280";
      tctx.fillRect(sx + 5, 10, 12, 5);
    }

    // Glossy steel railhead + dark shaded rail web
    tctx.fillStyle = "#1e293b";
    tctx.fillRect(0, 14, 256, 3);
    tctx.fillStyle = "#cbd5e1";
    tctx.fillRect(0, 10, 256, 4);
    tctx.fillStyle = "#f8fafc";
    tctx.fillRect(0, 10, 256, 1.5);

    // Foreground ballast ditch shadow & drainage joints
    tctx.fillStyle = "rgba(12, 14, 18, 0.35)";
    tctx.fillRect(0, 28, 256, 6);

    trackBedTile = cv;
  }

  function buildInteriorTrackTiles() {
    const W = 384;
    const H = 378; // drawn at topY = 342 -> covers Y = 342..720 cleanly
    const farRailY = 24;   // Y = 366 (matches depot interior upper rail)
    const nearRailY = 198; // Y = 540 (matches depot interior lower rail & cutaway wheel bottoms)

    const makeTile = (mode) => {
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const g = cv.getContext("2d");

      // Deterministic PRNG for stone grain / asphalt / ballast texture
      let seed = mode === "mytishchi" ? 4123 : mode === "molochnoe" ? 7391 : 2847;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      if (mode === "mytishchi") {
        // Fresh Frutiger Aero lush grass shoulders + crisp aqua-grey tramway paver corridor
        const lawnTop = g.createLinearGradient(0, 0, 0, 22);
        lawnTop.addColorStop(0, "#1ea64b");
        lawnTop.addColorStop(1, "#15803d");
        g.fillStyle = lawnTop;
        g.fillRect(0, 0, W, 22);

        const slabGrad = g.createLinearGradient(0, 14, 0, nearRailY + 26);
        slabGrad.addColorStop(0, "#9ab8be");
        slabGrad.addColorStop(0.5, "#adc8ce");
        slabGrad.addColorStop(1, "#85a6ad");
        g.fillStyle = slabGrad;
        g.fillRect(0, 14, W, nearRailY + 12);

        const lawnBot = g.createLinearGradient(0, nearRailY + 24, 0, H);
        lawnBot.addColorStop(0, "#15803d");
        lawnBot.addColorStop(0.18, "#22a84b");
        lawnBot.addColorStop(1, "#166534");
        g.fillStyle = lawnBot;
        g.fillRect(0, nearRailY + 24, W, H - (nearRailY + 24));

        // Sleek light-aqua curb edge lines & clean slab expansion joints every 192px
        g.fillStyle = "rgba(224, 242, 254, 0.35)";
        g.fillRect(0, 13, W, 3);
        g.fillRect(0, nearRailY + 21, W, 3);
        g.strokeStyle = "rgba(15, 76, 92, 0.28)";
        g.lineWidth = 2;
        for (const jx of [96, 288]) {
          g.beginPath();
          g.moveTo(jx, 16);
          g.lineTo(jx, nearRailY + 21);
          g.stroke();
        }
        for (let i = 0; i < 420; i++) {
          const rx = rnd() * W;
          const ry = 16 + rnd() * (nearRailY + 4);
          g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.07)";
          g.fillRect(rx, ry, 2.5, 1.5);
        }
      } else if (mode === "molochnoe") {
        // Countryside packed earth, coarse ballast & grassy lower shoulder
        const earthGrad = g.createLinearGradient(0, 0, 0, H);
        earthGrad.addColorStop(0, "#4f4638");
        earthGrad.addColorStop(0.12, "#594e3f");
        earthGrad.addColorStop(0.58, "#453b2f");
        earthGrad.addColorStop(0.75, "#3a4d22");
        earthGrad.addColorStop(1, "#293818");
        g.fillStyle = earthGrad;
        g.fillRect(0, 0, W, H);

        // Track ballast stones
        for (let i = 0; i < 900; i++) {
          const rx = rnd() * W;
          const ry = rnd() * H;
          const sz = 1.5 + rnd() * 3.2;
          g.fillStyle = rnd() > 0.45 ? "rgba(180, 165, 142, 0.14)" : "rgba(18, 14, 10, 0.22)";
          g.fillRect(rx, ry, sz, sz * 0.7);
          if (rx > W - 5) g.fillRect(rx - W, ry, sz, sz * 0.7);
        }

        // Weathered timber cross-ties spanning cleanly between far & near rails every 48px
        for (let sx = 12; sx < W; sx += 48) {
          g.fillStyle = "#1c1612";
          g.fillRect(sx - 1, farRailY - 4, 20, nearRailY - farRailY + 12);
          g.fillStyle = "#3c2d22";
          g.fillRect(sx + 1, farRailY - 2, 16, nearRailY - farRailY + 8);
          g.fillStyle = "rgba(120, 96, 74, 0.28)";
          g.fillRect(sx + 3, farRailY, 4, nearRailY - farRailY + 4);
        }
      } else {
        // Murino / Border: weathered dark slate concrete tram-track slabs (matching depot 3/4 reference!)
        const slabGrad = g.createLinearGradient(0, 0, 0, H);
        slabGrad.addColorStop(0, "#242c33");
        slabGrad.addColorStop(0.1, "#2f3840");
        slabGrad.addColorStop(0.56, "#2a3239");
        slabGrad.addColorStop(0.74, "#232a30");
        slabGrad.addColorStop(1, "#191f24");
        g.fillStyle = slabGrad;
        g.fillRect(0, 0, W, H);

        for (let i = 0; i < 820; i++) {
          const rx = rnd() * W;
          const ry = rnd() * H;
          const sz = 1.4 + rnd() * 2.8;
          g.fillStyle = rnd() > 0.5 ? "rgba(185, 198, 210, 0.08)" : "rgba(10, 14, 18, 0.2)";
          g.fillRect(rx, ry, sz, sz * 0.8);
          if (rx > W - 5) g.fillRect(rx - W, ry, sz, sz * 0.8);
        }

        // Crisp concrete slab expansion joints every 192px (matching depot concrete!)
        g.strokeStyle = "#10151a";
        g.lineWidth = 2.4;
        for (const jx of [96, 288]) {
          g.beginPath();
          g.moveTo(jx, 0);
          g.lineTo(jx + 10, nearRailY + 12);
          g.lineTo(jx + 4, H);
          g.stroke();
        }
        g.fillStyle = "rgba(12, 16, 20, 0.5)";
        g.fillRect(0, nearRailY + 28, W, 3);
        g.fillRect(0, 4, W, 3);
      }

      // Draw BOTH continuous hand-inked grooved tram rails (matching depot Photo 1 right circle!)
      for (const ry of [farRailY, nearRailY]) {
        g.fillStyle = "#0b0f14";
        g.fillRect(0, ry - 6, W, 15);
        g.fillStyle = "#334155";
        g.fillRect(0, ry - 4, W, 2);
        g.fillStyle = "#94a3b8";
        g.fillRect(0, ry - 2, W, 4);
        g.fillStyle = "#e2e8f0";
        g.fillRect(0, ry - 2, W, 1.5);
        g.fillStyle = "#090d11";
        g.fillRect(0, ry + 2, W, 4);
        g.fillStyle = "#475569";
        g.fillRect(0, ry + 6, W, 2);
      }
      return cv;
    };

    interiorTrackTiles = {
      murino: makeTile("murino"),
      border: makeTile("murino"),
      mytishchi: makeTile("mytishchi"),
      molochnoe: makeTile("molochnoe"),
    };
  }

  function getFeatheredStationCanvas(key, img) {
    if (!img || !img.complete || img.naturalWidth <= 0) return null;
    if (featheredStationCache[key]) return featheredStationCache[key];
    const cw = img.naturalWidth;
    const ch = img.naturalHeight;
    const cv = document.createElement("canvas");
    cv.width = cw;
    cv.height = ch;
    const fctx = cv.getContext("2d");
    fctx.drawImage(img, 0, 0, cw, ch);

    // Cosine horizontal edge alpha mask (160px wide on left & right) so stations blend into panoramas without seams
    const fadeW = Math.min(180, Math.floor(cw * 0.14));
    const grad = fctx.createLinearGradient(0, 0, cw, 0);
    const stop1 = fadeW / cw;
    const stop2 = 1 - fadeW / cw;
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(stop1 * 0.45, "rgba(0,0,0,0.42)");
    grad.addColorStop(stop1, "rgba(0,0,0,1)");
    grad.addColorStop(stop2, "rgba(0,0,0,1)");
    grad.addColorStop(stop2 + (1 - stop2) * 0.55, "rgba(0,0,0,0.42)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    fctx.globalCompositeOperation = "destination-in";
    fctx.fillStyle = grad;
    fctx.fillRect(0, 0, cw, ch);
    fctx.globalCompositeOperation = "source-over";

    featheredStationCache[key] = cv;
    return cv;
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
      panoMurino: loadImg("assets/route_pano_murino.jpg"),
      panoBorder: loadImg("assets/route_pano_border.jpg"),
      panoMytishchi: loadImg("assets/route_pano_mytishchi.jpg"),
      panoMolochnoe: loadImg("assets/route_pano_molochnoe.jpg"),
      tramWheel: loadImg("assets/tram_wheel.png"),
      tramBogieFrame: loadImg("assets/tram_bogie_frame.png"),
      tramExteriorSkirt: loadImg("assets/tram_exterior_skirt_nobogies.png"),
      tramInteriorCutout: loadImg("assets/tram_interior_cutout.png"),
      bratWave: loadImg("assets/brat_wave.png"),
      bratNeutral: loadImg("assets/brat_neutral.png"),
      bratAngry: loadImg("assets/brat_angry.png"),
      bratWorld: loadImg("assets/brat_world.png"),
      fogCoin: loadImg("assets/fog_coin.png"),
      tramTicket: loadImg("assets/tram_ticket.png"),
      mellSeated: loadImg("assets/mell_seated.png"),
      follarBill: loadImg("assets/follar_bill.png"),
      gunPm: loadImg("assets/gun_pm.png"),
      mytGrass: loadImg("assets/mytishchi_real_grass.jpg"),
      mytWater: loadImg("assets/mytishchi_pool_water.jpg"),
    };
    for (const r of PASSENGER_ROSTER) getRosterImage(r);
    buildTrackBedTile();
    buildInteriorTrackTiles();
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

  function rollLegDuration() {
    return LEG_MIN_SEC + Math.floor(Math.random() * (LEG_MAX_SEC - LEG_MIN_SEC + 1));
  }

  function formatTimer(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? "0" : ""}${r}`;
  }

  function getBubbleDuration(text) {
    return clamp(1.35 + String(text || "").length * 0.052, 2.4, 5.2);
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
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch (_) {}
  }

  function ensureTramRideAudioStarted() {
    try {
      if (!tramRideAudio) {
        tramRideAudio = new Audio(TRAM_RIDE_AUDIO_URL);
        tramRideAudio.loop = true;
        tramRideAudio.preload = "auto";
        tramRideAudio.volume = 0;
      }
      if (tramRideAudio.paused) {
        const p = tramRideAudio.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    } catch (_) {}
  }

  function stopTramRideAudioImmediate() {
    if (!tramRideAudio) return;
    try {
      tramRideAudio.volume = 0;
      tramRideAudio.pause();
      tramRideAudio.currentTime = 0;
    } catch (_) {}
  }

  function updateTramRideAudio(dt) {
    if (!rt.active) {
      stopTramRideAudioImmediate();
      return;
    }
    const mutedOrPaused = (api && api.state && api.state.paused) || sfxVolume() <= 0.001;
    let baseVol = 0;
    if (!mutedOrPaused) {
      if (rt.phase === "cut_rollout") {
        baseVol = 0.13;
      } else if (rt.phase === "depot_arrive") {
        baseVol = 0.095 * clamp(rt.phaseTimer / 2.1, 0, 1);
      } else if (rt.phase === "cruising" || (rt.phase === "event" && rt.speedFactor > 0.05)) {
        baseVol = (rt.viewMode === "exterior" ? 0.15 : 0.095) * rt.speedFactor;
      }
    }

    // Duck rail clatter cleanly whenever Brother voice or Mellstroy video meme plays
    const e = els();
    const pipPlaying = Boolean(e.emotionPip && !e.emotionPip.classList.contains("hidden"));
    const voicePlaying = Boolean(customBratVoiceAudio && !customBratVoiceAudio.paused && !customBratVoiceAudio.ended);
    if (pipPlaying || voicePlaying) {
      baseVol *= 0.25;
    }

    const targetVol = clamp(baseVol * sfxVolume(), 0, 0.22);
    if (!tramRideAudio && targetVol > 0.005) {
      ensureTramRideAudioStarted();
    }
    if (!tramRideAudio) return;

    const rate = clamp(0.78 + 0.22 * (rt.phase === "cut_rollout" ? 0.85 : rt.speedFactor), 0.72, 1.05);
    try {
      tramRideAudio.playbackRate = rate;
    } catch (_) {}

    const step = Math.min(1, dt * 4.8);
    tramRideAudio.volume = clamp(tramRideAudio.volume + (targetVol - tramRideAudio.volume) * step, 0, 0.22);

    if (targetVol > 0.006) {
      if (tramRideAudio.paused) {
        const p = tramRideAudio.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    } else if (tramRideAudio.volume < 0.004 && !tramRideAudio.paused) {
      tramRideAudio.volume = 0;
      tramRideAudio.pause();
    }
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

  function pickUniqueRosterEntry(preferredArchetypes, batchUsedIds) {
    const onboardIds = new Set(rt.passengers.map((p) => p.charId));
    const blocked = new Set([...onboardIds, ...(batchUsedIds || [])]);

    let pool = PASSENGER_ROSTER.filter((r) => !blocked.has(r.id));
    if (pool.length === 0) {
      pool = PASSENGER_ROSTER.filter((r) => !onboardIds.has(r.id));
    }
    if (pool.length === 0) {
      pool = PASSENGER_ROSTER.slice();
    }

    if (preferredArchetypes && preferredArchetypes.length > 0) {
      const archSet = new Set(preferredArchetypes);
      const archFiltered = pool.filter((r) => archSet.has(r.archetype));
      if (archFiltered.length > 0) pool = archFiltered;
    }

    const recentSet = new Set(rt.recentCharIds);
    const freshPool = pool.filter((r) => !recentSet.has(r.id));
    const finalPool = freshPool.length > 0 ? freshPool : pool;
    const chosen = pick(finalPool);
    if (batchUsedIds) batchUsedIds.add(chosen.id);
    rt.recentCharIds.push(chosen.id);
    if (rt.recentCharIds.length > 18) rt.recentCharIds.shift();
    return chosen;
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

  function spawnPassenger({ entry, archetype, paid, evaderKind, destLeg, forcedSeat }) {
    const rosterEntry = entry || pickUniqueRosterEntry(archetype ? [archetype] : null, null);
    const slot = forcedSeat || findOpenSeat(evaderKind === "priora");
    const door = DOOR_SPOTS.middle;
    const pax = {
      id: rt.nextPaxId++,
      charId: rosterEntry.id,
      archetype: rosterEntry.archetype,
      name: rosterEntry.name,
      portrait: rosterEntry.portrait,
      img: getRosterImage(rosterEntry),
      x: door.x + (Math.random() * 14 - 7),
      y: door.y,
      targetX: slot.seat.x,
      targetY: slot.seat.y,
      seated: slot.seated,
      groupId: slot.groupId,
      seatSubIdx: slot.seatSubIdx,
      seatFacing: slot.seat.facing || 1,
      seatRow: slot.seat.row || "stand",
      seatCrop: rosterEntry.seatCrop || null,
      seatScale: rosterEntry.seatScale || 1,
      seatDy: rosterEntry.seatDy || 0,
      facing: slot.seat.facing || 1,
      walkPhase: Math.random() * 6,
      walking: true,
      ticketed: Boolean(paid),
      needsBratCheck: Boolean(paid && save.bratHired),
      evaderKind: evaderKind || null,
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

  function getPassingLocationInfo() {
    const leg = LEGS[Math.min(rt.legIdx, LEGS.length - 1)];
    if (!leg) {
      return { p1: routeSprites.panoMurino, p2: null, blend: 0, label: "Мурино", biome: "murino" };
    }
    const prog = rt.legDuration > 0 ? clamp(1 - rt.legTimer / rt.legDuration, 0, 1) : 0;

    if (leg.from === "depot" && leg.to === "tumannaya") {
      return {
        p1: routeSprites.panoMurino,
        p2: null,
        blend: 0,
        label: prog < 0.5 ? "Мурино • Общежитие и дворы" : "Подъезд к ст. Туманная",
        biome: "murino",
      };
    }
    if (leg.from === "tumannaya" && leg.to === "promyshlennaya") {
      if (prog < 0.34) {
        return { p1: routeSprites.panoMurino, p2: routeSprites.panoBorder, blend: prog / 0.34, label: "Окраина Мурино", biome: "murino" };
      }
      if (prog < 0.68) {
        return { p1: routeSprites.panoBorder, p2: routeSprites.panoMytishchi, blend: clamp((prog - 0.52) / 0.16, 0, 1), label: "Граница • КПП Гига Мыти", biome: "border" };
      }
      return { p1: routeSprites.panoMytishchi, p2: null, blend: 0, label: "Мытищи • Эко-лес и мегаполис", biome: "mytishchi" };
    }
    if (leg.from === "promyshlennaya" && leg.to === "molochnoe") {
      if (prog < 0.45) {
        return { p1: routeSprites.panoMytishchi, p2: null, blend: 0, label: "Мытищи • Парк Frutiger Aero", biome: "mytishchi" };
      }
      return {
        p1: routeSprites.panoMytishchi,
        p2: routeSprites.panoMolochnoe,
        blend: clamp((prog - 0.45) / 0.35, 0, 1),
        label: prog > 0.72 ? "с. Молочное • Деревня пауков" : "Дорога в с. Молочное",
        biome: prog > 0.65 ? "molochnoe" : "mytishchi",
      };
    }
    if (leg.from === "molochnoe" && leg.to === "promyshlennaya") {
      if (prog < 0.45) {
        return { p1: routeSprites.panoMolochnoe, p2: routeSprites.panoMytishchi, blend: clamp((prog - 0.25) / 0.2, 0, 1), label: "Выезд из с. Молочного", biome: "molochnoe" };
      }
      return { p1: routeSprites.panoMytishchi, p2: null, blend: 0, label: "Мытищи • Эко-мегаполис", biome: "mytishchi" };
    }
    if (leg.from === "promyshlennaya" && leg.to === "tumannaya") {
      if (prog < 0.34) {
        return { p1: routeSprites.panoMytishchi, p2: routeSprites.panoBorder, blend: prog / 0.34, label: "Мытищи • Эко-лес и мегаполис", biome: "mytishchi" };
      }
      if (prog < 0.68) {
        return { p1: routeSprites.panoBorder, p2: routeSprites.panoMurino, blend: clamp((prog - 0.52) / 0.16, 0, 1), label: "Граница • Обратно в Мурино", biome: "border" };
      }
      return { p1: routeSprites.panoMurino, p2: null, blend: 0, label: "Мурино • Воинская часть", biome: "murino" };
    }
    return {
      p1: routeSprites.panoMurino,
      p2: null,
      blend: 0,
      label: prog > 0.6 ? "Депо им. Гига Мыти" : "Мурино • Возвращение в депо",
      biome: "murino",
    };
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
    const showHud = rt.active && rt.chapterBannerTimer <= 0 && !["cut_walk", "cut_sit", "cut_rollout"].includes(rt.phase);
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
        e.routeLeg.textContent = "🏁 ВОЗВРАЩЕНИЕ В ДЕПО";
      } else {
        e.routeLeg.textContent = `🚋 ${fromSt.shortTitle} → ${toSt.shortTitle}`;
      }
    }

    if (e.routeTimer) {
      if (rt.phase === "cruising") e.routeTimer.textContent = formatTimer(rt.legTimer);
      else if (rt.phase === "event") e.routeTimer.textContent = "ИНЦИДЕНТ";
      else if (rt.phase === "stop_boarding" || rt.phase === "stop_fare" || rt.phase === "brat_hire_dialog") e.routeTimer.textContent = "ОСТАНОВКА";
      else e.routeTimer.textContent = "ПРИБЫТИЕ";
    }

    if (e.routeLoc) {
      if (rt.phase === "stop_boarding" || rt.phase === "stop_fare" || rt.phase === "brat_hire_dialog") {
        e.routeLoc.textContent = `📍 ${(STATIONS[rt.currentStopId] || toSt).shortTitle}`;
      } else {
        e.routeLoc.textContent = `📍 ${getPassingLocationInfo().label}`;
      }
    }

    if (e.routePax) e.routePax.textContent = `👥 ${rt.passengers.length} пасс.`;
    if (e.routeEarned) {
      e.routeEarned.textContent = save.bratHired
        ? `💰 +${rt.tripEarned} $F (Брат: ${rt.tripBratCut} $F)`
        : `💰 +${rt.tripEarned} $F`;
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
      const activeIdx = rt.phase === "depot_arrive" ? 6 : rt.legIdx + 1;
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
    rt.chapterBannerTimer = 0;
    rt.time = 0;
    rt.viewMode = "interior";
    rt.legIdx = 0;
    rt.lastRolledDuration = rollLegDuration();
    rt.legDuration = debugLegDuration > 0 ? debugLegDuration : rt.lastRolledDuration;
    rt.legTimer = rt.legDuration;
    rt.worldOffset = 0;
    rt.wheelAngle = 0;
    rt.speedFactor = 0;
    rt.stationApproach = 0;
    rt.departStationKey = null;
    rt.departSlideProgress = 0;
    rt.currentStopId = "depot";
    rt.boardingQueue = [];
    rt.boardingCursor = 0;
    rt.boardingTotal = 0;
    rt.passengers = [];
    rt.recentCharIds = [];
    rt.tripEarned = 0;
    rt.tripPaxCount = 0;
    rt.tripBratCut = 0;
    rt.bratOfferShownThisTrip = false;
    rt.activeEvent = null;
    rt.babkaChatBubble = null;
    rt.babkaChatCooldown = 7;
    rt.flyingObjects = [];
    rt.looseCoins = [];
    rt.glassShards = [];
    rt.ticketSparks = [];
    rt.camZoom = 1;
    rt.camFocusX = 640;
    rt.camFocusY = 360;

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
    const eStart = els();
    if (eStart.chapterBanner) {
      eStart.chapterBanner.classList.add("hidden");
      eStart.chapterBanner.classList.remove("fading");
    }
    if (eStart.confettiLayer) eStart.confettiLayer.innerHTML = "";
    ensureTramRideAudioStarted();
    setCutsceneHudHidden(true);
    initAmbientParticles();
    renderRouteHud();
    syncLaunchButton();
  }

  function startLeg(legIndex) {
    const leg = LEGS[legIndex];
    const prevStopId = leg ? leg.from : null;
    if (prevStopId && prevStopId !== "depot" && STATIONS[prevStopId]) {
      rt.departStationKey = STATIONS[prevStopId].bgKey;
      rt.departSlideProgress = 0.001;
    } else {
      rt.departStationKey = null;
      rt.departSlideProgress = 0;
    }
    rt.legIdx = legIndex;
    rt.lastRolledDuration = rollLegDuration();
    rt.legDuration = debugLegDuration > 0 ? debugLegDuration : rt.lastRolledDuration;
    rt.legTimer = rt.legDuration;
    rt.phase = "cruising";
    rt.stationApproach = 0;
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
      { given: 50, changeNeed: 30, handedItems: [{ type: "bill", label: "50 $F", img: "assets/follar_bill.png" }], speech: "«Держи полтинник за проезд!»" },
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
    const batchUsedIds = new Set();

    for (let i = 0; i < count; i++) {
      let prefArch = null;
      if (stopId === "tumannaya") {
        prefArch = i === 0 ? ["babka"] : i === 1 ? ["priora", "ded", "local"] : ["myt", "bratva", "local"];
      } else if (stopId === "promyshlennaya") {
        prefArch = i === 0 ? ["myt"] : ["myt", "babka", "ded", "bratva", "local", "priora"];
      } else {
        prefArch = ["babka", "ded", "local", "myt", "bratva", "priora"];
      }

      const entry = pickUniqueRosterEntry(prefArch, batchUsedIds);

      let pay;
      if (stopId === "tumannaya" && i === 0) pay = createCashPaymentData(true);
      else if (stopId === "tumannaya" && i === 1) pay = createCashPaymentData(false);
      else if (stopId === "tumannaya" && i === 2) pay = createCardPaymentData();
      else pay = Math.random() < 0.45 ? createCardPaymentData() : createCashPaymentData(entry.archetype === "babka" && Math.random() < 0.5);

      let evaderKind = null;
      if (save.bratHired) {
        if (entry.archetype === "priora" && Math.random() < 0.005) {
          evaderKind = "priora";
        } else if (Math.random() < 0.01) {
          evaderKind = "zayats";
        }
      }

      batch.push({
        entry,
        archetype: entry.archetype,
        name: entry.name,
        portrait: entry.portrait,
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
    rt.departStationKey = null;
    rt.departSlideProgress = 0;
    if (rt.chapterBannerTimer > 0) {
      rt.chapterBannerTimer = 0;
      const e = els();
      if (e.chapterBanner) {
        e.chapterBanner.classList.add("hidden");
        e.chapterBanner.classList.remove("fading");
      }
      if (e.confettiLayer) e.confettiLayer.innerHTML = "";
    }

    if (save.bratHired && !rt.activeEvent) {
      const boltingZayats = rt.passengers.find(
        (p) => p.evaderKind === "zayats" && (p.evaderState === "silent_wait" || p.evaderState === "ignored") && p.destLeg <= rt.legIdx + 1
      );
      if (boltingZayats) {
        if (boltingZayats.evaderState === "ignored") boltingZayats.evaderState = "silent_wait";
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

    for (const p of rt.passengers) {
      if (p.evaderKind === "zayats" && p.evaderState === "ignored") {
        p.evaderStopsLeft = Math.max(0, p.evaderStopsLeft - 1);
      }
    }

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
    rt.boardingDelay = 0.45;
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

    const item = rt.boardingQueue[rt.boardingCursor];
    if (save.bratHired) {
      const pax = spawnPassenger({
        entry: item.entry,
        paid: item.evaderKind ? false : true,
        evaderKind: item.evaderKind,
      });
      if (!item.evaderKind) pax.needsBratCheck = true;
      rt.boardingCursor++;
      rt.boardingDelay = 0.42;

      if (rt.boardingCursor >= rt.boardingQueue.length) {
        const checkAllBoarded = () => {
          const prioraNpc = rt.passengers.find((p) => p.evaderKind === "priora" && p.evaderState === "seated_wait");
          if (prioraNpc && !rt.activeEvent) {
            startPrioraEvent(prioraNpc);
            return;
          }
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

    openFareMinigame(item);
  }

  function advanceAfterStop() {
    const nextLegIdx = rt.legIdx + 1;
    if (nextLegIdx >= LEGS.length) return;
    startLeg(nextLegIdx);
  }

  function closeFareOverlayForce() {
    const e = els();
    rt.fareMinigame.open = false;
    rt.fareMinigame.dragging = false;
    if (e.fareOverlay) e.fareOverlay.classList.add("hidden");
  }

  function openFareMinigame(item) {
    const e = els();
    if (!e.fareOverlay) return;
    rt.phase = "stop_fare";
    const m = rt.fareMinigame;
    m.open = true;
    m.pax = item;
    m.mode = item.pay.mode;
    m.given = item.pay.given;
    m.changeNeed = item.pay.changeNeed;
    m.picked = [];
    m.terminalGrabbed = false;
    m.swipeProgress = 0;
    m.swipeApproved = false;
    m.dragging = false;
    m.ticketLock = false;

    if (e.farePortrait) e.farePortrait.src = item.portrait;
    if (e.fareQueue) e.fareQueue.textContent = `ПАССАЖИР ${rt.boardingCursor + 1} / ${rt.boardingTotal}`;
    if (e.fareName) e.fareName.textContent = item.name;
    if (e.fareSpeech) e.fareSpeech.textContent = item.pay.speech;
    if (e.ticketFly) e.ticketFly.classList.add("hidden");

    if (m.mode === "cash") {
      e.fareCashPane.classList.remove("hidden");
      e.fareCardPane.classList.add("hidden");
      if (e.fareHandedTray) {
        e.fareHandedTray.innerHTML = item.pay.handedItems
          .map((it) => `<span class="tram-handed-chip"><img src="${it.img}" alt="${it.label}" /><span>${it.label}</span></span>`)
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
    if (e.swipeFill) e.swipeFill.style.width = `${Math.round(m.swipeProgress * 100)}%`;
    if (e.swipeCard && e.swipeTrack) {
      const trackW = e.swipeTrack.clientWidth || 440;
      const cardW = e.swipeCard.clientWidth || 150;
      const maxX = Math.max(10, trackW - cardW - 12);
      e.swipeCard.style.left = `${6 + m.swipeProgress * maxX}px`;
    }
    if (e.returnCardBtn) e.returnCardBtn.classList.toggle("hidden", !m.swipeApproved);
  }

  function completeCurrentFare() {
    const e = els();
    const m = rt.fareMinigame;
    if (!m.open || m.ticketLock) return;
    m.ticketLock = true;

    playTicketPunchSfx();
    if (e.ticketFly) e.ticketFly.classList.remove("hidden");

    const item = m.pax;
    rt.tripEarned += FARE_PRICE;
    rt.tripPaxCount++;
    save.totalEarned += FARE_PRICE;
    persistSave();
    if (api && api.grantFollars) api.grantFollars(FARE_PRICE);

    spawnPassenger({
      entry: item.entry,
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
      if (rt.phase === "brat_hire_dialog") rt.phase = prevPhase;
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

    const nextBtn = document.getElementById("myt-dialog-next-btn");
    const closeBtn = document.getElementById("myt-dialog-close-btn");
    const portEl = document.getElementById("myt-dialog-portrait");
    if (nextBtn && portEl) {
      nextBtn.addEventListener("click", () => {
        portEl.src = `assets/brat_neutral.png?v=${CACHE_TAG}`;
      }, { once: true });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", () => finishChoice(false), { once: true });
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
      steps: [
        { kind: "walk_to_pax", dur: 0.9 },
        { kind: "say", speaker: "brat", emotion: "neutral", text: "Молодой, за проезд оплачиваем. Билет показывай.", dur: 2.5 },
        { kind: "say", speaker: "pax", text: "Денег нету, брат, от души пропусти.", dur: 2.2 },
        { kind: "say", speaker: "brat", emotion: "neutral", text: "Я спрашиваю ещё раз: предъяви билет за проезд!", dur: 2.5 },
        { kind: "say", speaker: "pax", text: "Брат, пусто в карманах, зуб даю!", dur: 2.1 },
        { kind: "say", speaker: "brat", emotion: "angry", text: "Третий раз говорю — билет покажи или вылетишь!", dur: 2.5 },
        { kind: "draw_gun", dur: 0.7 },
        { kind: "say", speaker: "pax", text: "Да брат, всё что хочешь! Забери, брат! Деньги на, брат!!", dur: 2.6 },
        { kind: "brat_voice_line", emotion: "angry", text: "Не брат ты мне, гнида!", dur: 2.95 },
        { kind: "kick_window", dur: 1.2 },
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
    closeFareOverlayForce();
    const excuses = {
      priora: "Жи есть, брат, всё на занижение Приоры спустил, пусто...",
      babka: "Ой, милок, пенсию в Сберкассе задержали, ни гроша с собой!",
      ded: "Какие фоллары, внучок?! Я двор у подъезда за просто так мету!",
      bratva: "Слышь, кондуктор, у нас всё в общаке, налички с собой нету!",
      myt: "Все фоллары на моющие средства и пузыри ушли, брат, не серчай!",
      local: "Да я только до следующей остановки за заказом сбегаю!",
    };
    const excuse = excuses[pax.archetype] || excuses.local;

    rt.activeEvent = {
      type: "zayats_confront",
      pax,
      savedPhase: "cruising",
      stepIdx: 0,
      stepTimer: 0,
      steps: [
        { kind: "walk_to_pax", dur: 0.9 },
        { kind: "say", speaker: "brat", emotion: "neutral", text: "Гражданин, билетик за проезд предъявляем." },
        { kind: "say", speaker: "pax", text: excuse },
        { kind: "say", speaker: "brat", emotion: "angry", text: "Либо оплачиваешь проезд, либо идёшь нахуй отсюда." },
        { kind: "say", speaker: "pax", text: "...", dur: 1.6 },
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
        { kind: "bolt_to_door", dur: 0.85 },
        { kind: "grab_flip_shake", dur: 1.5 },
        { kind: "say", speaker: "brat", emotion: "angry", text: "Катись отсюда нахуй, нищета, даже на проезд денег нету!" },
        { kind: "kick_stairs", dur: 0.9 },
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
      rt.passengers = rt.passengers.filter((p) => p !== pax);
      rt.flyingObjects.push({
        img: pax.img,
        x: pax.x,
        y: pax.y - 36,
        vx: 35,
        vy: -420,
        rot: 0,
        vr: 11.5,
        h: 108,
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
        h: 108,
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
    closeFareOverlayForce();
    renderRouteHud();
  }

  function finalizeDepotArrival() {
    rt.active = false;
    rt.phase = "idle";
    rt.chapterBannerTimer = 0;
    rt.departStationKey = null;
    rt.departSlideProgress = 0;
    rt.camZoom = 1;
    stopTramRideAudioImmediate();
    setCutsceneHudHidden(false);
    const e = els();
    if (e.routeHud) e.routeHud.classList.add("hidden");
    if (e.chapterBanner) {
      e.chapterBanner.classList.add("hidden");
      e.chapterBanner.classList.remove("fading");
    }
    if (e.confettiLayer) e.confettiLayer.innerHTML = "";
    closeFareOverlayForce();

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

    if (nextBtn) nextBtn.addEventListener("click", onNext);
    if (closeBtn) closeBtn.addEventListener("click", grantOnce, { once: true });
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
      dc.emotion === "laugh" ? s.cloudLaugh : dc.emotion === "shrug" ? s.cloudShrug : s.cloudCalm;
    const bob = Math.sin(performance.now() * 0.0028) * 6;
    ctx.save();
    ctx.globalAlpha *= dc.alpha;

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
        if (p.seated) p.facing = p.seatFacing || 1;
      }
    }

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
      if (dist < 10 || ev.stepTimer <= 0) advanceActiveEventStep();
      return;
    }

    if (step.kind === "grab_flip_shake" && ev.pax) {
      ev.stepTimer -= dt;
      ev.pax.x = rt.brat.x - 36 + Math.sin(rt.time * 42) * 8;
      ev.pax.y = rt.brat.y - 12 + Math.cos(rt.time * 36) * 5;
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
    if (ev.stepTimer <= 0) advanceActiveEventStep();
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
    if (!rt.active) {
      updateTramRideAudio(dt);
      return;
    }
    rt.time += dt;
    updateEffects(dt);
    updateTramRideAudio(dt);

    if (rt.chapterBannerTimer > 0) {
      rt.chapterBannerTimer -= dt;
      const eBan = els();
      if (rt.chapterBannerTimer <= 0) {
        rt.chapterBannerTimer = 0;
        if (eBan.chapterBanner) {
          eBan.chapterBanner.classList.add("hidden");
          eBan.chapterBanner.classList.remove("fading");
        }
        if (eBan.confettiLayer) eBan.confettiLayer.innerHTML = "";
        renderRouteHud();
      } else if (rt.chapterBannerTimer < 0.6 && eBan.chapterBanner) {
        eBan.chapterBanner.classList.add("fading");
      }
    }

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
      rt.wheelAngle = (rt.cutTramX - 175) / 28.0;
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
        rt.phase = "cruising";
        rt.speedFactor = 1;
        if (!save.chapter2BannerShown) {
          save.chapter2BannerShown = true;
          persistSave();
          rt.chapterBannerTimer = 10.0;
          const e = els();
          if (e.chapterBanner) {
            e.chapterBanner.classList.remove("hidden");
            e.chapterBanner.classList.remove("fading");
          }
          spawnChapterConfetti();
          playFanfareSfx();
        } else {
          rt.chapterBannerTimer = 0;
        }
        renderRouteHud();
      }
      return;
    }

    if (rt.phase === "depot_arrive") {
      rt.phaseTimer -= dt;
      const p = clamp(1 - rt.phaseTimer / 2.1, 0, 1);
      const ease = 1 - Math.pow(1 - p, 2.2);
      rt.cutTramX = 1180 + (175 - 1180) * ease;
      rt.wheelAngle = (rt.cutTramX - 175) / 28.0;
      if (rt.phaseTimer <= 0) finalizeDepotArrival();
      return;
    }

    updatePassengers(dt);

    const targetZoom = rt.activeEvent ? 1.32 : 1.0;
    const targetFx = rt.activeEvent ? clamp(rt.brat.x * 0.88 + 77, 290, 990) : 640;
    const targetFy = rt.activeEvent ? clamp(rt.brat.y * 0.88 + 52 - 35, 220, 490) : 360;
    rt.camZoom += (targetZoom - rt.camZoom) * Math.min(1, dt * 6);
    rt.camFocusX += (targetFx - rt.camFocusX) * Math.min(1, dt * 6);
    rt.camFocusY += (targetFy - rt.camFocusY) * Math.min(1, dt * 6);

    if (rt.phase === "event") {
      rt.speedFactor = rt.activeEvent && rt.activeEvent.savedPhase === "cruising" ? 0.65 : 0;
      const distDelta = rt.speedFactor * 290 * dt;
      rt.worldOffset += distDelta;
      rt.wheelAngle += distDelta / 26.6;
      updateActiveEvent(dt);
      return;
    }

    if (rt.phase === "stop_boarding") {
      rt.speedFactor = 0;
      if (rt.boardingCursor < rt.boardingQueue.length) {
        rt.boardingDelay -= dt;
        if (rt.boardingDelay <= 0) proceedNextBoardingStep();
      }
      return;
    }

    if (rt.phase === "stop_fare" || rt.phase === "brat_hire_dialog") {
      rt.speedFactor = 0;
      return;
    }

    if (rt.phase === "cruising") {
      rt.legTimer -= dt;
      if (save.bratHired && !rt.activeEvent) {
        const noticed = rt.passengers.find(
          (p) => p.evaderKind === "zayats" && p.evaderState === "ignored" && p.evaderStopsLeft <= 0
        );
        if (noticed && rt.legTimer < rt.legDuration - 1.5) {
          startZayatsConfrontEvent(noticed);
          return;
        }
      }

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
          rt.babkaChatCooldown = 8.0 + Math.random() * 4.0;
        }
      }

      if (rt.departStationKey && rt.departSlideProgress > 0) {
        rt.departSlideProgress += dt / 4.2;
        if (rt.departSlideProgress >= 1) {
          rt.departStationKey = null;
          rt.departSlideProgress = 0;
        }
      }

      const approachWindow = Math.min(6.0, rt.legDuration * 0.28);
      if (rt.legTimer <= approachWindow) {
        rt.stationApproach = clamp(1 - rt.legTimer / approachWindow, 0, 1);
        rt.speedFactor = clamp(rt.legTimer / approachWindow, 0.14, 1);
      } else {
        rt.stationApproach = 0;
        rt.speedFactor = 1;
      }
      const distDelta = 340 * rt.speedFactor * dt;
      rt.worldOffset += distDelta;
      rt.wheelAngle += distDelta / 26.6;

      if (rt.legTimer <= 0) {
        const leg = LEGS[rt.legIdx];
        if (!leg || leg.to === "depot") {
          const finalZayats =
            save.bratHired && !rt.activeEvent ? rt.passengers.find((p) => p.evaderKind === "zayats") : null;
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

  function drawTiledPanoramaImg(ctx, img, W, targetY, targetH, scrollPx, alpha) {
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    const sx = ((scrollPx % natW) + natW) % natW;
    const w1 = Math.min(W, natW - sx);
    const w2 = W - w1;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha *= alpha;
    if (w1 > 0) {
      ctx.drawImage(img, sx, 0, w1, natH, 0, targetY, w1, targetH);
    }
    if (w2 > 0) {
      ctx.drawImage(img, 0, 0, w2, natH, w1, targetY, w2, targetH);
    }
    ctx.restore();
  }

  function drawSequentialPanorama(ctx, W, targetY, targetH, offset) {
    const info = getPassingLocationInfo();
    if (info.p1) {
      drawTiledPanoramaImg(ctx, info.p1, W, targetY, targetH, offset * 0.68, 1);
    }
    if (info.p2 && info.blend > 0.01) {
      drawTiledPanoramaImg(ctx, info.p2, W, targetY, targetH, offset * 0.68, info.blend);
    }
    return info.biome;
  }

  function drawTexturedTrackBed(ctx, W, topY, height, offset) {
    if (!trackBedTile) return;
    const tw = trackBedTile.width;
    const shift = ((offset % tw) + tw) % tw;
    for (let x = -tw; x < W + tw; x += tw) {
      ctx.drawImage(trackBedTile, Math.round(x - shift), topY, tw, height);
    }
  }

  function drawAmbientParticlesLayer(ctx, biome) {
    if (biome === "murino" || biome === "border") {
      ctx.fillStyle = "rgba(241, 245, 249, 0.72)";
      for (const sf of rt.snowflakes) {
        ctx.beginPath();
        ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === "mytishchi") {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.52)";
      ctx.lineWidth = 1.6;
      for (const bb of rt.bubbles) {
        ctx.beginPath();
        ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawStationTransitionLayer(ctx, W, targetY, targetH, clipBottomY) {
    const leg = LEGS[Math.min(rt.legIdx, LEGS.length - 1)];
    const isStopped =
      rt.phase === "stop_boarding" ||
      rt.phase === "stop_fare" ||
      rt.phase === "brat_hire_dialog" ||
      (rt.phase === "event" && rt.speedFactor < 0.1);

    ctx.save();
    if (clipBottomY && clipBottomY > targetY) {
      ctx.beginPath();
      ctx.rect(0, targetY, W, clipBottomY - targetY);
      ctx.clip();
    }

    // 1. Departing station gently slides off left with wide feathered edge blend
    if (!isStopped && rt.departStationKey && rt.departSlideProgress > 0 && rt.departSlideProgress < 1) {
      const depImg = routeSprites[rt.departStationKey];
      const depF = depImg ? getFeatheredStationCanvas(rt.departStationKey, depImg) : null;
      if (depF) {
        const p = clamp(rt.departSlideProgress, 0, 1);
        const slideX = -Math.pow(p, 1.2) * (W + 140);
        const fadeOut = p > 0.65 ? clamp(1 - (p - 0.65) / 0.35, 0, 1) : 1;
        ctx.save();
        ctx.globalAlpha = fadeOut;
        ctx.drawImage(depF, slideX, targetY, W, targetH);
        ctx.restore();
      }
    }

    // 2. Approaching / stopped station glides in from right with feathered left/right glow
    if (isStopped) {
      const stMeta = STATIONS[rt.currentStopId];
      const stImg = stMeta && stMeta.bgKey ? routeSprites[stMeta.bgKey] : null;
      if (stImg && stImg.complete && stImg.naturalWidth > 0) {
        ctx.drawImage(stImg, 0, targetY, W, targetH);
      }
    } else if (rt.stationApproach > 0.005 && leg && leg.to !== "depot") {
      const stMeta = STATIONS[leg.to];
      const stKey = stMeta ? stMeta.bgKey : null;
      const stImg = stKey ? routeSprites[stKey] : null;
      if (stImg && stImg.complete && stImg.naturalWidth > 0) {
        const feat = getFeatheredStationCanvas(stKey, stImg);
        const app = clamp(rt.stationApproach, 0, 1);
        const stSlideX = Math.pow(1 - app, 1.35) * (W + 140);
        if (feat) {
          ctx.save();
          ctx.globalAlpha = clamp(app * 1.45, 0, 1);
          ctx.drawImage(feat, stSlideX, targetY, W, targetH);
          ctx.restore();
        }
        if (app > 0.78) {
          ctx.save();
          ctx.globalAlpha = clamp((app - 0.78) / 0.22, 0, 1);
          ctx.drawImage(stImg, stSlideX, targetY, W, targetH);
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  function drawExteriorRouteView(ctx, W, H) {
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

    // 1. Sequential hand-inked location panorama behind tracks (y=0..620)
    const biome = drawSequentialPanorama(ctx, W, 0, 620, rt.worldOffset);

    // 2. Smoothly feathered approaching/departing Station backdrop
    drawStationTransitionLayer(ctx, W, 0, 616, 616);

    // 3. Textured granite ballast + sleepers + glossy twin steel rails (y=572..720)
    drawTexturedTrackBed(ctx, W, 572, 148, rt.worldOffset);
    drawAmbientParticlesLayer(ctx, biome);

    // 4. Overhead steel catenary poles & copper contact wire (y=230)
    const poleSpan = 360;
    const poleShift = ((rt.worldOffset % poleSpan) + poleSpan) % poleSpan;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    for (let x = -poleSpan; x < W + poleSpan; x += poleSpan) {
      const px = x - poleShift;
      ctx.fillStyle = "#475569";
      ctx.fillRect(px - 4, 155, 8, 424);
      ctx.beginPath();
      ctx.moveTo(px, 195);
      ctx.lineTo(px + 34, 195);
      ctx.lineTo(px, 232);
      ctx.stroke();
    }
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

    if (rt.speedFactor > 0.45) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 1.8;
      for (const sl of rt.speedLines) {
        const sx = (((sl.x - rt.worldOffset * 2.1) % (W + 200)) + W + 200) % (W + 200) - 100;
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
    const movingActive = (withMotionShake && rt.speedFactor > 0.03) || rt.phase === "cut_rollout" || rt.phase === "depot_arrive";
    const shakeMul = withMotionShake ? rt.speedFactor : rt.phase === "cut_rollout" ? 0.85 : 0.25;

    const jolt = movingActive && Math.sin(rt.time * 4.2) > 0.94 ? 2.2 * shakeMul : 0;
    const shakeY = movingActive ? Math.sin(rt.time * 24) * 1.35 * shakeMul + Math.cos(rt.time * 13) * 0.75 * shakeMul + jolt : 0;
    const shakeX = movingActive ? Math.sin(rt.time * 17) * 0.8 * shakeMul : 0;

    const tx = tramLeft + shakeX;
    const ty = tramBottom - tramH + shakeY;
    const roofContactY = ty + 8;
    const sx = tramW / NATIVE_TRAM_W;
    const sy = tramH / NATIVE_TRAM_H;

    // Ground cast shadow
    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 18, 0.56)";
    ctx.beginPath();
    ctx.ellipse(tx + tramW * 0.5, tramBottom + 4, tramW * 0.48, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark recessed wheel-well arch shadows behind rear & front bogie openings
    ctx.fillStyle = "#101419";
    ctx.fillRect(tx + 174 * sx, ty + 224 * sy, 210 * sx, 50 * sy);
    ctx.fillRect(tx + 644 * sx, ty + 224 * sy, 210 * sx, 50 * sy);

    // 1. Physically spinning Tatra wheels synchronized to distance travelled!
    const bogieBounces = [
      movingActive ? Math.sin(rt.time * 29 + 1.4) * 1.1 * shakeMul : 0,
      movingActive ? Math.sin(rt.time * 29) * 1.1 * shakeMul : 0,
    ];
    const wImg = routeSprites.tramWheel;
    if (wImg && wImg.complete && wImg.naturalWidth > 0) {
      for (const ax of AXLES_NATIVE) {
        const cx = tx + ax.x * sx;
        const cy = tramBottom - (NATIVE_TRAM_H - ax.y) * sy + bogieBounces[ax.bogie] * 0.35;
        const dSize = ax.r * 2 * sx;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rt.wheelAngle);
        ctx.drawImage(wImg, -dSize * 0.5, -dSize * 0.5, dSize, dSize);
        ctx.restore();

        // Warm orange-amber wheel-rail friction sparks when braking into station
        if (withMotionShake && rt.stationApproach > 0.25 && rt.speedFactor > 0.14 && Math.sin(rt.time * 47 + ax.x) > 0.55) {
          ctx.fillStyle = "rgba(251, 146, 60, 0.9)";
          ctx.beginPath();
          ctx.arc(cx - dSize * 0.35, tramBottom - 1, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 2. Stationary spring-bouncing hand-inked bogie trucks & underbody traction motor
    const bogImg = routeSprites.tramBogieFrame;
    if (bogImg && bogImg.complete && bogImg.naturalWidth > 0) {
      ctx.drawImage(bogImg, tx + 171 * sx, ty + 223 * sy + bogieBounces[0], 216 * sx, 64 * sy);
      ctx.drawImage(bogImg, tx + 640 * sx, ty + 223 * sy + bogieBounces[1], 216 * sx, 64 * sy);
    }
    if (s.tramMountedMotor && s.tramMountedMotor.complete && s.tramMountedMotor.naturalWidth > 0) {
      const mImg = s.tramMountedMotor;
      const mh = Math.round(tramH * 0.135);
      const mw = Math.round((mImg.naturalWidth / mImg.naturalHeight) * mh);
      ctx.drawImage(mImg, tx + tramW * 0.66 - mw / 2, ty + tramH * 0.84 + bogieBounces[1], mw, mh);
    }

    // 3. Dolphin Tram green wave hull skirt ON TOP of wheel tops so wheels spin INSIDE curved arches!
    const hullImg =
      routeSprites.tramExteriorSkirt && routeSprites.tramExteriorSkirt.complete && routeSprites.tramExteriorSkirt.naturalWidth > 0
        ? routeSprites.tramExteriorSkirt
        : s.tramExterior;
    if (hullImg && hullImg.complete && hullImg.naturalWidth > 0) {
      ctx.drawImage(hullImg, tx, ty, tramW, tramH);
    }

    // HV roof busbar + resistor cabinet + 2 swaying Pantographs maintaining wire contact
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

        if (withMotionShake && rt.speedFactor > 0.3 && Math.sin(rt.time * 31 + idx * 7) > 0.88) {
          ctx.fillStyle = "rgba(186, 230, 253, 0.92)";
          ctx.beginPath();
          ctx.arc(px + sway * 40, catenaryY, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const dirLabel = legDirectionLabel();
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

  function legDirectionLabel() {
    const leg = LEGS[Math.min(rt.legIdx, LEGS.length - 1)];
    return leg && leg.direction === "return" ? "→ МУРИНО" : "→ МОЛОЧНОЕ";
  }

  function drawWorldCharacter(ctx, img, x, y, targetH, facing, walking, walkPhase, scaleY, rotation, alpha, maxW, maxH) {
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    let drawH = maxH ? Math.min(targetH, maxH) : targetH;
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
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 18, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y - drawH * 0.5 - bob);
    if (rotation) ctx.rotate(rotation);
    ctx.rotate(tilt);
    ctx.scale(facing || 1, scaleY || 1);
    ctx.drawImage(img, -w / 2, -drawH / 2, w, drawH);
    ctx.restore();
  }

  function drawSeatedPassenger(ctx, p) {
    const img = p.img;
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    const crop = p.seatCrop || [0, 0, 1, 1];
    const sx = Math.round(natW * crop[0]);
    const sy = Math.round(natH * crop[1]);
    const sw = Math.max(8, Math.round(natW * crop[2]));
    const sh = Math.max(8, Math.round(natH * crop[3]));

    const isRear = p.seatRow === "rear";
    const targetH = (isRear ? 68 : 74) * (p.seatScale || 1);
    const maxW = (isRear ? 62 : 68) * (p.seatScale || 1);
    const k = Math.min(maxW / sw, targetH / sh);
    const drawW = sw * k;
    const drawH = sh * k;
    const baseY = p.y + (p.seatDy || 0);
    const bob = Math.sin(rt.time * 2.4 + p.id * 1.7) * 0.55;

    ctx.save();
    ctx.globalAlpha *= p.alpha !== undefined ? p.alpha : 1;

    // Lower seat row clips cleanly behind yellow inner cutaway wall (y <= 457)
    if (p.seatRow === "lower") {
      ctx.beginPath();
      ctx.rect(p.x - 62, p.y - 115, 124, 457 - (p.y - 115));
      ctx.clip();
    }

    // Grounded cushion contact AO shadow beneath lap/base
    ctx.fillStyle = "rgba(12, 8, 5, 0.54)";
    ctx.beginPath();
    ctx.ellipse(p.x, baseY - 2, drawW * 0.44, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Seat passenger facing forward (+1 toward cab) with gentle lean back against backrest
    ctx.translate(p.x, baseY - drawH * 0.5 + bob);
    ctx.rotate(-0.035);
    ctx.scale(p.seatFacing || 1, 1);
    ctx.drawImage(img, sx, sy, sw, sh, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

    // Subtle soft cushion-shadow feather along bottom edge so flat cutouts sit naturally in seat
    const lapGrad = ctx.createLinearGradient(0, drawH * 0.5 - 7, 0, drawH * 0.5 + 1);
    lapGrad.addColorStop(0, "rgba(16, 10, 6, 0)");
    lapGrad.addColorStop(1, "rgba(16, 10, 6, 0.42)");
    ctx.fillStyle = lapGrad;
    ctx.beginPath();
    ctx.roundRect(-drawW * 0.46, drawH * 0.5 - 7, drawW * 0.92, 8, 4);
    ctx.fill();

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
    let by = clamp(y - boxH - 12, 112, H - boxH - 22);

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

  function drawInteriorBackgroundWorld(ctx, W, H) {
    const leg = LEGS[Math.min(rt.legIdx, LEGS.length - 1)];
    const loc = getPassingLocationInfo();
    const biome = loc.biome;
    const isStopped =
      rt.phase === "stop_boarding" ||
      rt.phase === "stop_fare" ||
      rt.phase === "brat_hire_dialog" ||
      (rt.phase === "event" && rt.speedFactor < 0.1);

    // 1. Top scenery strip (Y = 0..368): scrolling location panorama + feathered approaching/departing Station
    drawSequentialPanorama(ctx, W, 0, 382, rt.worldOffset);
    drawStationTransitionLayer(ctx, W, 0, 382, 366);

    // 2. Full 3/4 top-down twin parallel rails + biome tramway surface (Y = 342..720)
    const activeStopBiome = isStopped && STATIONS[rt.currentStopId] ? STATIONS[rt.currentStopId].biome || biome : biome;
    const trackTile = interiorTrackTiles[activeStopBiome] || interiorTrackTiles.murino;
    if (trackTile) {
      const tw = trackTile.width;
      const shift = (((rt.worldOffset * 1.05) % tw) + tw) % tw;
      for (let x = -tw; x < W + tw; x += tw) {
        ctx.drawImage(trackTile, Math.round(x - shift), 342, tw, trackTile.height);
      }
    }

    // Soft sky-ground seam feather along upper track shoulder (Y = 338..356)
    const shoulderBlend = ctx.createLinearGradient(0, 338, 0, 358);
    const shCol = activeStopBiome === "mytishchi" ? "21, 128, 61" : activeStopBiome === "molochnoe" ? "65, 58, 45" : "36, 44, 51";
    shoulderBlend.addColorStop(0, `rgba(${shCol}, 0)`);
    shoulderBlend.addColorStop(1, `rgba(${shCol}, 0.85)`);
    ctx.fillStyle = shoulderBlend;
    ctx.fillRect(0, 338, W, 20);

    // 3. Foreground boarding platform sliding in smoothly on station approach / out on departure
    let platAlpha = 0;
    let platX = 0;
    let platBiome = activeStopBiome;
    if (isStopped) {
      platAlpha = 1;
      platX = 0;
    } else if (rt.stationApproach > 0.02 && leg && leg.to !== "depot") {
      platAlpha = clamp(rt.stationApproach * 1.3, 0, 1);
      platX = Math.pow(1 - clamp(rt.stationApproach, 0, 1), 1.35) * (W + 140);
      platBiome = (STATIONS[leg.to] && STATIONS[leg.to].biome) || biome;
    } else if (rt.departStationKey && rt.departSlideProgress > 0 && rt.departSlideProgress < 1) {
      const p = clamp(rt.departSlideProgress, 0, 1);
      platAlpha = p > 0.65 ? clamp(1 - (p - 0.65) / 0.35, 0, 1) : 1;
      platX = -Math.pow(p, 1.2) * (W + 140);
    }

    if (platAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = platAlpha;
      const px0 = 0;
      const pw = W;
      const drawPlank = ctx.createLinearGradient(platX, 0, platX + 180, 0);
      const basePlat = platBiome === "mytishchi" ? "14, 116, 144" : platBiome === "molochnoe" ? "75, 56, 42" : "51, 65, 85";
      const linePlat = platBiome === "mytishchi" ? "34, 211, 238" : platBiome === "molochnoe" ? "161, 98, 7" : "234, 179, 8";
      drawPlank.addColorStop(0, `rgba(${basePlat}, 0)`);
      drawPlank.addColorStop(1, `rgba(${basePlat}, 1)`);
      ctx.fillStyle = drawPlank;
      ctx.fillRect(platX + px0, 562, pw, 158);
      const lineGrad = ctx.createLinearGradient(platX, 0, platX + 180, 0);
      lineGrad.addColorStop(0, `rgba(${linePlat}, 0)`);
      lineGrad.addColorStop(1, `rgba(${linePlat}, 1)`);
      ctx.fillStyle = lineGrad;
      ctx.fillRect(platX + px0, 566, pw, 5);
      ctx.restore();
    }

    drawAmbientParticlesLayer(ctx, biome);
  }

  function drawInteriorBogieWheels(ctx, withClip, wheelAngle, bogieBounce0, bogieBounce1) {
    const wImg = routeSprites.tramWheel;
    const bogImg = routeSprites.tramBogieFrame;
    const arches = [
      { x0: 320, x1: 490, wx1: 360, wx2: 452, bounce: bogieBounce0 },
      { x0: 752, x1: 924, wx1: 792, wx2: 884, bounce: bogieBounce1 },
    ];
    for (const a of arches) {
      const cx = (a.x0 + a.x1) * 0.5;
      ctx.save();
      if (withClip) {
        ctx.beginPath();
        ctx.moveTo(a.x0, 563);
        ctx.quadraticCurveTo(a.x0 + 8, 528, cx, 526);
        ctx.quadraticCurveTo(a.x1 - 8, 528, a.x1, 563);
        ctx.closePath();
        ctx.clip();
      }

      ctx.fillStyle = "#0e1217";
      ctx.fillRect(a.x0 - 2, 524, a.x1 - a.x0 + 4, 42);

      if (wImg && wImg.complete && wImg.naturalWidth > 0) {
        const dW = 54;
        for (const wx of [a.wx1, a.wx2]) {
          ctx.save();
          ctx.translate(wx, 549 + a.bounce * 0.35);
          ctx.scale(1, 0.68);
          ctx.rotate(wheelAngle);
          ctx.drawImage(wImg, -dW * 0.5, -dW * 0.5, dW, dW);
          ctx.restore();
        }
      }
      if (bogImg && bogImg.complete && bogImg.naturalWidth > 0) {
        ctx.drawImage(bogImg, a.x0 - 2, 526 + a.bounce, a.x1 - a.x0 + 4, 41);
      }

      const archAo = ctx.createLinearGradient(0, 524, 0, 540);
      archAo.addColorStop(0, "rgba(6, 10, 14, 0.72)");
      archAo.addColorStop(1, "rgba(6, 10, 14, 0)");
      ctx.fillStyle = archAo;
      ctx.fillRect(a.x0 - 2, 524, a.x1 - a.x0 + 4, 16);
      ctx.restore();
    }
  }

  function drawInteriorRouteView(ctx, W, H) {
    const s = (api && api.sprites) || {};
    const mq = window.MurinoMilkQuest;
    const installed = mq && mq.getInstalledMap ? mq.getInstalledMap() : { battery: true, sandbox: true, fuse: true, controller: true };
    const inDepotCutscene = rt.phase === "cut_walk" || rt.phase === "cut_sit";

    if (!inDepotCutscene) {
      drawInteriorBackgroundWorld(ctx, W, H);
    }

    const hullScale = inDepotCutscene ? 1.0 : 0.88;
    const hullOffX = inDepotCutscene ? 0 : (1 - hullScale) * W * 0.5; // 76.8
    const hullOffY = inDepotCutscene ? 0 : 48;

    const isMoving =
      !inDepotCutscene &&
      (rt.phase === "cruising" || (rt.activeEvent && rt.activeEvent.savedPhase === "cruising"));
    const jolt = isMoving && Math.sin(rt.time * 4.2) > 0.94 ? 2.1 * rt.speedFactor : 0;
    const vibX = isMoving ? Math.sin(rt.time * 24) * 1.2 * rt.speedFactor : 0;
    const vibY = isMoving ? Math.cos(rt.time * 31) * 1.5 * rt.speedFactor + jolt : 0;
    const swayRot = isMoving ? Math.sin(rt.time * 7.5) * 0.0018 * rt.speedFactor : 0;
    const bogieBounce0 = isMoving ? Math.sin(rt.time * 29 + 1.4) * 1.1 * rt.speedFactor : 0;
    const bogieBounce1 = isMoving ? Math.sin(rt.time * 29) * 1.1 * rt.speedFactor : 0;

    ctx.save();
    if (rt.camZoom > 1.005) {
      ctx.translate(W / 2, H / 2);
      ctx.scale(rt.camZoom, rt.camZoom);
      ctx.translate(
        -clamp(rt.camFocusX, W / (2 * rt.camZoom), W - W / (2 * rt.camZoom)),
        -clamp(rt.camFocusY, H / (2 * rt.camZoom), H - H / (2 * rt.camZoom))
      );
    }

    ctx.translate(hullOffX + vibX, hullOffY + vibY);
    if (swayRot) {
      ctx.translate(W * 0.5 * hullScale, H * 0.5 * hullScale);
      ctx.rotate(swayRot);
      ctx.translate(-W * 0.5 * hullScale, -H * 0.5 * hullScale);
    }
    ctx.scale(hullScale, hullScale);

    if (!inDepotCutscene) {
      // Ground shadow under moving interior shell
      ctx.fillStyle = "rgba(8, 12, 18, 0.45)";
      ctx.beginPath();
      ctx.ellipse(640, 566, 560, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw spinning Tatra wheels & spring-bouncing bogie trucks BEHIND tramInteriorCutout arches!
      drawInteriorBogieWheels(ctx, false, rt.wheelAngle, bogieBounce0, bogieBounce1);
    }

    const hullImg = inDepotCutscene
      ? s.tramInteriorBg
      : routeSprites.tramInteriorCutout && routeSprites.tramInteriorCutout.complete && routeSprites.tramInteriorCutout.naturalWidth > 0
      ? routeSprites.tramInteriorCutout
      : s.tramInteriorBg;
    if (hullImg && hullImg.complete && hullImg.naturalWidth > 0) {
      ctx.drawImage(hullImg, 0, 0, W, H);
    }

    if (inDepotCutscene) {
      drawInteriorBogieWheels(ctx, true, 0, 0, 0);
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

    // Subtle overhead-pole shadow stripes sweeping across cabin floor while moving
    if (isMoving && rt.speedFactor > 0.15) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(105, 220, 1010, 295, 28);
      ctx.clip();
      const shadowSpan = 360;
      const shShift = ((rt.worldOffset * 1.1) % shadowSpan + shadowSpan) % shadowSpan;
      ctx.fillStyle = "rgba(10, 15, 24, 0.08)";
      for (let x = -shadowSpan; x < W + shadowSpan; x += shadowSpan) {
        ctx.beginPath();
        ctx.moveTo(x - shShift, 220);
        ctx.lineTo(x - shShift + 28, 220);
        ctx.lineTo(x - shShift - 35, 515);
        ctx.lineTo(x - shShift - 63, 515);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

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

    // Y-sort diverse 30-roster passengers + clean bust-only Brother conductor!
    const actors = [];
    for (const p of rt.passengers) {
      const sittingClean = p.seated && !p.walking && Math.abs(p.rotation || 0) < 0.05 && (p.scaleY || 1) > 0;
      actors.push({
        sortY: p.y,
        fn: () => {
          if (sittingClean) {
            drawSeatedPassenger(ctx, p);
          } else {
            drawWorldCharacter(ctx, p.img, p.x, p.y, 114, p.facing, p.walking, p.walkPhase, p.scaleY, p.rotation, p.alpha, 74, 114);
          }
        },
      });
    }
    if (save.bratHired) {
      actors.push({
        sortY: rt.brat.y,
        fn: () => {
          const bImg =
            rt.brat.emotion === "angry"
              ? routeSprites.bratAngry
              : rt.brat.emotion === "wave"
              ? routeSprites.bratWave
              : routeSprites.bratWorld || routeSprites.bratNeutral;
          drawWorldCharacter(ctx, bImg, rt.brat.x, rt.brat.y, 96, rt.brat.facing, rt.brat.walking, rt.brat.walkPhase, 1, 0, 1, 90, 96);
          if (rt.brat.hasGun && routeSprites.gunPm && routeSprites.gunPm.complete) {
            ctx.save();
            ctx.translate(rt.brat.x + rt.brat.facing * 26, rt.brat.y - 44);
            ctx.scale(rt.brat.facing, 1);
            ctx.drawImage(routeSprites.gunPm, -14, -14, 38, 28);
            ctx.restore();
          }
        },
      });
    }
    actors.sort((a, b) => a.sortY - b.sortY);
    for (const a of actors) a.fn();

    for (const c of rt.looseCoins) {
      if (routeSprites.fogCoin && routeSprites.fogCoin.complete) {
        ctx.drawImage(routeSprites.fogCoin, c.x - 11, c.y - 11, 22, 22);
      }
    }
    for (const f of rt.flyingObjects) {
      drawWorldCharacter(ctx, f.img, f.x, f.y, f.h, 1, false, 0, 1, f.rot, f.alpha, 78, f.h);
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

    // Screen-mapped foreground speech bubbles aligned above scaled speakers & strictly clear of HUD
    const toScreenX = (wx) => hullOffX + wx * hullScale;
    const toScreenY = (wy) => hullOffY + wy * hullScale;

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
          : null;
        const name = isBrat ? "Брат (Кондуктор)" : rt.activeEvent.pax ? rt.activeEvent.pax.name : "Пассажир";
        drawWorldSpeechBubble(
          ctx,
          W,
          H,
          speakerObj ? toScreenX(speakerObj.x) : W * 0.5,
          speakerObj ? toScreenY(speakerObj.y - (speakerObj.seated ? 80 : 102)) : H * 0.5,
          name,
          step.text,
          pImg,
          isBrat ? "#fde047" : "#38bdf8"
        );
      }
    } else if (rt.babkaChatBubble && rt.babkaChatBubble.speaker) {
      const sp = rt.babkaChatBubble.speaker;
      drawWorldSpeechBubble(ctx, W, H, toScreenX(sp.x), toScreenY(sp.y - 78), sp.name, rt.babkaChatBubble.text, null, "#f472b6");
    }
  }

  function draw(ctx, W, H) {
    if (!rt.active) return;
    if (rt.viewMode === "exterior") {
      drawExteriorRouteView(ctx, W, H);
    } else {
      drawInteriorRouteView(ctx, W, H);
    }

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

  function _debugSetLegDuration(sec) {
    debugLegDuration = Number(sec) || 0;
  }

  function _debugSkipLeg() {
    if (!rt.active) return;
    if (rt.phase === "cut_walk" || rt.phase === "cut_sit" || rt.phase === "cut_rollout") {
      rt.chapterBannerTimer = 0;
      const e = els();
      if (e.chapterBanner) {
        e.chapterBanner.classList.add("hidden");
        e.chapterBanner.classList.remove("fading");
      }
      if (e.confettiLayer) e.confettiLayer.innerHTML = "";
      rt.phase = "cruising";
      rt.speedFactor = 1;
      rt.legTimer = 0.05;
      renderRouteHud();
      return;
    }
    if (rt.phase === "cruising") {
      rt.legTimer = 0.05;
    } else if (rt.phase === "stop_boarding" || rt.phase === "stop_fare") {
      closeFareOverlayForce();
      rt.boardingCursor = rt.boardingQueue.length;
      advanceAfterStop();
    } else if (rt.phase === "depot_arrive") {
      rt.phaseTimer = 0.02;
    }
  }

  function _debugFastForwardBanner(remSec) {
    if (!rt.active || rt.chapterBannerTimer <= 0) return;
    rt.chapterBannerTimer = Math.max(0.05, Number(remSec) || 0.05);
  }

  function _debugSetLegProgress(legIdx, progress01) {
    if (!rt.active) return;
    rt.legIdx = clamp(legIdx, 0, LEGS.length - 1);
    rt.phase = "cruising";
    rt.legDuration = 35;
    rt.legTimer = clamp(1 - progress01, 0.05, 1) * rt.legDuration;
    rt.stationApproach = 0;
    rt.departStationKey = null;
    rt.departSlideProgress = 0;
    rt.speedFactor = 1;
    renderRouteHud();
  }

  function _debugTriggerEvent(kind) {
    if (!rt.active) return false;
    save.bratHired = true;
    persistSave();
    if (kind === "priora") {
      const entry = pickUniqueRosterEntry(["priora"], null);
      const pax = spawnPassenger({ entry, paid: false, evaderKind: "priora" });
      pax.x = pax.targetX; pax.y = pax.targetY; pax.walking = false;
      startPrioraEvent(pax);
      return true;
    }
    if (kind === "zayats") {
      const entry = pickUniqueRosterEntry(["myt", "ded", "local"], null);
      const pax = spawnPassenger({ entry, paid: false, evaderKind: "zayats", destLeg: rt.legIdx + 1 });
      pax.x = pax.targetX; pax.y = pax.targetY; pax.walking = false;
      pax.evaderStopsLeft = 0;
      startZayatsConfrontEvent(pax);
      return true;
    }
    if (kind === "zayats_shake") {
      const pax =
        rt.passengers.find((p) => p.evaderKind === "zayats") ||
        spawnPassenger({ entry: pickUniqueRosterEntry(["babka", "ded", "local"], null), paid: false, evaderKind: "zayats", destLeg: rt.legIdx + 1 });
      pax.x = pax.targetX; pax.y = pax.targetY; pax.walking = false;
      startZayatsBoltAndShakeEvent(pax, null);
      return true;
    }
    return false;
  }

  function _debugForceTwoBabkas() {
    rt.passengers = rt.passengers.filter((p) => p.groupId !== "upper_left");
    const g = SEAT_GROUPS.find((x) => x.id === "upper_left") || SEAT_GROUPS[0];
    const b1Entry = PASSENGER_ROSTER.find((r) => r.id === "babka_1");
    const b2Entry = PASSENGER_ROSTER.find((r) => r.id === "babka_2");
    const b1 = spawnPassenger({
      entry: b1Entry,
      paid: true,
      forcedSeat: { seated: true, groupId: g.id, seatSubIdx: 0, seat: g.seats[0] },
    });
    const b2 = spawnPassenger({
      entry: b2Entry,
      paid: true,
      forcedSeat: { seated: true, groupId: g.id, seatSubIdx: 1, seat: g.seats[1] },
    });
    b1.x = b1.targetX; b1.y = b1.targetY; b1.walking = false; b1.facing = b1.seatFacing;
    b2.x = b2.targetX; b2.y = b2.targetY; b2.walking = false; b2.facing = b2.seatFacing;
    rt.babkaChatCooldown = 0;
    rt.babkaChatBubble = null;
  }

  function _debugForceBabkaPlusOther() {
    rt.passengers = rt.passengers.filter((p) => p.groupId !== "upper_left");
    const g = SEAT_GROUPS.find((x) => x.id === "upper_left") || SEAT_GROUPS[0];
    const b1 = spawnPassenger({
      entry: PASSENGER_ROSTER.find((r) => r.id === "babka_1"),
      paid: true,
      forcedSeat: { seated: true, groupId: g.id, seatSubIdx: 0, seat: g.seats[0] },
    });
    const other = spawnPassenger({
      entry: PASSENGER_ROSTER.find((r) => r.id === "guy_1"),
      paid: true,
      forcedSeat: { seated: true, groupId: g.id, seatSubIdx: 1, seat: g.seats[1] },
    });
    b1.x = b1.targetX; b1.y = b1.targetY; b1.walking = false; b1.facing = b1.seatFacing;
    other.x = other.targetX; other.y = other.targetY; other.walking = false; other.facing = other.seatFacing;
    rt.babkaChatBubble = null;
  }

  function _debugFillAllSeats(charIds) {
    rt.passengers = [];
    rt.babkaChatBubble = null;
    const slots = [];
    for (const g of SEAT_GROUPS) {
      for (let i = 0; i < g.seats.length; i++) {
        slots.push({ seated: true, groupId: g.id, seatSubIdx: i, seat: g.seats[i] });
      }
    }
    const ids = Array.isArray(charIds) && charIds.length ? charIds : PASSENGER_ROSTER.slice(0, slots.length).map((r) => r.id);
    for (let i = 0; i < slots.length && i < ids.length; i++) {
      const entry = PASSENGER_ROSTER.find((r) => r.id === ids[i]) || PASSENGER_ROSTER[i % PASSENGER_ROSTER.length];
      const p = spawnPassenger({ entry, paid: true, forcedSeat: slots[i] });
      p.x = p.targetX;
      p.y = p.targetY;
      p.walking = false;
      p.facing = p.seatFacing || 1;
    }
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
    _debugFastForwardBanner,
    _debugSetLegProgress,
    _debugTriggerEvent,
    _debugForceTwoBabkas,
    _debugForceBabkaPlusOther,
    _debugFillAllSeats,
    _debugFindChattingBabkaPair: findChattingBabkaPair,
    _debugGetWheelAngle: () => rt.wheelAngle,
    _debugGetPassengerIds: () => rt.passengers.map((p) => p.charId),
    _debugGetSnapshot: () => ({
      active: rt.active,
      phase: rt.phase,
      viewMode: rt.viewMode,
      legIdx: rt.legIdx,
      currentStopId: rt.currentStopId,
      legTimer: rt.legTimer,
      lastRolledDuration: rt.lastRolledDuration,
      chapter2BannerShown: save.chapter2BannerShown,
      chapterBannerTimer: rt.chapterBannerTimer,
      rideAudioVol: tramRideAudio ? tramRideAudio.volume : 0,
      rideAudioPaused: tramRideAudio ? tramRideAudio.paused : true,
      paxCount: rt.passengers.length,
      paxIds: rt.passengers.map((p) => p.charId),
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
      passingLocation: getPassingLocationInfo().label,
      wheelAngle: rt.wheelAngle,
    }),
  };
})();
