(() => {
  "use strict";

  const CANVAS_W = 1280;
  const CANVAS_H = 720;
  const STORAGE_KEY = "mellstroy_murino_follars_v1";
  const SETTINGS_KEY = "mellstroy_murino_settings_v1";
  const SKILL_BRATVA_KEY = "mellstroy_murino_skill_bratva_v1";
  const SKILL_TELEPORT_KEY = "mellstroy_murino_skill_teleport_v1";
  const TELEPORT_SKILL_COST = 500;
  const TELEPORT_DESTINATIONS = [
    { id: "yard1", name: "🏢 Двор 1 (Дед)", sub: "Старт • Подъезд", x: 280, y: 500 },
    { id: "shops_plaza", name: "🚗 Магазины и Приора", sub: "EblanShop • Касик Фога • WB", x: 1300, y: 535 },
    { id: "fog_shop", name: "🎰 Всё от Фога (Казино)", sub: "Слот-автомат 50–300 $F", x: 200, y: 535, sound: "shop" },
    { id: "eblan_shop", name: "🥬 EblanShop (Овощи)", sub: "Таджик Рустам", x: 220, y: 520, sound: "shop" },
    { id: "anteiku_cafe", name: "☕ Кофейня «Антейку»", sub: "Том Пёрл • Mr. Flug", x: 600, y: 540, sound: "shop" },
    { id: "wb_pvz", name: "📦 ПВЗ Wildberries", sub: "Смена с Чупепом", x: 780, y: 540, sound: "shop" },
    { id: "gunsmith_basement", name: "🔫 Подвал Кадырова", sub: "Тир • Оружейник", x: 220, y: 540, sound: "heavy" },
    { id: "playground_yard", name: "🛝 Двор с площадкой", sub: "Тайная Приора • Путь на завод", x: 1480, y: 520 },
    { id: "lit_arena", name: "⚡ Завод Литвина", sub: "Босс • Lit Energy", x: 240, y: 540, sound: "heavy" },
    { id: "mytishchi", name: "🫧 Мытищи", sub: "Frutiger Aero • Вышка • Пузырегенератор • Автомойка", x: 460, y: 585, requiresBoss: true },
    { id: "him_grad", name: "🧴 Хим град", sub: "Прачечная Мойдодыра • Лифт в Кабинет • Гига Мытя", x: 260, y: 590, requiresBoss: true },
    { id: "granitsa", name: "🚧 Граница • КПП Гига Мыти", sub: "КПП в депо • Зона грязней", x: 165, y: 540, requiresBoss: true },
    { id: "dorm_yard", name: "🎓 Общага универа", sub: "Общежитие №3", x: 1150, y: 520, requiresBoss: true },
    { id: "army_base", name: "🪖 Воинская часть", sub: "КПП • Прапорщик", x: 300, y: 520, requiresBoss: true },
    { id: "tram_depot", name: "🚋 Трамвайное депо", sub: "Трамвай в с. Молочное • Гига Мытя", x: 160, y: 615, requiresBoss: true },
  ];
  const NICK_KEY = "mellstroy_murino_nick_v1";
  const SERVER_KEY = "mellstroy_murino_server_v1";
  const INV_KEY = "mellstroy_murino_inv_v1";
  const WB_SAVE_KEY = "mellstroy_murino_wb_v1";
  const GUNSMITH_KEY = "mellstroy_murino_gunsmith_v1";
  const WEAPON_SKILL_KEY = "mellstroy_murino_wskill_v2";
  const MAX_WEAPON_LEVEL = 20;
  const RANGE_ENTRY_COST = 20;
  const LIT_BOSS_KEY = "mellstroy_murino_lit_boss_v2";
  const LIT_BOSS_RESPAWN_KEY = "mellstroy_murino_lit_respawn_v2";
  const LIT_BOSS_RESPAWN_MS = 60000;
  const PROMO_CODES_KEY = "mellstroy_murino_promo_codes_v1";
  const PROMO_CODES = {
    MELL50K: {
      follars: 50000,
      label: "+50 000 $F",
    },
  };
  const INTRO_COLS = 10;
  const INTRO_FW = 192;
  const INTRO_FH = 232;
  const INTRO_FRAMES = 98;
  const INTRO_DUR = 6.97;

  const VEGGIE_CATALOG = [
    { id: "melon", name: "Дыня", emoji: "🍈", price: 15, heal: 22, kind: "food" },
    { id: "cucumber", name: "Огурцы", emoji: "🥒", img: "assets/quest_cucumber.png", price: 8, heal: 10, kind: "food" },
    { id: "tomato", name: "Помидоры", emoji: "🍅", price: 9, heal: 12, kind: "food" },
    { id: "carrot", name: "Морковка", emoji: "🥕", price: 7, heal: 10, kind: "food" },
    { id: "cabbage", name: "Капуста", emoji: "🥬", price: 10, heal: 14, kind: "food" },
    { id: "onion", name: "Лук", emoji: "🧅", price: 6, heal: 8, kind: "food" },
    { id: "potato", name: "Картошка", emoji: "🥔", price: 8, heal: 11, kind: "food" },
    { id: "coffee", name: "Кофе 3в1", emoji: "☕", price: 14, heal: 16, speedBuff: 8, kind: "drink" },
  ];

  const DORM_CATALOG = [
    { id: "doshirak", name: "Доширак острый", emoji: "🍜", price: 16, heal: 26, kind: "food" },
    { id: "sausage_bun", name: "Сосиска в тесте", emoji: "🌭", price: 12, heal: 18, kind: "food" },
    { id: "tea_mug", name: "Чай с лимоном", emoji: "🍵", price: 10, heal: 15, speedBuff: 6, kind: "drink" },
    { id: "coffee", name: "Кофе 3в1", emoji: "☕", price: 14, heal: 18, speedBuff: 8, kind: "drink" },
  ];

  const ARMY_CATALOG = [
    { id: "tushonka", name: "Тушёнка ГОСТ", emoji: "🥫", price: 32, heal: 58, kind: "food" },
    { id: "irp_pack", name: "Сухпаёк ИРП", emoji: "🍱", price: 58, heal: 100, speedBuff: 10, kind: "food" },
    { id: "coffee", name: "Крепкий кофе", emoji: "☕", price: 14, heal: 18, speedBuff: 10, kind: "drink" },
    { id: "army_helmet", name: "Каска СШ-68", emoji: "🪖", price: 4500, desc: "-35% входящего урона", kind: "helmet" },
  ];

  const GUNSMITH_CATALOG = [
    { id: "weapon_ak", name: "Автомат Калашникова", emoji: "🔫", img: "assets/gun_ak.png", price: 4000, desc: "Навсегда в инвентаре", kind: "perm_weapon", weaponType: "ak" },
    { id: "ammo_ak", name: "Патроны АК-47 (20 шт.)", emoji: "🧨", img: "assets/gun_ak.png", price: 300, desc: "+20 патронов для Калашникова", kind: "ammo", weaponType: "ak", qty: 20 },
    { id: "weapon_pm", name: "Пистолет Макарова", emoji: "🔫", img: "assets/gun_pm.png", price: 2000, desc: "Навсегда в инвентаре", kind: "perm_weapon", weaponType: "pm" },
    { id: "ammo_pm", name: "Патроны ПМ (20 шт.)", emoji: "🧨", img: "assets/gun_pm.png", price: 150, desc: "+20 патронов для Макарова", kind: "ammo", weaponType: "pm", qty: 20 },
  ];

  const LITVIN_CATALOG = [
    { id: "lit_original", name: "Lit Energy Original", emoji: "⚡", img: "assets/can_original.png", price: 180, heal: 55, speedBuff: 25, kind: "drink", desc: "+55 HP • ⚡ +28% скорость (25с)" },
    { id: "lit_cola", name: "Lit Energy Cola", emoji: "🥤", img: "assets/can_cola.png", price: 200, heal: 60, speedBuff: 28, kind: "drink", desc: "+60 HP • ⚡ +28% скорость (28с)" },
    { id: "lit_peach", name: "Lit Energy Peach", emoji: "🍑", img: "assets/can_peach.png", price: 220, heal: 65, speedBuff: 30, kind: "drink", desc: "+65 HP • ⚡ +28% скорость (30с)" },
    { id: "lit_strawberry", name: "Lit Energy Strawberry", emoji: "🍓", img: "assets/can_strawberry.png", price: 240, heal: 70, speedBuff: 32, kind: "drink", desc: "+70 HP • ⚡ +28% скорость (32с)" },
    { id: "lit_blueberry", name: "Lit Energy Blueberry", emoji: "🫐", img: "assets/can_blueberry.png", price: 260, heal: 80, speedBuff: 35, kind: "drink", desc: "+80 HP • ⚡ +28% скорость (35с)" },
    { id: "lit_mango", name: "Lit Energy Mango Coconut", emoji: "🥭", img: "assets/can_mango.png", price: 300, heal: 90, speedBuff: 40, kind: "drink", desc: "+90 HP • ⚡ +28% скорость (40с)" },
    { id: "lit_granat", name: "Lit Energy Granat", emoji: "💎", img: "assets/can_granat.png", price: 350, heal: 100, speedBuff: 45, kind: "drink", desc: "+100 HP • ⚡ +28% скорость (45с)" },
  ];

  const ADAM_CATALOG = [
    { id: "medal_murino", name: "Медаль «За Мурино»", emoji: "🥇", price: 1000, desc: "Бафф скоро появится", kind: "medal" },
    { id: "medal_courage", name: "Орден «За Отвагу»", emoji: "🎖️", price: 2500, desc: "Бафф скоро появится", kind: "medal" },
    { id: "medal_basement", name: "Звезда Подвала", emoji: "⭐", price: 5000, desc: "Бафф скоро появится", kind: "medal" },
    { id: "medal_don", name: "Высший Орден Дона", emoji: "🏅", price: 10000, desc: "Бафф скоро появится", kind: "medal" },
  ];

  const TOM_CATALOG = [
    { id: "choc_cheap", name: "Шоколад «Муринский»", emoji: "🍫", price: 25, heal: 28, nausea: 7, kind: "food", desc: "+28 HP • 🤢 тошнота 7с (состав)" },
    { id: "choc_dark", name: "Плитка «Тёмный Подвал»", emoji: "🍫", price: 40, heal: 45, nausea: 9, kind: "food", desc: "+45 HP • 🤢 тошнота 9с (состав)" },
    { id: "choc_nuts", name: "Шоколад с просроченным орехом", emoji: "🥜", price: 55, heal: 65, nausea: 11, kind: "food", desc: "+65 HP • 🤢 тошнота 11с (состав)" },
    { id: "choc_pearl", name: "Элитный батончик Тома Пёрла", emoji: "🍬", price: 80, heal: 90, nausea: 14, kind: "food", desc: "+90 HP • 🤢 тошнота 14с (состав)" },
  ];

  const FLUG_CATALOG = [
    { id: "coffee_black", name: "Чёрный крепкий кофе", emoji: "☕", price: 65, heal: 40, speedBuff: 20, clearsNausea: true, kind: "drink", desc: "+40 HP • ⚡ скорость 20с • снимает тошноту" },
    { id: "human_meat", name: "Человеческое мясо", emoji: "🥩", price: 260, heal: 100, speedBuff: 15, requiresLitvin: true, kind: "food", desc: "Восстанавливает 100 HP • ⚡ скорость 15с" },
    { id: "bloody_wine", name: "Кровавое вино", emoji: "🍷", price: 320, heal: 90, speedBuff: 35, requiresLitvin: true, kind: "drink", desc: "+90 HP • ⚡ скорость 35с • нектар Антейку" },
  ];

  const BAR_CATALOG = [
    { id: "aqua_mojito", name: "Аква-Мохито Frutiger", emoji: "🍹", price: 65, heal: 45, speedBuff: 20, kind: "drink", desc: "+45 HP • ⚡ +28% скорость (20с)" },
    { id: "blue_lagoon", name: "Голубая Лагуна Мытищ", emoji: "🍸", price: 110, heal: 70, speedBuff: 30, clearsNausea: true, kind: "drink", desc: "+70 HP • ⚡ скорость 30с • снимает тошноту" },
    { id: "aero_smoothie", name: "Мытищи-Смузи", emoji: "🫧", price: 150, heal: 90, speedBuff: 40, clearsNausea: true, kind: "drink", desc: "+90 HP • ⚡ скорость 40с • снимает тошноту" },
    { id: "clean_elixir", name: "Эликсир Бассейна", emoji: "🌊", price: 210, heal: 100, speedBuff: 55, clearsNausea: true, kind: "drink", desc: "+100 HP • ⚡ скорость 55с • полная свежесть" },
  ];
  const MAX_CHISTOLOV_CAP = 6;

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
  const chistolovPillEl = document.getElementById("chistolov-pill");
  const chistolovCountEl = document.getElementById("chistolov-count");
  const zonePillEl = document.getElementById("zone-pill");
  const invBtn = document.getElementById("inv-btn");
  const bgmBtn = document.getElementById("bgm-btn");
  const quickHotbarHud = document.getElementById("quick-hotbar-hud");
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
  const bossDialogCard = bossDialogOverlay ? bossDialogOverlay.querySelector(".boss-dialog-card") : null;
  const bossDialogPortrait = document.getElementById("boss-dialog-portrait");
  const bossDialogText = document.getElementById("boss-dialog-text");
  const bossDialogNext = document.getElementById("boss-dialog-next");
  const pauseBtn = document.getElementById("pause-btn");
  const promoBtn = document.getElementById("promo-btn");
  const pauseOverlay = document.getElementById("pause-overlay");
  const tabBtnSettings = document.getElementById("tab-btn-settings");
  const tabBtnCodes = document.getElementById("tab-btn-codes");
  const tabPanelSettings = document.getElementById("tab-panel-settings");
  const tabPanelCodes = document.getElementById("tab-panel-codes");
  const promoCodeInput = document.getElementById("promo-code-input");
  const promoRedeemBtn = document.getElementById("promo-redeem-btn");
  const promoStatusMsg = document.getElementById("promo-status-msg");
  const promoHistoryList = document.getElementById("promo-history-list");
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
  const startCenterCard = document.getElementById("start-center-card");
  const startFloatingLogo = document.getElementById("start-floating-logo");
  const startCreditsEl = document.getElementById("start-credits");
  const startMusicBtn = document.getElementById("start-music-btn");
  const startMusicLabel = document.getElementById("start-music-label");
  const startCoopStatus = document.getElementById("start-coop-status");
  const joinFriendBtn = document.getElementById("join-friend-btn");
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
  const skillTeleportBtn = document.getElementById("skill-teleport-btn");
  const wizardOverlay = document.getElementById("wizard-overlay");
  const wizardCard = wizardOverlay ? wizardOverlay.querySelector(".wizard-card") : null;
  const wizardSpeechP = wizardOverlay ? wizardOverlay.querySelector(".wizard-speech p") : null;
  const buyBratvaBtn = document.getElementById("buy-bratva-btn");
  const buyTeleportBtn = document.getElementById("buy-teleport-btn");
  const closeWizardBtn = document.getElementById("close-wizard-btn");
  const teleportOverlay = document.getElementById("teleport-overlay");
  const teleportGrid = document.getElementById("teleport-grid");
  const closeTeleportBtn = document.getElementById("close-teleport-btn");
  const tajikOverlay = document.getElementById("tajik-overlay");
  const tajikCard = tajikOverlay ? tajikOverlay.querySelector(".tajik-card") : null;
  const tajikTagEl = tajikOverlay ? tajikOverlay.querySelector(".tajik-tag") : null;
  const tajikTitleEl = tajikOverlay ? tajikOverlay.querySelector(".tajik-speech-box h3") : null;
  const tajikPortraitEl = document.getElementById("tajik-portrait");
  const tajikHandHotspot = document.getElementById("tajik-hand-hotspot");
  const tajikHandHint = document.getElementById("tajik-hand-hint");
  const tajikSpeechEl = document.getElementById("tajik-speech");
  const tajikShopGrid = document.getElementById("tajik-shop-grid");
  const milkMerchantActions = document.getElementById("milk-merchant-actions");
  const tajikSecretShop = document.getElementById("tajik-secret-shop");
  const buyBucketBtn = document.getElementById("buy-bucket-btn");
  const buyPapakhaBtn = document.getElementById("buy-papakha-btn");
  const buyKeyBtn = document.getElementById("buy-key-btn");
  const gunsmithThoughtBtn = document.getElementById("gunsmith-thought-btn");
  const gunsmithRangePanel = document.getElementById("gunsmith-range-panel");
  const grpLevelBadge = document.getElementById("grp-level-badge");
  const grpXpText = document.getElementById("grp-xp-text");
  const grpBarFill = document.getElementById("grp-bar-fill");
  const grpStatsText = document.getElementById("grp-stats-text");
  const openRangeBtn = document.getElementById("open-range-btn");
  const closeTajikBtn = document.getElementById("close-tajik-btn");
  const inventoryOverlay = document.getElementById("inventory-overlay");
  const invHelmetSlot = document.getElementById("inv-helmet-slot");
  const invPreviewCanvas = document.getElementById("inv-preview-canvas");
  const mcArmorStat = document.getElementById("mc-armor-stat");
  const mcKeyStat = document.getElementById("mc-key-stat");
  const mcJobStat = document.getElementById("mc-job-stat");
  const mcRangeStat = document.getElementById("mc-range-stat");
  const mcTipText = document.getElementById("mc-tip-text");
  const mcInvGrid = document.getElementById("mc-inv-grid");
  const mcHotbarGrid = document.getElementById("mc-hotbar-grid");
  const closeInvBtn = document.getElementById("close-inv-btn");
  const wbChupapOverlay = document.getElementById("wb-chupap-overlay");
  const wbCard = wbChupapOverlay ? wbChupapOverlay.querySelector(".wb-card") : null;
  const wbChupapSpeech = document.getElementById("wb-chupap-speech");
  const wbLevelBadge = document.getElementById("wb-level-badge");
  const wbXpText = document.getElementById("wb-xp-text");
  const wbXpFill = document.getElementById("wb-xp-fill");
  const wbActiveBonuses = document.getElementById("wb-active-bonuses");
  const wbHireBtn = document.getElementById("wb-hire-btn");
  const wbPickupBtn = document.getElementById("wb-pickup-btn");
  const wbMilkFuseBtn = document.getElementById("wb-milk-fuse-btn");
  const wbCloseBtn = document.getElementById("wb-close-btn");
  const wbQuestsList = document.getElementById("wb-quests-list");
  const wbPerksGrid = document.getElementById("wb-perks-grid");
  const wbShiftHud = document.getElementById("wb-shift-hud");
  const wbEndShiftBtn = document.getElementById("wb-end-shift-btn");
  const wbShiftInfo = document.getElementById("wb-shift-info");
  const wbMinigame = document.getElementById("wb-minigame");
  const wbClientName = document.getElementById("wb-client-name");
  const wbClientSay = document.getElementById("wb-client-say");
  const wbPhoneStage = document.getElementById("wb-phone-stage");
  const wbPhoneImg = document.getElementById("wb-phone-img");
  const wbQrBox = document.getElementById("wb-qr-box");
  const wbScanLaser = document.getElementById("wb-scan-laser");
  const wbScannerImg = document.getElementById("wb-scanner-img");
  const wbScanHint = document.getElementById("wb-scan-hint");
  const wbScanFill = document.getElementById("wb-scan-fill");
  const wbScanPct = document.getElementById("wb-scan-pct");
  const wbParcelResult = document.getElementById("wb-parcel-result");
  const wbPunchClientBtn = document.getElementById("wb-punch-client-btn");
  const rangeOverlay = document.getElementById("range-overlay");
  const rangeCanvas = document.getElementById("range-canvas");
  const rangeCtx = rangeCanvas ? rangeCanvas.getContext("2d") : null;
  const rangeLvlBadge = document.getElementById("range-lvl-badge");
  const rangeXpLabel = document.getElementById("range-xp-label");
  const rangeXpFill = document.getElementById("range-xp-fill");
  const rangeBonusesLabel = document.getElementById("range-bonuses-label");
  const rangeMissDots = document.getElementById("range-miss-dots");
  const rangeMissCnt = document.getElementById("range-miss-cnt");
  const rangeScoreLabel = document.getElementById("range-score-label");
  const rangeAmmoLabel = document.getElementById("range-ammo-label");
  const rangeExitBtn = document.getElementById("range-exit-btn");
  const rangeBriefBox = document.getElementById("range-brief-box");
  const rangeStartBtn = document.getElementById("range-start-btn");
  const rangeEndBox = document.getElementById("range-end-box");
  const rangeEndTag = document.getElementById("range-end-tag");
  const rangeEndSpeech = document.getElementById("range-end-speech");
  const rangeEndStats = document.getElementById("range-end-stats");
  const rangeRetryBtn = document.getElementById("range-retry-btn");
  const rangeCloseBtn = document.getElementById("range-close-btn");
  const casinoOverlay = document.getElementById("casino-overlay");
  const casinoCanvas = document.getElementById("casino-canvas");
  const casinoCtx = casinoCanvas ? casinoCanvas.getContext("2d") : null;
  const casinoCabinetWrap = document.getElementById("casino-cabinet-wrap");
  const casinoBalanceEl = document.getElementById("casino-balance");
  const casinoExitBtn = document.getElementById("casino-exit-btn");
  const casinoMellVideo = document.getElementById("casino-mell-video");
  const casinoLeverHint = document.getElementById("casino-lever-hint");
  const casinoBetValEl = document.getElementById("casino-bet-val");
  const casinoBetPresets = document.getElementById("casino-bet-presets");
  const casinoBetMinus = document.getElementById("casino-bet-minus");
  const casinoBetPlus = document.getElementById("casino-bet-plus");
  const casinoStatusEl = document.getElementById("casino-status");
  const casinoStatsMiniEl = document.getElementById("casino-stats-mini");
  const casinoJackpotOverlay = document.getElementById("casino-jackpot-overlay");
  const casinoJackpotFxCanvas = document.getElementById("casino-jackpot-fx");
  const casinoJackpotFxCtx = casinoJackpotFxCanvas ? casinoJackpotFxCanvas.getContext("2d") : null;
  const casinoJackpotVideo = document.getElementById("casino-jackpot-video");
  const casinoJackpotPayoutEl = document.getElementById("casino-jackpot-payout");
  const casinoJackpotSkipBtn = document.getElementById("casino-jackpot-skip");
  const casinoJackpotDialog = document.getElementById("casino-jackpot-dialog");
  const casinoFogWinAmtEl = document.getElementById("casino-fog-win-amt");
  const casinoFogOkBtn = document.getElementById("casino-fog-ok-btn");
  const mytArturBar = document.getElementById("myt-artur-bar");
  const mytArturTimerEl = document.getElementById("myt-artur-timer");
  const mytArturReplyBtn = document.getElementById("myt-artur-reply-btn");
  const mytDialogOverlay = document.getElementById("myt-dialog-overlay");
  const mytDialogCard = mytDialogOverlay ? mytDialogOverlay.querySelector(".myt-dialog-card") : null;
  const mytDialogTag = document.getElementById("myt-dialog-tag");
  const mytDialogProgress = document.getElementById("myt-dialog-progress");
  const mytDialogPortrait = document.getElementById("myt-dialog-portrait");
  const mytDialogTitle = document.getElementById("myt-dialog-title");
  const mytDialogSpeech = document.getElementById("myt-dialog-speech");
  const mytDialogActions = document.getElementById("myt-dialog-actions");
  const mytDialogNextBtn = document.getElementById("myt-dialog-next-btn");
  const mytDialogCloseBtn = document.getElementById("myt-dialog-close-btn");
  const pomylsyaVideoOverlay = document.getElementById("pomylsya-video-overlay");
  const pomylsyaVideoCanvas = document.getElementById("pomylsya-video-canvas");
  const pomylsyaVideoCtx = pomylsyaVideoCanvas ? pomylsyaVideoCanvas.getContext("2d") : null;
  const pomylsyaVideoCaption = document.getElementById("pomylsya-video-caption");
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
    shopWb: new Image(),
    wbInterior: new Image(),
    wbCounter: new Image(),
    wbCurtain: new Image(),
    wbChupap: new Image(),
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
    zhkOtbelenny: new Image(),
    mytPoolDeck: new Image(),
    dormFacade: new Image(),
    armyBaseBg: new Image(),
    basementEntrance: new Image(),
    basementInterior: new Image(),
    gunsmith: new Image(),
    adam: new Image(),
    papakha: new Image(),
    anteikuFacade: new Image(),
    anteikuInterior: new Image(),
    anteikuCounters: new Image(),
    tomPearl: new Image(),
    flugIdle: new Image(),
    flugThumb: new Image(),
    rangeBg: new Image(),
    rangeAk: new Image(),
    fogTarget: new Image(),
    fogInterior: new Image(),
    slotSide: new Image(),
    slotFront: new Image(),
    slotLever: new Image(),
    symBanana: new Image(),
    symPlum: new Image(),
    symGrape: new Image(),
    sym777: new Image(),
    symFog: new Image(),
    mytRealBg: new Image(),
    himGradBg: new Image(),
    mytRealGrass: new Image(),
    himGradGrass: new Image(),
    mytPoolWater: new Image(),
    mytHeadO: new Image(),
    mytHeadLaugh: new Image(),
    mytSwimmerWhite: new Image(),
    mytSwimmerBlue: new Image(),
    mytSwimmerPurple: new Image(),
    mytBigMyt: new Image(),
    mytArtur: new Image(),
    mytGigaMyt: new Image(),
    mytCloudEntity: new Image(),
    mytBasin: new Image(),
    mytCapsule: new Image(),
    mytBoombox: new Image(),
    barBarmen: new Image(),
    aeroBar: new Image(),
    aeroBarFront: new Image(),
    laundryStation: new Image(),
    moydodyr: new Image(),
    borderMytya: new Image(),
    chistolov: new Image(),
    lifeguardMyt: new Image(),
    lifeguardTower: new Image(),
    lifeguardTowerFront: new Image(),
    humanCarwash: new Image(),
    humanCarwashFront: new Image(),
    carwashBrush: new Image(),
    foamStation: new Image(),
    showerLift: new Image(),
    showerLiftFront: new Image(),
    cloudCalm: new Image(),
    cloudShrug: new Image(),
    cloudLaugh: new Image(),
    cloudDeskFront: new Image(),
    cloudChairBack: new Image(),
    cloudLayerCumulus: new Image(),
    cloudLayerCumulus2: new Image(),
    gunsmithPortrait: new Image(),
    questPantograph: new Image(),
    questControllerDoor: new Image(),
    questControllerHandle: new Image(),
    questSandbox: new Image(),
    questFuseRelay: new Image(),
    questTractionMotor: new Image(),
    questTramBattery: new Image(),
    questKadyrovTesla: new Image(),
    basementTesla: new Image(),
    questCucumber: new Image(),
    kppGigaMyt: new Image(),
    gigaKppWorld: new Image(),
    mytBorderBg: new Image(),
    tramDepotBg: new Image(),
    tramExterior: new Image(),
    tramInteriorBg: new Image(),
    tramWheel: new Image(),
    tramBogieFrame: new Image(),
    tramMountedPantograph: new Image(),
    tramMountedMotor: new Image(),
    tramPatchBattery: new Image(),
    tramPatchSandbox: new Image(),
    tramPatchFuse: new Image(),
    tramPatchController: new Image(),
    projSeedShell: new Image(),
    projStone: new Image(),
    janitorsCalm: [],
    janitorsAngry: [],
    canes: [],
    shovels: [],
    brooms: [],
    gryazenBig: new Image(),
    gryazny: [],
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
  sprites.shopWb.src = "assets/shop_wb.png";
  sprites.wbInterior.src = "assets/wb_interior.jpg";
  sprites.wbCounter.src = "assets/wb_counter.png";
  sprites.wbCurtain.src = "assets/wb_curtain_overlay.png";
  sprites.wbChupap.src = "assets/wb_chupap.png";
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
  sprites.basementEntrance.src = "assets/basement_stairs.png";
  sprites.basementInterior.src = "assets/basement_interior.jpg";
  sprites.gunsmith.src = "assets/gunsmith_kadyrov.png";
  sprites.adam.src = "assets/adam_kadyrov.png";
  sprites.papakha.src = "assets/papakha.png";
  sprites.anteikuFacade.src = "assets/anteiku_facade.png";
  sprites.anteikuInterior.src = "assets/anteiku_interior.jpg";
  sprites.anteikuCounters.src = "assets/anteiku_counters.png";
  sprites.tomPearl.src = "assets/tom_pearl.png";
  sprites.flugIdle.src = "assets/flug_idle.png";
  sprites.flugThumb.src = "assets/flug_thumb.png";
  sprites.rangeBg.src = "assets/range_bg.jpg";
  sprites.rangeAk.src = "assets/range_ak.png";
  sprites.fogTarget.src = "assets/fog_target.png";
  sprites.fogInterior.src = "assets/fog_interior.jpg";
  sprites.slotSide.src = "assets/slot_side.png";
  sprites.slotFront.src = "assets/slot_front.png";
  sprites.slotLever.src = "assets/slot_lever.png";
  sprites.symBanana.src = "assets/sym_banana.png";
  sprites.symPlum.src = "assets/sym_plum.png";
  sprites.symGrape.src = "assets/sym_grape.png";
  sprites.sym777.src = "assets/sym_777.png";
  sprites.symFog.src = "assets/sym_fog.png";
  sprites.mytRealBg.src = "assets/mytishchi_sky_blend.png?v=20261205g";
  sprites.himGradBg.src = "assets/himgrad_sky_blend.png?v=20261205g";
  sprites.mytRealGrass.src = "assets/mytishchi_real_grass.jpg?v=20261205g";
  sprites.himGradGrass.src = "assets/himgrad_grass.jpg?v=20261205g";
  sprites.zhkOtbelenny.src = "assets/zhk_otbelenny.png?v=20261205g";
  sprites.mytPoolDeck.src = "assets/mytishchi_pool_deck.png?v=20261205g";
  sprites.mytPoolWater.src = "assets/mytishchi_pool_water.jpg";
  sprites.mytHeadO.src = "assets/mytishchi_myt_head_o.png";
  sprites.mytHeadLaugh.src = "assets/mytishchi_myt_head_laugh.png";
  sprites.mytSwimmerWhite.src = "assets/mytishchi_swimmer_white.png";
  sprites.mytSwimmerBlue.src = "assets/mytishchi_swimmer_blue.png";
  sprites.mytSwimmerPurple.src = "assets/mytishchi_swimmer_purple.png";
  sprites.mytBigMyt.src = "assets/mytishchi_big_myt.png";
  sprites.mytArtur.src = "assets/mytishchi_artur.png";
  sprites.mytGigaMyt.src = "assets/mytishchi_giga_myt.png";
  sprites.mytCloudEntity.src = "assets/mytishchi_cloud_entity.png";
  sprites.mytBasin.src = "assets/mytishchi_basin.png";
  sprites.mytCapsule.src = "assets/mytishchi_capsule.png";
  sprites.mytBoombox.src = "assets/mytishchi_boombox.png";
  sprites.barBarmen.src = "assets/bar_barmen.png";
  sprites.aeroBar.src = "assets/aero_bar.png";
  sprites.aeroBarFront.src = "assets/aero_bar_front.png";
  sprites.laundryStation.src = "assets/laundry_station.png";
  sprites.moydodyr.src = "assets/moydodyr.png";
  sprites.borderMytya.src = "assets/border_mytya.png";
  sprites.chistolov.src = "assets/chistolov.png";
  sprites.lifeguardMyt.src = "assets/lifeguard_myt.png";
  sprites.lifeguardTower.src = "assets/lifeguard_tower.png";
  sprites.lifeguardTowerFront.src = "assets/lifeguard_tower_front.png";
  sprites.humanCarwash.src = "assets/human_carwash.png";
  sprites.humanCarwashFront.src = "assets/human_carwash_front.png";
  sprites.carwashBrush.src = "assets/carwash_brush.png";
  sprites.foamStation.src = "assets/foam_station.png";
  sprites.showerLift.src = "assets/shower_lift.png";
  sprites.showerLiftFront.src = "assets/shower_lift_front.png";
  sprites.cloudCalm.src = "assets/cloud_calm.png";
  sprites.cloudShrug.src = "assets/cloud_shrug.png";
  sprites.cloudLaugh.src = "assets/cloud_laugh.png";
  sprites.cloudDeskFront.src = "assets/cloud_desk_front.png";
  sprites.cloudChairBack.src = "assets/cloud_chair_back.png";
  sprites.cloudLayerCumulus.src = "assets/cloud_layer_cumulus.png";
  sprites.cloudLayerCumulus2.src = "assets/cloud_layer_cumulus_2.png";
  sprites.gunsmithPortrait.src = "assets/gunsmith_portrait.jpg";
  sprites.questPantograph.src = "assets/quest_pantograph.png";
  sprites.questControllerDoor.src = "assets/quest_controller_door.png";
  sprites.questControllerHandle.src = "assets/quest_controller_handle.png";
  sprites.questSandbox.src = "assets/quest_sandbox.png";
  sprites.questFuseRelay.src = "assets/quest_fuse_relay.png";
  sprites.questTractionMotor.src = "assets/quest_traction_motor.png";
  sprites.questTramBattery.src = "assets/quest_tram_battery.png";
  sprites.questKadyrovTesla.src = "assets/quest_kadyrov_tesla.png";
  sprites.basementTesla.src = "assets/basement_tesla.png";
  sprites.questCucumber.src = "assets/quest_cucumber.png";
  sprites.kppGigaMyt.src = "assets/kpp_giga_myt.png?v=20261205i";
  sprites.gigaKppWorld.src = "assets/giga_kpp_world.png?v=20261205i";
  sprites.mytBorderBg.src = "assets/mytishchi_border_bg.jpg?v=20261205i";
  sprites.tramDepotBg.src = "assets/tram_depot_bg.jpg?v=20261206j";
  sprites.tramExterior.src = "assets/tram_exterior.png?v=20261206j";
  sprites.tramInteriorBg.src = "assets/tram_interior_bg.jpg?v=20261206j";
  sprites.tramWheel.src = "assets/tram_wheel.png?v=20261206j";
  sprites.tramBogieFrame.src = "assets/tram_bogie_frame.png?v=20261206j";
  sprites.tramMountedPantograph.src = "assets/tram_mounted_pantograph.png?v=20261206j";
  sprites.tramMountedMotor.src = "assets/tram_mounted_motor.png?v=20261206j";
  sprites.tramPatchBattery.src = "assets/tram_patch_battery.png?v=20261206j";
  sprites.tramPatchSandbox.src = "assets/tram_patch_sandbox.png?v=20261206j";
  sprites.tramPatchFuse.src = "assets/tram_patch_fuse.png?v=20261206j";
  sprites.tramPatchController.src = "assets/tram_patch_controller.png?v=20261206j";
  sprites.projSeedShell.src = "assets/proj_seed_shell.png";
  sprites.projStone.src = "assets/proj_stone.png";
  for (let i = 1; i <= 5; i++) {
    const jc = new Image(); jc.src = `assets/janitor_${i}_calm.png`;
    sprites.janitorsCalm.push(jc);
    const ja = new Image(); ja.src = `assets/janitor_${i}_angry.png`;
    sprites.janitorsAngry.push(ja);
    const cn = new Image(); cn.src = `assets/weapon_cane_${i}.png`;
    sprites.canes.push(cn);
  }
  for (let i = 1; i <= 2; i++) {
    const sh = new Image(); sh.src = `assets/weapon_shovel_${i}.png`;
    sprites.shovels.push(sh);
  }
  for (let i = 1; i <= 3; i++) {
    const br = new Image(); br.src = `assets/weapon_broom_${i}.png`;
    sprites.brooms.push(br);
  }
  sprites.gryazenBig.src = "assets/gryazen_big.png";
  for (let i = 1; i <= 4; i++) {
    const gimg = new Image();
    gimg.src = `assets/gryazen_${i}.png`;
    sprites.gryazny.push(gimg);
  }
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
  let settings = { musicVol: 0.55, sfxVol: 0.85, voiceVol: 1.0, autoAim: true, bgmMuted: false };
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (saved) settings = { ...settings, ...saved };
  } catch (_) {}

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) {}
  }

  let menuAudioWaitingGesture = false;
  const menuTracks = {
    murino: ["assets/murino_theme.m4a", "Мурино"],
    mytishchi: ["assets/mytishchi_theme.mp3", "Мытищи"],
    priora1: ["assets/priora_track_1.mp3", "Приора 1"],
    priora2: ["assets/priora_track_2.mp3", "Приора 2"],
  };

  function syncBgmButton() {
    const muted = Boolean(settings.bgmMuted);
    if (bgmBtn) {
      const icon = document.createElement("span");
      icon.className = "material-symbols-rounded";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = muted ? "music_off" : "music_note";
      bgmBtn.replaceChildren(icon);
      bgmBtn.classList.toggle("muted", muted);
      bgmBtn.title = muted ? "Включить фоновую музыку" : "Выключить фоновую музыку";
    }
    if (startMusicBtn && startMusicLabel) {
      startMusicBtn.classList.toggle("muted", muted);
      startMusicBtn.classList.toggle("needs-click", !muted && menuAudioWaitingGesture);
      if (muted) {
        startMusicLabel.textContent = "Музыка выключена";
      } else if (menuAudioWaitingGesture) {
        startMusicLabel.textContent = "Нажми для включения звука";
      } else {
        startMusicLabel.textContent = (menuTracks[settings.menuTrack] || menuTracks.murino)[1];
      }
    }
  }

  function syncSettingsUI() {
    volMusicEl.value = Math.round(settings.musicVol * 100);
    volSfxEl.value = Math.round(settings.sfxVol * 100);
    volVoiceEl.value = Math.round(settings.voiceVol * 100);
    volMusicValEl.textContent = `${volMusicEl.value}%`;
    volSfxValEl.textContent = `${volSfxEl.value}%`;
    volVoiceValEl.textContent = `${volVoiceEl.value}%`;
    autoAimChk.checked = !!settings.autoAim;
    syncBgmButton();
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
      litvinMusicEl.volume = (settings.bgmMuted || settings.musicVol <= 0.001) ? 0 : Math.min(1, 0.96 * settings.musicVol);
      if (!settings.bgmMuted) litvinMusicEl.play().catch(() => {});
    } catch (_) {}
  }

  function pauseLitvinMusic() {
    try { litvinMusicEl.pause(); } catch (_) {}
  }

  function stopLitvinAudio() {
    litvinMusicPlaying = false;
    litvinVibePlaying = false;
    litvinIntroVoiceEl.onended = null;
    litvinVibeEl.onended = null;
    try { litvinMusicEl.pause(); litvinMusicEl.currentTime = 0; } catch (_) {}
    try { litvinIntroVoiceEl.pause(); litvinIntroVoiceEl.currentTime = 0; } catch (_) {}
    try { litvinVibeEl.pause(); litvinVibeEl.currentTime = 0; } catch (_) {}
    if (window.MurinoDialog) window.MurinoDialog.forceReset("boss");
    if (bossDialogOverlay) bossDialogOverlay.classList.add("hidden");
  }

  const murinoThemeEl = new Audio("assets/murino_theme.m4a");
  murinoThemeEl.src = (menuTracks[settings.menuTrack] || menuTracks.murino)[0];
  murinoThemeEl.loop = true;
  murinoThemeEl.preload = "auto";
  const mytishchiThemeEl = new Audio("assets/mytishchi_theme.mp3");
  mytishchiThemeEl.loop = true;
  mytishchiThemeEl.preload = "auto";
  const mytPomylsyaEl = new Audio("assets/myt_pomylsya.mp3");
  mytPomylsyaEl.preload = "auto";
  function playMytPomylsyaSound() {
    if (state.paused || settings.sfxVol <= 0.001) return;
    try {
      mytPomylsyaEl.volume = Math.min(1, 0.72 * settings.sfxVol);
      mytPomylsyaEl.currentTime = 0;
      mytPomylsyaEl.play().catch(() => {});
    } catch (_) {}
  }
  const MURINO_NON_THEME_ZONES = new Set(["lit_arena", "mytishchi", "him_grad", "granitsa", "dorm_yard", "dorm_interior", "army_base", "army_barracks", "cloud_office", "mytishchi_border", "tram_depot", "tram_interior"]);

  function isMurinoThemeZone(zoneId) {
    return !MURINO_NON_THEME_ZONES.has(zoneId);
  }

  function isStartMenuOpen() {
    return !state.started && Boolean(startOverlay && !startOverlay.classList.contains("hidden"));
  }

  function syncMurinoTheme() {
    const menuOpen = isStartMenuOpen();
    const shouldPlayMurino =
      (menuOpen || (state.started && !state.dead && !state.paused)) &&
      !settings.bgmMuted &&
      isMurinoThemeZone(state.zoneId) &&
      settings.musicVol > 0.001;
    if (!shouldPlayMurino) {
      try { if (!murinoThemeEl.paused) murinoThemeEl.pause(); } catch (_) {}
      if (menuAudioWaitingGesture && settings.bgmMuted) {
        menuAudioWaitingGesture = false;
        syncBgmButton();
      }
    } else {
      try {
        murinoThemeEl.volume = Math.min(1, 0.55 * settings.musicVol);
        if (murinoThemeEl.paused) {
          const playPromise = murinoThemeEl.play();
          if (playPromise && typeof playPromise.then === "function") {
            playPromise.then(() => {
              if (menuAudioWaitingGesture) {
                menuAudioWaitingGesture = false;
                syncBgmButton();
              }
            }).catch(() => {
              if (menuOpen && !menuAudioWaitingGesture) {
                menuAudioWaitingGesture = true;
                syncBgmButton();
              }
            });
          }
        } else if (menuAudioWaitingGesture) {
          menuAudioWaitingGesture = false;
          syncBgmButton();
        }
      } catch (_) {}
    }

    const isMytMusicZone = state.zoneId === "mytishchi" || state.zoneId === "him_grad" || state.zoneId === "cloud_office";
    const canPlayInTransition = !state.transition.active || state.transition.phase === "in";
    const shouldPlayMyt =
      state.started &&
      !state.dead &&
      !state.paused &&
      canPlayInTransition &&
      !settings.bgmMuted &&
      isMytMusicZone &&
      !state.myt.boomboxMuted &&
      settings.musicVol > 0.001;
    if (!shouldPlayMyt) {
      try {
        if (!mytishchiThemeEl.paused) mytishchiThemeEl.pause();
        if (!isMytMusicZone && !state.transition.active) {
          mytishchiThemeEl.currentTime = 0;
        }
      } catch (_) {}
    } else {
      try {
        mytishchiThemeEl.volume = Math.min(1, 0.72 * settings.musicVol);
        if (mytishchiThemeEl.paused) mytishchiThemeEl.play().catch(() => {});
      } catch (_) {}
    }
  }

  function syncLitvinAudioVolume() {
    try {
      const pauseBgm = state.paused || settings.bgmMuted || settings.musicVol <= 0.001 || litvinVibePlaying;
      litvinMusicEl.volume = pauseBgm ? 0 : Math.min(1, 0.96 * settings.musicVol);
      if (litvinMusicPlaying && !pauseBgm && litvinMusicEl.paused && !litvinVibePlaying) {
        litvinMusicEl.play().catch(() => {});
      }
      litvinIntroVoiceEl.volume = (state.paused || settings.voiceVol <= 0.001)
        ? 0
        : Math.min(1, settings.voiceVol);
      litvinVibeEl.volume = (state.paused || settings.voiceVol <= 0.001)
        ? 0
        : Math.min(1, settings.voiceVol);
    } catch (_) {}
    syncMurinoTheme();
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
    if (state.paused || settings.bgmMuted || settings.musicVol <= 0.001) {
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

  const BABKA_NAMES = [
    "Баба Клава",
    "Зинаида Петровна",
    "Баба Нюра",
    "Галина Ивановна",
    "Баба Люба",
  ];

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
        abilityCd: 2.6 + Math.random() * 1.4,
        aggroTimer: 0,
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
      doors: [
        {
          x: 2150,
          y: 405,
          label: "СПУСК В ПОДВАЛ",
          targetZone: "gunsmith_basement",
          spawnX: 235,
          spawnY: 540,
          doorSound: "metal",
          isBasement: true,
        },
      ],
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
    gunsmith_basement: {
      id: "gunsmith_basement",
      name: "МУРИНО • ПОДВАЛ ОРУЖЕЙНИКА",
      width: 1660,
      fogDensity: 0.08,
      interior: "gunsmith_basement",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      merchants: [
        {
          id: "adam",
          x: 520,
          y: 545,
          label: "ПОГОВОРИТЬ С АДАМОМ КАДЫРОВЫМ",
        },
        {
          id: "gunsmith",
          x: 880,
          y: 545,
          label: "ПОГОВОРИТЬ С ОРУЖЕЙНИКОМ",
        },
      ],
      doors: [
        {
          x: 205,
          y: 525,
          label: "ВЫЙТИ ВО ДВОР",
          targetZone: "yard1",
          spawnX: 2150,
          spawnY: 430,
          doorSound: "metal",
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
        { x: 2010, y: 405, label: "ВОЙТИ В «ВСЁ ОТ ФОГА»", targetZone: "fog_shop", spawnX: 145, spawnY: 520, doorSound: "shop" },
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
      lamps: [300, 760, 1450, 1980, 2450, 2990],
      benches: [
        makeBench("av_b1", 640, 386, [3, 0]),
        makeBench("av_b2", 1740, 386, [4]),
        makeBench("av_b3", 2100, 386, [1, 2]),
      ],
      shops: [
        { id: "wb", x: 1080, name: "Wildberries", type: "wb" },
        { id: "anteiku", x: 2730, name: "Кофейня «Антейку»", type: "anteiku" },
      ],
      doors: [
        { x: 1080, y: 405, label: "ВОЙТИ В WILDBERRIES", targetZone: "wb_pvz", spawnX: 960, spawnY: 515 },
        { x: 2805, y: 405, label: "ВОЙТИ В «АНТЕЙКУ»", targetZone: "anteiku_cafe", spawnX: 105, spawnY: 518, doorSound: "shop" },
      ],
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
    fog_shop: {
      id: "fog_shop",
      name: "МУРИНО • ВСЁ ОТ ФОГА",
      width: 1440,
      fogDensity: 0.03,
      interior: "fog_shop",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      doors: [
        { x: 102, y: 486, label: "НА УЛИЦУ", targetZone: "shops_plaza", spawnX: 2010, spawnY: 430, doorSound: "shop" },
        { x: 480, y: 512, label: "ПОГОВОРИТЬ С ФОГОМ", action: "talk_fog_host", requiresMilkQuest: true },
        { x: 1135, y: 525, label: "ИГРАТЬ В КАЗИНО (50–300 $F)", action: "open_casino" },
      ],
    },
    wb_pvz: {
      id: "wb_pvz",
      name: "МУРИНО • ПВЗ WILDBERRIES",
      width: 1280,
      fogDensity: 0.02,
      interior: "wb_pvz",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      chupap: { x: 515, y: 456 },
      doors: [
        { x: 966, y: 460, label: "НА УЛИЦУ", targetZone: "avenue", spawnX: 1080, spawnY: 440 },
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
      name: "МЫТИЩИ • ЦЕНТРАЛЬНЫЕ (FRUTIGER AERO)",
      width: 3800,
      fogDensity: 0,
      exteriorType: "mytishchi_aero",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      doors: [
        { x: 540, y: 552, label: "БОЛЬШОЙ МЫТЯ", action: "talk_big_myt" },
        { x: 760, y: 585, label: "МАГНИТОФОН (МУЗЫКА)", action: "toggle_myt_boombox" },
        { x: 1220, y: 470, label: "СПАСАТЕЛЬ НА ВЫШКЕ", action: "talk_lifeguard" },
        { x: 1920, y: 468, label: "АЭРО-БАР «МЫТИЩИ»", action: "talk_merchant", merchantId: "bar_myt" },
        { x: 2500, y: 476, label: "ПУЗЫРЕГЕНЕРАТОР", action: "activate_foam_station" },
        { x: 3150, y: 512, label: "АВТОМОЙКА ДЛЯ ЛЮДЕЙ", action: "use_human_carwash" },
      ],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "playground_yard",
          spawnX: 1860, spawnY: 520,
          label: "← МУРИНО",
        },
        {
          x: 3690, y: 350, w: 110, h: 340,
          targetZone: "him_grad",
          spawnX: 165, spawnY: 590,
          label: "ХИМ ГРАД →",
        },
      ],
    },
    him_grad: {
      id: "him_grad",
      name: "МЫТИЩИ • ХИМ ГРАД",
      width: 4400,
      fogDensity: 0,
      exteriorType: "him_grad",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      doors: [
        { x: 640, y: 605, label: "МАГНИТОФОН (МУЗЫКА)", action: "toggle_myt_boombox" },
        { x: 2475, y: 528, label: "ЛИФТ В КАБИНЕТ ОБЛАЧНОЙ СУЩНОСТИ", action: "enter_cloud_office" },
        { x: 2675, y: 532, label: "МОЙДОДЫР • ПРАЧЕЧНАЯ", action: "talk_moydodyr" },
        { x: 2932, y: 522, label: "ВАННА №1", action: "use_laundry_tub", tubIdx: 0 },
        { x: 3097, y: 522, label: "ВАННА №2", action: "use_laundry_tub", tubIdx: 1 },
        { x: 3261, y: 522, label: "ВАННА №3", action: "use_laundry_tub", tubIdx: 2 },
        { x: 4030, y: 545, label: "МЫТЯ-ПОГРАНИЧНИК", action: "talk_border_mytya" },
      ],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "mytishchi",
          spawnX: 3560, spawnY: 580,
          label: "← ЦЕНТР МЫТИЩ",
        },
        {
          x: 4290, y: 350, w: 110, h: 340,
          targetZone: "granitsa",
          spawnX: 185, spawnY: 540,
          label: "ГРАНИЦА →",
        },
      ],
    },
    granitsa: {
      id: "granitsa",
      name: "ГРАНИЦА • ЗОНА ГРЯЗНЕЙ",
      width: 2800,
      fogDensity: 0.25,
      exteriorType: "granitsa",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      doors: [
        { x: 395, y: 446, label: "ГИГА МЫТЯ • КПП ГРАНИЦЫ", action: "talk_giga_border" },
        { x: 532, y: 424, label: "ВОЙТИ В ТРАМВАЙНОЕ ДЕПО", targetZone: "tram_depot", spawnX: 145, spawnY: 615, doorSound: "metal", requiresGigaBorder: true },
      ],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "him_grad",
          spawnX: 4140, spawnY: 550,
          label: "← ХИМ ГРАД",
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
      guys: [],
      doors: [
        { x: 1200, y: 405, label: "ВОЙТИ В ОБЩЕЖИТИЕ", targetZone: "dorm_interior", spawnX: 185, spawnY: 500, doorSound: "wood" },
      ],
      exits: [
        {
          x: 0, y: 350, w: 110, h: 340,
          targetZone: "granitsa",
          spawnX: 2560, spawnY: 540,
          label: "← ГРАНИЦА",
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
      guys: [],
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
        { x: 1090, y: 425, label: "ДВЕРЬ С РУКОЯТКОЙ КОНТРОЛЛЕРА", action: "inspect_controller_door", requiresMilkQuest: true },
      ],
    },
    anteiku_cafe: {
      id: "anteiku_cafe",
      name: "МУРИНО • КОФЕЙНЯ «АНТЕЙКУ»",
      width: 1440,
      fogDensity: 0.05,
      interior: "anteiku_cafe",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      merchants: [
        { id: "tom", x: 440, y: 535, label: "ПОГОВОРИТЬ С ТОМОМ ПЁРЛОМ" },
        { id: "flug", x: 1065, y: 535, label: "ПОГОВОРИТЬ С MR. FLUG" },
      ],
      doors: [
        { x: 101, y: 525, label: "ВЫЙТИ НА ПРОСПЕКТ", targetZone: "avenue", spawnX: 2805, spawnY: 430, doorSound: "shop" },
      ],
    },
    cloud_office: {
      id: "cloud_office",
      name: "☁️ КАБИНЕТ СВЕРХ ОБЛАЧНОЙ СУЩНОСТИ",
      width: 1600,
      fogDensity: 0,
      interior: "cloud_office",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      doors: [
        { x: 220, y: 528, label: "ЛИФТ К МОЙДОДЫРУ (ХИМ ГРАД)", action: "exit_cloud_office" },
        { x: 1100, y: 556, label: "СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ • ВАЖНЫЕ ДЕЛА", action: "talk_cloud_entity" },
      ],
    },
    tram_depot: {
      id: "tram_depot",
      name: "🚋 ТРАМВАЙНОЕ ДЕПО ИМ. ГИГА МЫТИ",
      width: 1440,
      fogDensity: 0.08,
      exteriorType: "tram_depot",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      doors: [
        { x: 225, y: 628, label: "ГИГА МЫТЯ • ДЕПО", action: "talk_giga_depot" },
        { x: 648, y: 586, label: "ВОЙТИ В ТРАМВАЙ", targetZone: "tram_interior", spawnX: 592, spawnY: 362, doorSound: "metal" },
      ],
      exits: [
        {
          x: 0, y: 460, w: 110, h: 250,
          targetZone: "granitsa",
          spawnX: 532, spawnY: 474,
          label: "← КПП ГИГА МЫТИ",
        },
      ],
    },
    tram_interior: {
      id: "tram_interior",
      name: "🚋 САЛОН ТРАМВАЯ В С. МОЛОЧНОЕ",
      width: 1280,
      fogDensity: 0,
      interior: "tram_interior",
      entrances: [],
      lamps: [],
      benches: [],
      shops: [],
      priora: null,
      guys: [],
      exits: [],
      doors: [
        { x: 592, y: 418, label: "ВЫЙТИ В ДЕПО", targetZone: "tram_depot", spawnX: 648, spawnY: 612, doorSound: "metal" },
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
    time: 0,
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
    teleportOpen: false,
    tajikOpen: false,
    wbOpen: false,
    activeMerchant: "rustam",
    tajikSecretUnlocked: false,
    gunsmithDialogStep: 0,
    gunsmithUnlocked: (() => {
      try { return localStorage.getItem(GUNSMITH_KEY) === "1"; } catch (_) { return false; }
    })(),
    invOpen: false,
    weaponSkill: (() => {
      try {
        const raw = localStorage.getItem(WEAPON_SKILL_KEY);
        if (raw) {
          const d = JSON.parse(raw);
          return {
            level: Math.max(0, Math.min(MAX_WEAPON_LEVEL, Number(d.level) || 0)),
            xp: Math.max(0, Number(d.xp) || 0),
            tutorialSeen: Boolean(d.tutorialSeen),
            totalHits: Math.max(0, Number(d.totalHits) || 0),
            bestScore: Math.max(0, Number(d.bestScore) || 0),
          };
        }
        const rawOld = localStorage.getItem("mellstroy_murino_wskill_v1");
        if (rawOld) {
          const dOld = JSON.parse(rawOld);
          let oldTotal = Number(dOld.xp) || 0;
          const oldLv = Math.max(0, Math.min(MAX_WEAPON_LEVEL, Number(dOld.level) || 0));
          for (let i = 0; i < oldLv; i++) oldTotal += Math.round(160 + i * 120 + i * i * 22);
          let remXp = Math.round(oldTotal / 4);
          let newLv = 0;
          while (newLv < MAX_WEAPON_LEVEL) {
            const need = Math.round(900 + newLv * 650 + newLv * newLv * 140);
            if (remXp >= need) { remXp -= need; newLv += 1; } else break;
          }
          const migrated = {
            level: newLv,
            xp: newLv >= MAX_WEAPON_LEVEL ? 0 : remXp,
            tutorialSeen: Boolean(dOld.tutorialSeen),
            totalHits: Math.max(0, Number(dOld.totalHits) || 0),
            bestScore: Math.max(0, Number(dOld.bestScore) || 0),
          };
          localStorage.setItem(WEAPON_SKILL_KEY, JSON.stringify(migrated));
          return migrated;
        }
      } catch (_) {}
      return { level: 0, xp: 0, tutorialSeen: false, totalHits: 0, bestScore: 0 };
    })(),
    range: {
      open: false,
      phase: "idle", // "briefing" | "playing" | "ended" | "idle"
      aimX: 640,
      aimY: 320,
      recoilX: 0,
      recoilY: 0,
      recoilKick: 0,
      muzzleFlash: 0,
      roomLight: 0,
      hitMarkerTimer: 0,
      hitMarkerCrit: false,
      missFlash: 0,
      ammo: 30,
      maxAmmo: 30,
      reloading: false,
      reloadTimer: 0,
      fireCd: 0,
      mouseDown: false,
      spawnTimer: 0.5,
      nextRailIdx: 0,
      misses: 0,
      maxMisses: 3,
      hits: 0,
      headshots: 0,
      sessionXp: 0,
      targets: [],
      shells: [],
      particles: [],
      smoke: [],
      popups: [],
      levelUpBanner: 0,
      levelUpText: "",
    },
    casino: {
      open: false,
      spinning: false,
      bet: 50,
      leverPull: 0,
      leverAnimTimer: 0,
      spinElapsed: 0,
      reelStopTimes: [1.05, 1.75, 2.55],
      reelOffsets: [0.2, 2.4, 4.1],
      reelSpeeds: [0, 0, 0],
      reelStopped: [true, true, true],
      reelSymbols: ["banana", "plum", "grape"],
      targetOutcome: null,
      tickAcc: [0, 0, 0],
      lightPhase: 0,
      jackpotActive: false,
      jackpotDialogOpen: false,
      jackpotTime: 0,
      jackpotWinAmt: 0,
      jackpotParticles: [],
      spinsCount: 0,
      totalWon: 0,
      flashWinTimer: 0,
      lastResultKind: "idle",
      mellHideTimer: null,
      fogHostSpeechIdx: 0,
    },
    myt: {
      dialogOpen: false,
      activeDialogNpc: null,
      inBasin: false,
      boomboxMuted: false,
      kppBarrierOpen: 0,
      kppBarrierHintCd: 0,
      hoveredTramSlot: null,
      foamBurstTimer: 0,
      carwashTimer: 0,
      carwashCd: 0,
      carwashRoamerActive: false,
      lift: { active: false, timer: 0, targetZone: null, spawnX: 220, spawnY: 540, goingUp: true },
      arturGreeted: false,
      arturPending: false,
      arturTimer: 0,
      arturVoidAnim: 0,
      voiceCd: 0,
      artur: { x: 960, y: 598, dir: 1, minX: 520, maxX: 1680, speed: 68, walkPhase: 0 },
      giga: { x: 1480, y: 596, dir: 1, minX: 640, maxX: 3650, speed: 68, walkPhase: 0 },
      roamers: [
        { id: "r1", zone: "mytishchi", x: 2420, y: 516, dir: 1, speed: 78, variant: "swim_blue", mode: "goto_wash", timer: 2.5, phase: 0.4, cleanTimer: 0, washSpotX: 3017 },
        { id: "r2", zone: "mytishchi", x: 980, y: 584, dir: 1, speed: 72, variant: "swim_blue", mode: "walk", timer: 4.5, phase: 1.7, cleanTimer: 0, washSpotX: 3157 },
        { id: "r3", zone: "mytishchi", x: 3512, y: 565, dir: 1, speed: 74, variant: "swim_white", mode: "walk", timer: 5.5, phase: 2.9, cleanTimer: 12, washSpotX: 3262 },
        { id: "r4", zone: "him_grad", x: 1220, y: 585, dir: -1, speed: 70, variant: "swim_white", mode: "walk", timer: 4.0, phase: 0.8, cleanTimer: 9, washSpotX: 3102 },
        { id: "r5", zone: "him_grad", x: 2880, y: 562, dir: -1, speed: 75, variant: "swim_purple", mode: "walk", timer: 6.0, phase: 2.1, cleanTimer: 6, washSpotX: 3202 },
        { id: "r6", zone: "him_grad", x: 3650, y: 572, dir: -1, speed: 68, variant: "swim_purple", mode: "walk", timer: 5.0, phase: 3.4, cleanTimer: 4, washSpotX: 3052 },
        { id: "r7", zone: "him_grad", x: 640, y: 580, dir: 1, speed: 66, variant: "mini_big", mode: "walk", timer: 4.5, phase: 1.1, cleanTimer: 0, washSpotX: 3132 },
        { id: "r8", zone: "mytishchi", x: 1740, y: 590, dir: -1, speed: 70, variant: "swim_blue", mode: "walk", timer: 5.2, phase: 4.2, cleanTimer: 10, washSpotX: 3232 },
      ],
      capturedGryazny: [],
      washedCount: (() => {
        try { return Number(localStorage.getItem("mellstroy_myt_washed_v1")) || 0; } catch (_) { return 0; }
      })(),
      gryazny: [],
      gryazenSpawnTimer: 1.5,
      pomylsyaAnimTimer: 0,
      pomylsyaReward: 20,
      tubs: [
        { x: 2932, y: 522, occupant: null, timer: 0, dur: 15, done: false },
        { x: 3097, y: 522, occupant: null, timer: 0, dur: 15, done: false },
        { x: 3261, y: 522, occupant: null, timer: 0, dur: 15, done: false },
      ],
      bubbles: [],
      poolSwimmers: [
        { zone: "mytishchi", variant: "white", x: 380, y: 510, dir: 1, minX: 260, maxX: 1050, speed: 56, shoutTimer: 1.5 },
        { zone: "mytishchi", variant: "blue", x: 1420, y: 506, dir: -1, minX: 1120, maxX: 1960, speed: 62, shoutTimer: 3.1 },
        { zone: "mytishchi", variant: "white", x: 2240, y: 508, dir: 1, minX: 2020, maxX: 2690, speed: 56, shoutTimer: 4.2 },
        { zone: "him_grad", variant: "purple", x: 480, y: 492, dir: 1, minX: 240, maxX: 1060, speed: 62, shoutTimer: 1.9 },
        { zone: "him_grad", variant: "blue", x: 1460, y: 492, dir: -1, minX: 1120, maxX: 1860, speed: 66, shoutTimer: 3.5 },
      ],
      pickups: [
        { zone: "mytishchi", x: 590, y: 585, collected: false },
        { zone: "mytishchi", x: 1840, y: 590, collected: false },
        { zone: "mytishchi", x: 3040, y: 595, collected: false },
        { zone: "him_grad", x: 420, y: 636, collected: false },
        { zone: "him_grad", x: 1440, y: 634, collected: false },
        { zone: "him_grad", x: 3250, y: 596, collected: false },
      ],
    },
    wb: (() => {
      try {
        const raw = localStorage.getItem(WB_SAVE_KEY);
        if (raw) {
          const d = JSON.parse(raw);
          return {
            introSeen: Boolean(d.introSeen),
            hired: Boolean(d.hired),
            level: Math.max(0, Math.min(15, Number(d.level) || 0)),
            xp: Math.max(0, Number(d.xp) || 0),
            quests: {
              scans: Number(d.quests?.scans) || 0,
              punches: Number(d.quests?.punches) || 0,
              rares: Number(d.quests?.rares) || 0,
              doneScans: Number(d.quests?.doneScans) || 0,
              donePunches: Number(d.quests?.donePunches) || 0,
              doneRares: Number(d.quests?.doneRares) || 0,
              cdScans: Number(d.quests?.cdScans) || 0,
              cdPunches: Number(d.quests?.cdPunches) || 0,
              cdRares: Number(d.quests?.cdRares) || 0,
            },
          };
        }
      } catch (_) {}
      return {
        introSeen: false,
        hired: false,
        level: 0,
        xp: 0,
        quests: {
          scans: 0,
          punches: 0,
          rares: 0,
          doneScans: 0,
          donePunches: 0,
          doneRares: 0,
          cdScans: 0,
          cdPunches: 0,
          cdRares: 0,
        },
      };
    })(),
    wbShift: {
      active: false,
      earned: 0,
      raidActive: false,
      pendingIntro: false,
      client: null,
      waitTimer: 0,
      fetching: false,
      fetchTimer: 0,
      fetchDur: 2.0,
      parcelResultTimer: 0,
      phoneIdx: 0,
      isDumb: false,
      parcelsLeft: 1,
      scanProgress: 0,
      scanArmed: false,
      lastScanY: null,
      dragging: false,
    },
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
            ammoAk: Math.max(0, Number(parsed.ammoAk) || 0),
            ammoPm: Math.max(0, Number(parsed.ammoPm) || 0),
            papakhaWorn: Boolean(parsed.papakhaWorn),
            hotbar: Array.isArray(parsed.hotbar)
              ? [parsed.hotbar[0] || null, parsed.hotbar[1] || null, parsed.hotbar[2] || null]
              : [null, null, null],
          };
        }
      } catch (_) {}
      return { items: [], helmet: null, hasPrioraKey: false, ammoAk: 0, ammoPm: 0, papakhaWorn: false, hotbar: [null, null, null] };
    })(),
    bratvaOwned: (() => {
      try { return localStorage.getItem(SKILL_BRATVA_KEY) === "1"; } catch (_) { return false; }
    })(),
    teleportOwned: (() => {
      try { return localStorage.getItem(SKILL_TELEPORT_KEY) === "1"; } catch (_) { return false; }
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
    nauseaTimer: 0,
    bratvaCooldown: 0,
    bratvaSummons: [],
    cameraX: 0,
    camLookY: 0,
    pointerActive: false,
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
        if (!localStorage.getItem("mellstroy_murino_gift50k_v1")) {
          val += 50000;
          localStorage.setItem(STORAGE_KEY, String(val));
          localStorage.setItem("mellstroy_murino_gift50k_v1", "1");
        }
        if (!localStorage.getItem("mellstroy_murino_gift10k_v2")) {
          val += 10000;
          localStorage.setItem(STORAGE_KEY, String(val));
          localStorage.setItem("mellstroy_murino_gift10k_v2", "1");
        }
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

  // ===== NPC VISIBILITY MANAGER (NPCs remain visible on scene after dialogs) =====
  const npcVis = {};

  function getNpcEntry(id) {
    if (!id) return { alpha: 1, mode: "idle", cooldown: 0 };
    if (!npcVis[id]) {
      npcVis[id] = { alpha: 1, mode: "idle", cooldown: 0 };
    }
    return npcVis[id];
  }

  function getNpcAlpha(id) {
    return getNpcEntry(id).alpha;
  }

  function isNpcInteractive(id) {
    const e = getNpcEntry(id);
    return e.alpha > 0.25;
  }

  function setNpcAlphaFade(id, alpha, done) {
    if (!id) return;
    const e = getNpcEntry(id);
    e.alpha = 1;
    e.mode = "idle";
    e.cooldown = 0;
  }

  function onNpcDialogClosed(id) {
    if (!id) return;
    const e = getNpcEntry(id);
    e.alpha = 1;
    e.mode = "idle";
    e.cooldown = 0;
  }

  function getNpcAnchorX(id) {
    switch (id) {
      case "big_myt": return 540;
      case "cloud_entity": return 1100;
      case "lifeguard_myt": return 1220;
      case "bar_myt": return 1920;
      case "artur": return state.myt.artur.x;
      case "giga_myt": return state.myt.giga.x;
      case "giga_kpp_border": return 395;
      case "giga_kpp_depot": return 225;
      case "moydodyr": return 2675;
      case "border_mytya": return 4030;
      case "wizard": return 278;
      case "rustam": return 995;
      case "chupap": return 515;
      case "adam": return 520;
      case "gunsmith": return 880;
      case "tom": return 440;
      case "flug": return 1065;
      case "dorm": return 470;
      case "prapor": return 1320;
      case "litvin": return 1960;
      case "fog_host": return 480;
      default: return null;
    }
  }

  function updateNpcVis(dt) {
    const p = state.player;
    for (const id of Object.keys(npcVis)) {
      const e = npcVis[id];
      if (e.mode === "hidden") {
        e.cooldown -= dt;
        const ax = getNpcAnchorX(id);
        const farEnough = ax !== null && Math.abs(p.x - ax) > 220 && e.cooldown <= 1.6;
        if (e.cooldown <= 0 || farEnough) {
          e.mode = "fading_in";
        }
      } else if (e.mode === "fading_in") {
        e.alpha = Math.min(1, e.alpha + dt * 2.4);
        if (e.alpha >= 1) {
          e.alpha = 1;
          e.mode = "idle";
        }
      }
    }
  }

  function resetZoneNpcs(zoneId) {
    for (const id of Object.keys(npcVis)) {
      npcVis[id].alpha = 1;
      npcVis[id].mode = "idle";
      npcVis[id].cooldown = 0;
    }
  }

  function getNpcAlphaMap() {
    return {
      lifeguard_myt: getNpcAlpha("lifeguard_myt"),
      bar_myt: getNpcAlpha("bar_myt"),
      dorm: getNpcAlpha("dorm"),
      prapor: getNpcAlpha("prapor"),
    };
  }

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
    if (window.MurinoDialog && bossDialogOverlay && bossDialogText) {
      if (step === 0) {
        window.MurinoDialog.startSession({
          id: "boss",
          overlayEl: bossDialogOverlay,
          cardEl: bossDialogCard,
          speechEl: bossDialogText,
          nextBtn: bossDialogNext,
          lines: BOSS_DIALOG_LINES,
          charMs: 28,
          alwaysShowNext: true,
          revealActionsOnLastLine: false,
          nextLabel: "ДАЛЕЕ →",
          finishLabel: "НАЧАТЬ БОЙ!",
          onComplete: () => {
            if (state.litBoss && state.litBoss.stage === "dialog") {
              startBossIntroVideo();
            }
          },
        });
      }
      return;
    }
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
    if (window.MurinoDialog) window.MurinoDialog.forceReset("boss");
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
    if (zoneNet.online() && !zoneNet.isHost()) { coopSend({ type: "boss_advance" }); return; }
    const b = state.litBoss;
    if (!b || b.stage !== "dialog") return;
    unlockAudio();
    if (window.MurinoDialog) {
      window.MurinoDialog.advance("boss");
      return;
    }
    if (b.dialogStep === 0) {
      showBossDialogStep(1);
    } else {
      startBossIntroVideo();
    }
  }

  function clearBossEnemyBullets() {
    for (const bul of state.bullets) {
      if (!bul.fromPlayer && !bul.remoteFriendly) {
        bul._clear = true;
      }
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
    clearBossEnemyBullets();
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
      litvinVibeEl.onended = null;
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
    if (zoneNet.requestHit(b, rawDmg, knockDirX, 0, fromBullet, zoneNet.net.attackOwner)) return;
    if (window.MurinoAudio) {
      if (fromBullet) window.MurinoAudio.playBulletHit(audioCtx, settings.sfxVol);
      else if (rawDmg !== 3) window.MurinoAudio.playMeleeHit(audioCtx, settings.sfxVol, rawDmg === 2);
    }
    if (window.MurinoEffects) {
      window.MurinoEffects.spawnHitSparks(b.x, b.y - 78, b.phase === 2 ? "#f87171" : "#34d399", 10);
    }
    const baseHit = fromBullet
      ? Math.round(rawDmg * (34 / 3))
      : rawDmg >= 15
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
      clearBossEnemyBullets();
      stopLitvinAudio();
      state.litBossDefeated = true;
      state.litBossRespawnAt = Date.now() + LIT_BOSS_RESPAWN_MS;
      try {
        localStorage.setItem(LIT_BOSS_KEY, "1");
        localStorage.setItem(LIT_BOSS_RESPAWN_KEY, String(state.litBossRespawnAt));
      } catch (_) {}
      if (!zoneNet.online()) spawnFollarBills(b.x, b.y + 10, 26);
      if (!zoneNet.online() && addInvItem({ id: "lit_original", name: "Lit Energy", emoji: "⚡", img: "assets/can_original.png", heal: 34, speedBuff: 12, kind: "drink", stackable: true, qty: 2 })) {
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
    if (zoneNet.online() && !zoneNet.isHost()) { state.dog = null; state.litBoss = null; return; }
    stopDogBarkLoop();
    spawnLitBoss(zoneId);
    if (zoneId === "granitsa" && state.myt.gryazny.length === 0) {
      spawnBorderGryazen(3);
    }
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
    if (window.MurinoMilkQuest) window.MurinoMilkQuest.syncHud();
  }

  function updateHpHUD() {
    const p = state.player;
    const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    hpFillEl.style.width = `${pct}%`;
    hpTextEl.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    hpPillEl.classList.toggle("low", p.hp <= 35);
  }

  function setUiIconText(el, icon, text, color = "") {
    if (!el) return;
    const sp = document.createElement("span");
    sp.className = "mi";
    if (color) sp.style.color = color;
    sp.textContent = icon;
    el.replaceChildren(sp, document.createTextNode(text ? " " + text : ""));
  }

  function updateWeaponHUD() {
    const p = state.player;
    if (p.weapon && (p.ammo > 0 || p.weapon === "ak" || p.weapon === "pm" || p.weapon === "chistolov")) {
      weaponPillEl.classList.remove("hidden");
      if (p.weapon === "chistolov") {
        p.ammo = 1;
        weaponIconEl.src = "assets/chistolov.png";
        setUiIconText(punchEmojiEl, "bubble_chart", "");
        punchTextEl.textContent = "ЛОВИТЬ";
        weaponAmmoEl.textContent = `${state.myt.capturedGryazny.length}/${MAX_CHISTOLOV_CAP}`;
      } else if (p.weapon === "ak") {
        p.ammo = state.inv.ammoAk || 0;
        weaponIconEl.src = "assets/gun_ak.png";
        setUiIconText(punchEmojiEl, "my_location", "");
        punchTextEl.textContent = "ОГОНЬ";
        weaponAmmoEl.textContent = `${p.ammo} патр.`;
      } else if (p.weapon === "pm") {
        p.ammo = state.inv.ammoPm || 0;
        weaponIconEl.src = "assets/gun_pm.png";
        setUiIconText(punchEmojiEl, "my_location", "");
        punchTextEl.textContent = "ОГОНЬ";
        weaponAmmoEl.textContent = `${p.ammo} патр.`;
      } else {
        weaponIconEl.src = "assets/hammer.png";
        setUiIconText(punchEmojiEl, "hardware", "");
        punchTextEl.textContent = "МОЛОТ";
        weaponAmmoEl.textContent = `${p.ammo}/20`;
      }
    } else {
      weaponPillEl.classList.add("hidden");
      setUiIconText(punchEmojiEl, "sports_mma", "");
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
    if (e.code === "F11" && !e.repeat) {
      e.preventDefault();
      if (window.pywebview && window.pywebview.api && window.pywebview.api.toggle_fullscreen) {
        window.pywebview.api.toggle_fullscreen();
      } else if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return;
    }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);
    if ((e.code === "Space" || e.code === "KeyJ" || e.code === "KeyF" || e.code === "Enter") && !e.repeat) {
      if (state.litBoss && state.litBoss.stage === "dialog") {
        advanceBossDialog();
        return;
      }
      if (state.myt.dialogOpen) {
        if ((e.code === "Space" || e.code === "Enter") && window.MurinoDialog) {
          window.MurinoDialog.advance("myt");
        }
        return;
      }
      if (state.tajikOpen || state.wizardOpen || state.wbOpen) {
        if ((e.code === "Space" || e.code === "Enter") && window.MurinoDialog) {
          const dlgId = state.tajikOpen ? "tajik" : state.wizardOpen ? "wizard" : "wb";
          if (window.MurinoDialog.isTyping(dlgId)) {
            window.MurinoDialog.advance(dlgId);
          }
        }
        return;
      }
      if (state.paused || state.invOpen || state.teleportOpen || state.range.open || state.casino.open) return;
      if (!state.started) startGame();
      else if (state.dead) retryGame();
      else triggerAttack();
    } else if (e.code === "KeyE" && !e.repeat && state.litBoss && state.litBoss.stage === "dialog") {
      advanceBossDialog();
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));

  function hitTestTramSlot(worldX, worldY) {
    if ((state.zoneId !== "tram_depot" && state.zoneId !== "tram_interior") || !window.MurinoMilkQuest || !window.MurinoMilkQuest.getTramSlots) {
      return null;
    }
    const slots = window.MurinoMilkQuest.getTramSlots(state.zoneId);
    for (const s of slots) {
      if (window.MurinoMilkQuest.isPartInstalled && window.MurinoMilkQuest.isPartInstalled(s.id)) continue;
      if (
        worldX >= s.x - s.w / 2 - 10 &&
        worldX <= s.x + s.w / 2 + 10 &&
        worldY >= s.y - s.h / 2 - 32 &&
        worldY <= s.y + s.h / 2 + 10
      ) {
        return s;
      }
    }
    return null;
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.teleportOpen || state.tajikOpen || state.wbOpen || state.invOpen || state.range.open || state.casino.open || state.myt.dialogOpen) return;
    if (e.pointerType === "mouse") {
      unlockAudio();
      if (state.zoneId === "tram_depot" || state.zoneId === "tram_interior") {
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
        const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
        const slot = hitTestTramSlot(cx + state.cameraX, cy);
        if (slot && window.MurinoMilkQuest && window.MurinoMilkQuest.tryInstallSlot) {
          window.MurinoMilkQuest.tryInstallSlot(slot.id);
          return;
        }
      }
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
      syncMurinoTheme();
    } else {
      syncMurinoTheme();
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
        buyBratvaBtn.textContent = "БРАТВА КУПЛЕНА ✓";
        buyBratvaBtn.disabled = true;
      } else if (state.follars < 200) {
        buyBratvaBtn.textContent = `БРАТВА • 200 $F (ЕСТЬ ${state.follars})`;
        buyBratvaBtn.disabled = true;
      } else {
        buyBratvaBtn.textContent = "БРАТВА • 200 $F";
        buyBratvaBtn.disabled = false;
      }
    }
    if (skillTeleportBtn) {
      skillTeleportBtn.classList.toggle("hidden", !state.teleportOwned || !state.started || state.dead);
    }
    if (buyTeleportBtn) {
      if (state.teleportOwned) {
        buyTeleportBtn.textContent = "🌀 ТЕЛЕПОРТ КУПЛЕН ✓";
        buyTeleportBtn.disabled = true;
      } else if (state.follars < TELEPORT_SKILL_COST) {
        buyTeleportBtn.textContent = `🌀 ТЕЛЕПОРТ • ${TELEPORT_SKILL_COST} $F`;
        buyTeleportBtn.disabled = true;
      } else {
        buyTeleportBtn.textContent = `🌀 ТЕЛЕПОРТ • ${TELEPORT_SKILL_COST} $F`;
        buyTeleportBtn.disabled = false;
      }
    }
    if (window.MurinoMilkQuest) window.MurinoMilkQuest.syncHud();
  }

  function buyTeleportSkill() {
    if (state.teleportOwned || state.follars < TELEPORT_SKILL_COST) return;
    state.follars -= TELEPORT_SKILL_COST;
    state.teleportOwned = true;
    try {
      localStorage.setItem(STORAGE_KEY, String(state.follars));
      localStorage.setItem(SKILL_TELEPORT_KEY, "1");
    } catch (_) {}
    updateFollarsHUD(false);
    sfxMenuPickup();
    playTone(587.33, 0.14, "triangle", 0.1);
    playTone(880.0, 0.22, "triangle", 0.1, null, 0.09);
    state.popups.push({
      x: state.player.x,
      y: state.player.y - 135,
      text: "🌀 СКИЛЛ: ТЕЛЕПОРТ ПО ЛОКАЦИЯМ (V)!",
      color: "#38bdf8",
      age: 0,
      maxAge: 1.8,
    });
    syncBratvaHUD();
    closeWizardDialog();
  }

  function openTeleportDialog() {
    if (!state.teleportOwned || !state.started || state.dead || state.paused || state.transition.active || state.wbShift.active || state.range.open || state.casino.open || state.myt.dialogOpen || state.tajikOpen || state.wbOpen || state.invOpen || state.wizardOpen) return;
    state.teleportOpen = true;
    keys.clear();
    if (teleportGrid) {
      teleportGrid.innerHTML = "";
      for (const loc of TELEPORT_DESTINATIONS) {
        const locked = Boolean(loc.requiresBoss && !state.litBossDefeated);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tp-loc-btn" + (state.zoneId === loc.id ? " current" : "") + (locked ? " locked" : "");
        b.disabled = locked;
        b.innerHTML = locked
          ? `<strong>🔒 ${loc.name}</strong><span>Сначала победи Литвина на заводе</span>`
          : `<strong>${loc.name}</strong><span>${loc.sub}</span>`;
        b.addEventListener("click", () => teleportToZone(loc));
        teleportGrid.appendChild(b);
      }
    }
    if (teleportOverlay) teleportOverlay.classList.remove("hidden");
  }

  function closeTeleportDialog() {
    state.teleportOpen = false;
    if (teleportOverlay) teleportOverlay.classList.add("hidden");
  }

  function teleportToZone(loc) {
    if (!loc || state.transition.active) return;
    if (loc.requiresBoss && !state.litBossDefeated) {
      state.popups.push({
        x: state.player.x,
        y: state.player.y - 135,
        text: "🔒 СНАЧАЛА ПОБЕДИ ЛИТВИНА НА ЗАВОДЕ!",
        color: "#f87171",
        age: 0,
        maxAge: 1.6,
      });
      return;
    }
    closeTeleportDialog();
    if (state.drivingPriora) {
      state.drivingPriora = false;
      state.parkedPriora = { zoneId: state.zoneId, x: state.player.x, y: state.player.y, facingX: state.player.facingX >= 0 ? 1 : -1 };
      if (window.MurinoAudio) window.MurinoAudio.stopPrioraEngine();
    }
    playTone(660, 0.12, "sine", 0.1);
    playTone(990, 0.22, "triangle", 0.09, null, 0.08);
    startTransition({ targetZone: loc.id, spawnX: loc.x, spawnY: loc.y, doorSound: loc.sound || null });
  }

  function openWizardDialog() {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.wbOpen || state.invOpen || state.range.open || state.casino.open || state.myt.dialogOpen) return;
    if (!isNpcInteractive("wizard")) return;
    state.wizardOpen = true;
    keys.clear();
    syncBratvaHUD();
    const wizText =
      "«Слышь, внучок... Район тут дикий. За <b>200 Фолларов</b> передам тебе древний скилл: <b>«Призывать братву»</b>! Три ровных братка вылетают по кнопке, у каждого удар раз в <b>2 сек</b> и урон <b>3 HP</b>!»";
    if (window.MurinoDialog && wizardOverlay && wizardSpeechP) {
      window.MurinoDialog.startSession({
        id: "wizard",
        overlayEl: wizardOverlay,
        cardEl: wizardCard,
        speechEl: wizardSpeechP,
        npcId: "wizard",
        lines: [wizText],
        charMs: 28,
        revealActionsOnLastLine: false,
        onNpcFade: setNpcAlphaFade,
        onUnlockControls: () => {
          state.wizardOpen = false;
        },
        onComplete: (id) => {
          state.wizardOpen = false;
          if (id) onNpcDialogClosed(id);
        },
      });
      return;
    }
    if (wizardOverlay) wizardOverlay.classList.remove("hidden");
  }

  function closeWizardDialog(immediate = false) {
    if (immediate) {
      state.wizardOpen = false;
      if (window.MurinoDialog) window.MurinoDialog.forceReset("wizard");
      if (wizardOverlay) wizardOverlay.classList.add("hidden");
      return;
    }
    if (window.MurinoDialog && window.MurinoDialog.close("wizard")) {
      return;
    }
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
    if (zoneNet.online()) {
      coopSend({ type: "host_summon" });
      state.bratvaCooldown = 20;
      syncBratvaHUD();
      return;
    }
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

  let selectedHotbarAssignSlot = null;

  function isWeaponItemId(id) {
    return id === "weapon_ak" || id === "weapon_pm" || id === "weapon_chistolov";
  }

  function findItemMetaById(id) {
    if (!id) return null;
    const inItems = state.inv.items.find((it) => it.id === id);
    if (inItems) return { ...inItems, equipped: false };
    if (id === "bucket" && state.inv.helmet === "bucket") {
      return { id: "bucket", name: "Ведро на голову", img: "assets/bucket.png", equipped: true };
    }
    if (id === "papakha" && state.inv.helmet === "papakha") {
      return { id: "papakha", name: "Папаха", img: "assets/papakha.png", equipped: true };
    }
    if (id === "army_helmet" && state.inv.helmet === "helmet") {
      return { id: "army_helmet", name: "Каска СШ-68", emoji: "🪖", equipped: true };
    }
    return null;
  }

  function syncQuickHotbarHUD() {
    if (!quickHotbarHud) return;
    const show =
      state.started &&
      !state.dead &&
      !(state.wbShift.active && !state.wbShift.raidActive);
    quickHotbarHud.classList.toggle("hidden", !show);
    const hotbar = state.inv.hotbar || [null, null, null];
    for (let s = 0; s < 3; s++) {
      const btn = quickHotbarHud.querySelector(`[data-qslot="${s}"]`);
      const contentEl = document.getElementById(`qslot-content-${s}`);
      const qtyEl = document.getElementById(`qslot-qty-${s}`);
      if (!btn || !contentEl || !qtyEl) continue;
      const itemId = hotbar[s];
      const meta = findItemMetaById(itemId);
      let isActive = false;
      if (!meta) {
        contentEl.innerHTML = `<span class="quick-slot-empty"><span class="mi">${s === 0 ? "my_location" : "add"}</span></span>`;
        qtyEl.textContent = "";
      } else {
        if (meta.id === "bucket") {
          contentEl.innerHTML = `<img src="assets/bucket.png" class="flip-y" alt="Ведро" />`;
          isActive = state.inv.helmet === "bucket";
          qtyEl.textContent = isActive ? "НАДЕТО" : "";
        } else if (meta.id === "weapon_chistolov") {
          isActive = state.player.weapon === "chistolov";
          contentEl.innerHTML = `<img src="${meta.img}" alt="${meta.name}" />`;
          qtyEl.textContent = `${state.myt.capturedGryazny.length}/${MAX_CHISTOLOV_CAP}`;
        } else if (meta.id === "weapon_ak" || meta.id === "weapon_pm") {
          const wType = meta.id === "weapon_ak" ? "ak" : "pm";
          const ammoCnt = wType === "ak" ? (state.inv.ammoAk || 0) : (state.inv.ammoPm || 0);
          isActive = state.player.weapon === wType;
          contentEl.innerHTML = `<img src="${meta.img}" alt="${meta.name}" />`;
          qtyEl.textContent = `${ammoCnt}`;
        } else if (meta.img) {
          contentEl.innerHTML = `<img src="${meta.img}" alt="${meta.name}" />`;
          isActive = Boolean(meta.equipped);
          qtyEl.textContent = meta.equipped ? "✓" : (meta.qty > 1 ? `×${meta.qty}` : "");
        } else {
          contentEl.innerHTML = `<span class="mc-slot-icon">${meta.emoji || "📦"}</span>`;
          isActive = Boolean(meta.equipped);
          qtyEl.textContent = meta.equipped ? "✓" : (meta.qty > 1 ? `×${meta.qty}` : "");
        }
      }
      btn.classList.toggle("active", isActive);
    }
  }

  function assignItemToQuickSlot(itemId, slotIdx) {
    if (!itemId || slotIdx < 0 || slotIdx > 2) return false;
    if (!Array.isArray(state.inv.hotbar)) state.inv.hotbar = [null, null, null];
    if (slotIdx === 0 && !isWeaponItemId(itemId)) {
      if (mcTipText) mcTipText.textContent = "⚠️ В 1-й слот можно класть только оружие!";
      state.popups.push({ x: state.player.x, y: state.player.y - 115, text: "В 1-й слот только оружие!", color: "#f87171", age: 0, maxAge: 1.0 });
      return false;
    }
    // Avoid duplicates across quick slots if re-placing
    for (let i = 0; i < 3; i++) {
      if (state.inv.hotbar[i] === itemId) state.inv.hotbar[i] = null;
    }
    state.inv.hotbar[slotIdx] = itemId;
    selectedHotbarAssignSlot = null;
    if (mcTipText) mcTipText.textContent = "ЛКМ — использовать • Перетащи / ПКМ — в слот 1–3";
    saveInv();
    if (state.invOpen) renderInventory();
    return true;
  }

  function saveInv() {
    try { localStorage.setItem(INV_KEY, JSON.stringify(state.inv)); } catch (_) {}
    syncQuickHotbarHUD();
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
    if (!Array.isArray(state.inv.hotbar)) state.inv.hotbar = [null, null, null];
    if (isWeaponItemId(item.id) && !state.inv.hotbar[0]) {
      state.inv.hotbar[0] = item.id;
    }
    saveInv();
    return true;
  }

  function getInvQty(id) {
    let total = 0;
    for (const it of state.inv.items) {
      if (it.id === id) total += it.qty || 1;
    }
    return total;
  }

  function removeInvItem(id, count = 1) {
    let left = count;
    for (let i = state.inv.items.length - 1; i >= 0 && left > 0; i--) {
      const it = state.inv.items[i];
      if (it.id !== id) continue;
      const q = it.qty || 1;
      if (q <= left) {
        left -= q;
        state.inv.items.splice(i, 1);
      } else {
        it.qty = q - left;
        left = 0;
      }
    }
    saveInv();
    return left === 0;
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
    } else if (state.inv.helmet === "papakha" && sprites.papakha.complete && sprites.papakha.naturalWidth > 0) {
      const pw = 46;
      const ph = 38;
      pctx.drawImage(sprites.papakha, cx - pw / 2, baseY - drawH - 6, pw, ph);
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

  function useInvItemAt(idx) {
    const it = state.inv.items[idx];
    if (!it) return;
    if (it.id === "bucket" || it.id === "army_helmet" || it.id === "papakha") {
      const helmType = it.id === "army_helmet" ? "helmet" : it.id === "papakha" ? "papakha" : "bucket";
      if (state.inv.helmet === helmType) {
        state.inv.helmet = null;
      } else {
        const prevHelm = state.inv.helmet;
        state.inv.helmet = helmType;
        if (helmType === "papakha") state.inv.papakhaWorn = true;
        state.inv.items.splice(idx, 1);
        if (prevHelm) {
          addInvItem(
            prevHelm === "helmet"
              ? { id: "army_helmet", name: "Каска СШ-68", emoji: "🪖", stackable: false, qty: 1 }
              : prevHelm === "papakha"
              ? { id: "papakha", name: "Папаха", img: "assets/papakha.png", stackable: false, qty: 1 }
              : { id: "bucket", name: "Ведро на голову", stackable: false, qty: 1 }
          );
        }
      }
      saveInv();
      if (state.invOpen) renderInventory();
    } else if (it.id === "weapon_chistolov") {
      if (state.player.weapon === "chistolov") {
        state.player.weapon = null;
        state.player.ammo = 0;
      } else {
        state.player.weapon = "chistolov";
        state.player.ammo = 1;
      }
      updateWeaponHUD();
      syncQuickHotbarHUD();
      if (state.invOpen) renderInventory();
    } else if (it.id === "weapon_ak" || it.id === "weapon_pm") {
      const wType = it.id === "weapon_ak" ? "ak" : "pm";
      if (state.player.weapon === wType) {
        state.player.weapon = null;
        state.player.ammo = 0;
      } else {
        state.player.weapon = wType;
        state.player.ammo = wType === "ak" ? (state.inv.ammoAk || 0) : (state.inv.ammoPm || 0);
      }
      updateWeaponHUD();
      syncQuickHotbarHUD();
      if (state.invOpen) renderInventory();
    } else if (it.id === "myt_basin") {
      togglePlayerBasin();
      if (state.invOpen) renderInventory();
    } else if (it.heal) {
      const isDrink = it.kind === "drink";
      if (state.player.hp >= state.player.maxHp && !isDrink && !it.nausea && !it.speedBuff) return;
      const prevHp = state.player.hp;
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + it.heal);
      updateHpHUD();
      if (isDrink) {
        if (window.MurinoAudio) window.MurinoAudio.playDrinkSoda(audioCtx, settings.sfxVol);
      } else if (window.MurinoAudio) {
        window.MurinoAudio.playEatCrunch(audioCtx, settings.sfxVol);
      }
      if (it.clearsNausea && state.nauseaTimer > 0) {
        state.nauseaTimer = 0;
        state.popups.push({
          x: state.player.x,
          y: state.player.y - 144,
          text: "☕ ТОШНОТА ПРОШЛА!",
          color: "#fef08a",
          age: 0,
          maxAge: 1.3,
        });
      }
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
      if (it.nausea) {
        state.nauseaTimer = Math.max(state.nauseaTimer, it.nausea);
        state.popups.push({
          x: state.player.x,
          y: state.player.y - 138,
          text: `🤢 ТОШНОТА ОТ ПЛОХОГО ШОКОЛАДА (${it.nausea}с)`,
          color: "#a3e635",
          age: 0,
          maxAge: 1.8,
        });
      }
      checkFullHpChime(prevHp);
      it.qty -= 1;
      if (it.qty <= 0) state.inv.items.splice(idx, 1);
      saveInv();
      if (state.invOpen) renderInventory();
    }
  }

  function useQuickSlot(slotIdx) {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.wbOpen || state.invOpen || (state.wbShift.active && !state.wbShift.raidActive)) return;
    const itemId = (state.inv.hotbar || [])[slotIdx];
    if (!itemId) return;
    // Check if helmet currently worn should be unequipped on toggle
    if (
      (itemId === "bucket" && state.inv.helmet === "bucket") ||
      (itemId === "papakha" && state.inv.helmet === "papakha") ||
      (itemId === "army_helmet" && state.inv.helmet === "helmet")
    ) {
      const helmObj =
        itemId === "army_helmet"
          ? { id: "army_helmet", name: "Каска СШ-68", emoji: "🪖", stackable: false, qty: 1 }
          : itemId === "papakha"
          ? { id: "papakha", name: "Папаха", img: "assets/papakha.png", stackable: false, qty: 1 }
          : { id: "bucket", name: "Ведро на голову", stackable: false, qty: 1 };
      if (addInvItem(helmObj)) {
        state.inv.helmet = null;
        saveInv();
      }
      return;
    }
    const idx = state.inv.items.findIndex((it) => it.id === itemId);
    if (idx >= 0) {
      useInvItemAt(idx);
    }
  }

  function renderInventory() {
    if (mcArmorStat) {
      mcArmorStat.textContent =
        state.inv.helmet === "helmet"
          ? "🪖 Броня: 35% (СШ-68)"
          : state.inv.helmet === "bucket"
          ? "🛡️ Броня: 20% (Ведро)"
          : state.inv.helmet === "papakha"
          ? "👑 Папаха: 0% брони (Свой)"
          : "🛡️ Броня: 0%";
    }
    if (mcKeyStat) {
      mcKeyStat.textContent = state.inv.hasPrioraKey ? "🗝️ Ключ Приоры: ЕСТЬ" : "🗝️ Ключ Приоры: Нет";
    }
    if (mcJobStat) {
      mcJobStat.textContent = state.wb.hired ? `💼 Работа: Сотрудник WB (Ур. ${state.wb.level})` : "💼 Работа: Безработный";
    }
    if (mcRangeStat) {
      const ws = getWeaponBonuses();
      mcRangeStat.textContent = `🎯 Стрельба (Тир): Ур. ${ws.level}/${MAX_WEAPON_LEVEL} (+${ws.dmgPct}% урон • ${ws.critChance}% крит x${ws.critMul.toFixed(2)})`;
    }
    if (invHelmetSlot) {
      if (state.inv.helmet === "bucket") {
        invHelmetSlot.innerHTML = `<img src="assets/bucket.png" class="flip-y" alt="Ведро" />`;
      } else if (state.inv.helmet === "papakha") {
        invHelmetSlot.innerHTML = `<img src="assets/papakha.png" alt="Папаха" />`;
      } else if (state.inv.helmet === "helmet") {
        invHelmetSlot.innerHTML = `<span class="mc-slot-icon">🪖</span>`;
      } else {
        invHelmetSlot.innerHTML = `<span class="mc-placeholder">🪖</span>`;
      }
    }

    if (mcInvGrid) {
      mcInvGrid.innerHTML = "";
      for (let i = 0; i < 36; i++) {
        const it = state.inv.items[i];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mc-slot";
        if (it) {
          btn.title = `${it.name} (ПКМ или перетащить — в быстрый слот)`;
          btn.draggable = true;
          btn.addEventListener("dragstart", (ev) => {
            if (ev.dataTransfer) ev.dataTransfer.setData("text/plain", it.id);
          });
          if (it.id === "bucket") {
            btn.innerHTML = `<img src="assets/bucket.png" class="flip-y" alt="Ведро" />`;
          } else if (it.id === "weapon_chistolov") {
            const activeMark = state.player.weapon === "chistolov" ? "✓" : "";
            btn.innerHTML = `<img src="${it.img}" alt="${it.name}" /><span class="mc-slot-qty">${activeMark}${state.myt.capturedGryazny.length}/${MAX_CHISTOLOV_CAP}</span>`;
          } else if (it.id === "weapon_ak" || it.id === "weapon_pm") {
            const wType = it.id === "weapon_ak" ? "ak" : "pm";
            const ammoCnt = wType === "ak" ? (state.inv.ammoAk || 0) : (state.inv.ammoPm || 0);
            const activeMark = state.player.weapon === wType ? "✓" : "";
            btn.innerHTML = `<img src="${it.img}" alt="${it.name}" /><span class="mc-slot-qty">${activeMark}${ammoCnt}</span>`;
          } else if (it.img) {
            btn.innerHTML = `<img src="${it.img}" alt="${it.name}" />${it.qty > 1 ? `<span class="mc-slot-qty">${it.qty}</span>` : ""}`;
          } else {
            btn.innerHTML = `<span class="mc-slot-icon">${it.emoji || "📦"}</span>${it.qty > 1 ? `<span class="mc-slot-qty">${it.qty}</span>` : ""}`;
          }
          btn.addEventListener("click", () => {
            if (selectedHotbarAssignSlot !== null) {
              assignItemToQuickSlot(it.id, selectedHotbarAssignSlot);
              return;
            }
            useInvItemAt(i);
          });
          btn.addEventListener("contextmenu", (ev) => {
            ev.preventDefault();
            const hotbar = state.inv.hotbar || [null, null, null];
            let targetSlot = isWeaponItemId(it.id) ? 0 : (!hotbar[1] ? 1 : !hotbar[2] ? 2 : 1);
            assignItemToQuickSlot(it.id, targetSlot);
          });
        }
        mcInvGrid.appendChild(btn);
      }
    }

    if (mcHotbarGrid) {
      mcHotbarGrid.innerHTML = "";
      const hotbar = state.inv.hotbar || [null, null, null];
      for (let s = 0; s < 3; s++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mc-slot" + (s === 0 ? " qslot-weapon" : "") + (selectedHotbarAssignSlot === s ? " qslot-selected" : "");
        btn.title = s === 0 ? "Слот 1 (Оружие): клик — выбрать, ПКМ — очистить" : `Слот ${s + 1} (Любой): клик — выбрать, ПКМ — очистить`;
        const itemId = hotbar[s];
        const meta = findItemMetaById(itemId);
        let inner = `<span class="mc-slot-badge">${s + 1}</span>` + (s === 0 ? `<span class="mc-slot-subtag">🔫</span>` : "");
        if (meta) {
          if (meta.id === "bucket") {
            inner += `<img src="assets/bucket.png" class="flip-y" alt="Ведро" />`;
          } else if (meta.id === "weapon_chistolov") {
            inner += `<img src="${meta.img}" alt="${meta.name}" /><span class="mc-slot-qty">${state.myt.capturedGryazny.length}/${MAX_CHISTOLOV_CAP}</span>`;
          } else if (meta.id === "weapon_ak" || meta.id === "weapon_pm") {
            const wType = meta.id === "weapon_ak" ? "ak" : "pm";
            const ammoCnt = wType === "ak" ? (state.inv.ammoAk || 0) : (state.inv.ammoPm || 0);
            inner += `<img src="${meta.img}" alt="${meta.name}" /><span class="mc-slot-qty">${ammoCnt}</span>`;
          } else if (meta.img) {
            inner += `<img src="${meta.img}" alt="${meta.name}" />${meta.qty > 1 ? `<span class="mc-slot-qty">${meta.qty}</span>` : ""}`;
          } else {
            inner += `<span class="mc-slot-icon">${meta.emoji || "📦"}</span>${meta.qty > 1 ? `<span class="mc-slot-qty">${meta.qty}</span>` : ""}`;
          }
        } else {
          inner += `<span class="mc-placeholder">${s === 0 ? "🔫" : "➕"}</span>`;
        }
        btn.innerHTML = inner;
        btn.addEventListener("dragover", (ev) => ev.preventDefault());
        btn.addEventListener("drop", (ev) => {
          ev.preventDefault();
          const dropId = ev.dataTransfer && ev.dataTransfer.getData("text/plain");
          if (dropId) assignItemToQuickSlot(dropId, s);
        });
        btn.addEventListener("click", () => {
          selectedHotbarAssignSlot = selectedHotbarAssignSlot === s ? null : s;
          if (mcTipText) {
            mcTipText.textContent =
              selectedHotbarAssignSlot === null
                ? "ЛКМ — использовать • Перетащи / ПКМ — в слот 1–3"
                : selectedHotbarAssignSlot === 0
                ? "Кликни на оружие в рюкзаке для Слота 1!"
                : `Кликни на любой предмет для Слота ${selectedHotbarAssignSlot + 1}!`;
          }
          renderInventory();
        });
        btn.addEventListener("contextmenu", (ev) => {
          ev.preventDefault();
          state.inv.hotbar[s] = null;
          if (selectedHotbarAssignSlot === s) selectedHotbarAssignSlot = null;
          saveInv();
          renderInventory();
        });
        mcHotbarGrid.appendChild(btn);
      }
    }
    syncQuickHotbarHUD();
    renderInvPreview();
  }

  function openInventory() {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.wbOpen || state.wbShift.active || state.transition.active) return;
    state.invOpen = true;
    renderInventory();
    if (inventoryOverlay) inventoryOverlay.classList.remove("hidden");
  }

  function closeInventory() {
    state.invOpen = false;
    if (inventoryOverlay) inventoryOverlay.classList.add("hidden");
  }

  function saveWeaponSkill() {
    try { localStorage.setItem(WEAPON_SKILL_KEY, JSON.stringify(state.weaponSkill)); } catch (_) {}
  }

  function getWeaponXpRequired(lv) {
    if (lv >= MAX_WEAPON_LEVEL) return 0;
    return Math.round(900 + lv * 650 + lv * lv * 140);
  }

  function getWeaponBonuses(lv = state.weaponSkill.level) {
    const clv = Math.max(0, Math.min(MAX_WEAPON_LEVEL, Number(lv) || 0));
    const dmgPct = Number((clv * 2.5).toFixed(1));
    const critChance = Number((clv * 1.2).toFixed(1));
    const critMul = Number((1.30 + clv * 0.025).toFixed(3));
    return {
      level: clv,
      dmgPct,
      critChance,
      critMul,
      critBonusPct: Math.round((critMul - 1) * 100),
    };
  }

  function grantWeaponXp(amount) {
    const sk = state.weaponSkill;
    if (sk.level >= MAX_WEAPON_LEVEL) {
      sk.xp = 0;
      saveWeaponSkill();
      return false;
    }
    sk.xp += Math.max(0, Math.round(amount));
    let leveled = false;
    while (sk.level < MAX_WEAPON_LEVEL) {
      const need = getWeaponXpRequired(sk.level);
      if (sk.xp >= need) {
        sk.xp -= need;
        sk.level += 1;
        leveled = true;
      } else {
        break;
      }
    }
    if (sk.level >= MAX_WEAPON_LEVEL) sk.xp = 0;
    saveWeaponSkill();
    return leveled;
  }

  function syncGunsmithRangePanel() {
    if (!gunsmithRangePanel) return;
    const mId = state.activeMerchant || "rustam";
    const show = mId === "gunsmith" && state.gunsmithUnlocked;
    gunsmithRangePanel.classList.toggle("hidden", !show);
    if (!show) return;
    const ws = getWeaponBonuses();
    const sk = state.weaponSkill;
    const req = getWeaponXpRequired(ws.level);
    if (grpLevelBadge) grpLevelBadge.textContent = `🎯 ТИР • УР. ${ws.level} / ${MAX_WEAPON_LEVEL}`;
    if (grpXpText) grpXpText.textContent = ws.level >= MAX_WEAPON_LEVEL ? "МАКСИМУМ (20 УР.)" : `${sk.xp} / ${req} XP`;
    if (grpBarFill) grpBarFill.style.width = ws.level >= MAX_WEAPON_LEVEL ? "100%" : `${Math.min(100, Math.round((sk.xp / Math.max(1, req)) * 100))}%`;
    if (grpStatsText) grpStatsText.textContent = `Урон: +${ws.dmgPct}% • Шанс крита: ${ws.critChance}% • Крит-урон: +${ws.critBonusPct}% (x${ws.critMul.toFixed(2)})`;
  }

  function renderTajikShop() {
    const mId = state.activeMerchant || "rustam";
    if (mId === "gunsmith" && !state.gunsmithUnlocked) {
      if (tajikShopGrid) tajikShopGrid.innerHTML = "";
      if (tajikSecretShop) tajikSecretShop.classList.add("hidden");
      if (gunsmithRangePanel) gunsmithRangePanel.classList.add("hidden");
      return;
    }
    syncGunsmithRangePanel();
    const gunsmithWithQuest =
      mId === "gunsmith" && window.MurinoMilkQuest && window.MurinoMilkQuest.needsPraporAk()
        ? [
            { id: "ak_for_prapor", name: "АК-47 для Прапорщика", emoji: "🔫", img: "assets/gun_ak.png", price: 4000, desc: "Новенький автомат для квеста в казарме", kind: "food", stackable: false },
            ...GUNSMITH_CATALOG,
          ]
        : GUNSMITH_CATALOG;
    const catalog =
      mId === "dorm"
        ? DORM_CATALOG
        : mId === "prapor"
        ? ARMY_CATALOG
        : mId === "gunsmith"
        ? gunsmithWithQuest
        : mId === "litvin"
        ? LITVIN_CATALOG
        : mId === "adam"
        ? ADAM_CATALOG
        : mId === "tom"
        ? TOM_CATALOG
        : mId === "flug"
        ? FLUG_CATALOG
        : mId === "bar_myt"
        ? BAR_CATALOG
        : VEGGIE_CATALOG;
    if (tajikShopGrid) {
      tajikShopGrid.innerHTML = "";
      for (const v of catalog) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tajik-item";
        const alreadyHelmet =
          v.kind === "helmet" &&
          (state.inv.helmet === "helmet" || state.inv.items.some((it) => it.id === "army_helmet"));
        const alreadyPermWeapon =
          v.kind === "perm_weapon" &&
          state.inv.items.some((it) => it.id === v.id);
        const alreadyMedal =
          v.kind === "medal" &&
          state.inv.items.some((it) => it.id === v.id);
        const lockedByBoss = Boolean(v.requiresLitvin && !state.litBossDefeated);
        btn.disabled = alreadyHelmet || alreadyPermWeapon || alreadyMedal || lockedByBoss;
        btn.innerHTML = `
          ${v.img ? `<img src="${v.img}" class="shop-item-img" alt="${v.name}" />` : `<span class="item-emoji">${v.emoji}</span>`}
          <div>
            <div class="item-title">${v.name}</div>
            <div class="item-desc">${lockedByBoss ? "🔒 Откроется после победы над Литвиным" : (v.desc ? v.desc : `+${v.heal} HP${v.speedBuff ? " • ⚡ скорость" : ""}`)}</div>
          </div>
          <span class="item-price">${lockedByBoss ? "🔒 ЗАКРЫТО" : alreadyHelmet || alreadyPermWeapon || alreadyMedal ? "КУПЛЕНО ✓" : `${v.price} $F`}</span>
        `;
        btn.addEventListener("click", () => {
          if (lockedByBoss) {
            setTajikSpeech("«Сначала победи Литвина на заводе — тогда открою тебе тайные запасы Антейку.»");
            return;
          }
          if (state.follars < v.price) {
            setTajikSpeech(
              mId === "prapor"
                ? "«Боец, денег маловато! Набери Фолларов на плацу и возвращайся!»"
                : mId === "dorm"
                ? "«Студент, без Фолларов в кредит не даю! Иди заработай!»"
                : mId === "gunsmith"
                ? "«Брат, фолларов не хватает, дон! Набери денег и приходи — товар ждёт!»"
                : mId === "adam"
                ? "«На медаль не хватает фолларов! Заходи, как накопишь!»"
                : mId === "tom"
                ? "«Ох, дружок, на шоколад фолларов не хватает! Наскреби ещё немного!»"
                : mId === "flug"
                ? "«В «Антейку» в долг не наливают. Приходи с фолларами.»"
                : mId === "litvin"
                ? "«Братан, Lit Energy элитный продукт! Не хватает фолларов!»"
                : mId === "bar_myt"
                ? "«Эй, дорогой, освежиться у бассейна — не бесплатно! Подкопи фолларов!»"
                : "«Э, денег нету, брат! Иди фоллары собери, потом приходи, брат!»"
            );
            return;
          }
          if (v.kind === "medal") {
            if (alreadyMedal) return;
            if (!addInvItem({ id: v.id, name: v.name, emoji: v.emoji, kind: "medal", stackable: false, qty: 1 })) {
              setTajikSpeech("«Рюкзак полный! Освободи место для награды!»");
              return;
            }
            state.follars -= v.price;
            try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
            updateFollarsHUD(false);
            if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
            else sfxMenuPickup();
            setTajikSpeech(`«Держи ${v.name}! Баффы к медалям завезём совсем скоро!»`);
            renderTajikShop();
            return;
          }
          if (v.kind === "perm_weapon") {
            if (alreadyPermWeapon) return;
            if (!addInvItem({ id: v.id, name: v.name, emoji: v.emoji, img: v.img, weaponType: v.weaponType, stackable: false, qty: 1 })) {
              setTajikSpeech("«Инвентарь полный, брат! Освободи место!»");
              return;
            }
            state.follars -= v.price;
            try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
            updateFollarsHUD(false);
            state.player.weapon = v.weaponType;
            state.player.ammo = v.weaponType === "ak" ? (state.inv.ammoAk || 0) : (state.inv.ammoPm || 0);
            updateWeaponHUD();
            if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
            else sfxMenuPickup();
            setTajikSpeech(
              v.weaponType === "ak"
                ? "«Держи Калашников, брат! Он навсегда твой, дон — только патроны докупай!»"
                : "«Держи Макаров, брат! Надёжный ствол, навсегда в инвентаре, дон!»"
            );
            renderTajikShop();
            return;
          }
          if (v.kind === "ammo") {
            state.follars -= v.price;
            try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
            updateFollarsHUD(false);
            if (v.weaponType === "ak") {
              state.inv.ammoAk = (state.inv.ammoAk || 0) + (v.qty || 20);
              if (state.player.weapon === "ak") state.player.ammo = state.inv.ammoAk;
            } else {
              state.inv.ammoPm = (state.inv.ammoPm || 0) + (v.qty || 20);
              if (state.player.weapon === "pm") state.player.ammo = state.inv.ammoPm;
            }
            saveInv();
            updateWeaponHUD();
            if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
            else sfxMenuPickup();
            setTajikSpeech(`«Вот тебе +${v.qty || 20} патронов (${v.weaponType === "ak" ? state.inv.ammoAk : state.inv.ammoPm} шт. всего), дон!»`);
            return;
          }
          if (v.kind === "helmet") {
            if (alreadyHelmet) return;
            state.follars -= v.price;
            const prevHelm = state.inv.helmet;
            state.inv.helmet = "helmet";
            if (prevHelm === "bucket") {
              addInvItem({ id: "bucket", name: "Ведро на голову", stackable: false, qty: 1 });
            } else if (prevHelm === "papakha") {
              addInvItem({ id: "papakha", name: "Папаха", img: "assets/papakha.png", stackable: false, qty: 1 });
            }
            saveInv();
            try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
            updateFollarsHUD(false);
            if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
            setTajikSpeech("«Настоящая стальная каска СШ-68! Минус 35% урона, держи марку!»");
            renderTajikShop();
            return;
          }
          if (!addInvItem({ id: v.id, name: v.name, emoji: v.emoji, img: v.img || null, heal: v.heal, speedBuff: v.speedBuff || 0, nausea: v.nausea || 0, clearsNausea: Boolean(v.clearsNausea), kind: v.kind || "food", stackable: true, qty: 1 })) {
            setTajikSpeech("«Рюкзак полный! Освободи место в инвентаре!»");
            return;
          }
          state.follars -= v.price;
          try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
          updateFollarsHUD(false);
          if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
          else sfxMenuPickup();
          if (mId === "flug" && tajikPortraitEl) {
            tajikPortraitEl.src = "assets/flug_thumb.png";
          }
          setTajikSpeech(
            mId === "prapor"
              ? `«Выдано со склада: ${v.name}. Приятного аппетита, боец!»`
              : mId === "dorm"
              ? `«Держи ${v.name}, только в коридоре не мусорь!»`
              : mId === "tom"
              ? `«Вот твой ${v.name}! Правда, партия немного залежалась в подсобке...»`
              : mId === "flug"
              ? `«Отличный выбор. Держи ${v.name}, приятного вечера в «Антейку». 👍»`
              : mId === "litvin"
              ? `«Держи ${v.name}! Настоящий кайф и чилл, как Литвин учил!»`
              : mId === "bar_myt"
              ? `«Держи прохладный ${v.name}! Идеальная свежесть прямо у бассейна Мытищ!»`
              : `«Держи свежий ${v.name}, брат! Кушай на здоровье, брат!»`
          );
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
    if (buyPapakhaBtn) {
      const ownedPapakha = state.inv.helmet === "papakha" || state.inv.items.some((it) => it.id === "papakha");
      buyPapakhaBtn.disabled = ownedPapakha;
      buyPapakhaBtn.querySelector(".item-price").textContent = ownedPapakha ? "КУПЛЕНО ✓" : "1 500 $F";
    }
    if (buyKeyBtn) {
      buyKeyBtn.disabled = state.inv.hasPrioraKey;
      buyKeyBtn.querySelector(".item-price").textContent = state.inv.hasPrioraKey ? "КУПЛЕНО ✓" : "40 000 $F";
    }
  }

  function setTajikSpeech(text, spring = true) {
    if (window.MurinoDialog && window.MurinoDialog.setLine("tajik", text, { spring })) {
      return;
    }
    if (tajikSpeechEl) tajikSpeechEl.textContent = text;
  }

  function openTajikDialog(merchantId = "rustam") {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.wbOpen || state.invOpen || state.myt.dialogOpen) return;
    if (!isNpcInteractive(merchantId)) return;
    state.tajikOpen = true;
    keys.clear();
    state.activeMerchant = merchantId;
    state.tajikSecretUnlocked = false;
    state.gunsmithDialogStep = 0;
    if (gunsmithThoughtBtn) gunsmithThoughtBtn.classList.add("hidden");
    if (closeTajikBtn) closeTajikBtn.textContent = "УЙТИ (ESC)";

    let initialSpeech =
      "«Салам алейкум, брат! Захади, сматри, у меня всё самый свежий с грядки, брат! Дыня, агурцы, памидор и кофе — бери любой, брат!»";

    if (merchantId === "dorm") {
      if (tajikTagEl) tajikTagEl.textContent = "ОБЩЕЖИТИЕ №3 • БУФЕТ НА ВАХТЕ";
      if (tajikTitleEl) tajikTitleEl.textContent = "ТЁТЯ ЗИНА • «СТУДЕНТАМ СКИДКА»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/babka_1.png";
      initialSpeech =
        "«Пропуск покажи! Ладно, проходи... Горячий Доширак, сосиски в тесте и чай с лимоном. И на кухне справа можно бесплатно отдохнуть!»";
    } else if (merchantId === "prapor") {
      if (tajikTagEl) tajikTagEl.textContent = "ВОИНСКАЯ ЧАСТЬ • ВЕЩЕВОЙ СКЛАД";
      if (tajikTitleEl) tajikTitleEl.textContent = "ПРАПОР ШМАТКО • «Ё-МОЁ!»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/guy_2.png";
      initialSpeech =
        "«Здравия желаю! На складе есть провизия и броня по бартеру за Фоллары: тушёнка ГОСТ, ИРП и стальная каска СШ-68 (-35% урона)!»";
    } else if (merchantId === "litvin") {
      if (tajikTagEl) tajikTagEl.textContent = "ЗАВОД LIT ENERGY • ЛАВКА ЧЕМПИОНА";
      if (tajikTitleEl) tajikTitleEl.textContent = "ЛИТВИН • «КОРОЛЬ LIT ENERGY»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/litvin_p1.png";
      initialSpeech =
        "«Красава, что одолел меня! Теперь весь ассортимент Lit Energy открыт для тебя. Баффы мощные, поэтому цены соответствующие!»";
    } else if (merchantId === "gunsmith") {
      if (tajikTagEl) tajikTagEl.textContent = "МУРИНО • ПОДВАЛ ОРУЖЕЙНИКА";
      if (tajikTitleEl) tajikTitleEl.textContent = "РАМЗАН КАДЫРОВ-ДОН ОРУЖЕЙНИК";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/gunsmith_portrait.jpg";
      const hasPapakhaAccess = state.gunsmithUnlocked || state.inv.helmet === "papakha" || state.inv.papakhaWorn;
      if (hasPapakhaAccess) {
        const firstUnlock = !state.gunsmithUnlocked;
        if (firstUnlock) {
          state.gunsmithUnlocked = true;
          try { localStorage.setItem(GUNSMITH_KEY, "1"); } catch (_) {}
        }
        initialSpeech = firstUnlock
          ? "«Наконец-то пришёл нормальный парень, а не этот чухан! Покупай, не бойся — вот мой ассортимент, дон!»"
          : "«Салам алейкум, брат! Заходи, выбирай ствол и патроны — всё чко, дон!»".replace("чко", "чётко");
      } else {
        initialSpeech =
          "«Слышь, ты кто такой вообще?! Я с такими как ты не торгуюсь, дон! Иди отсюда, пока не огорчил.»";
        if (gunsmithThoughtBtn) gunsmithThoughtBtn.classList.remove("hidden");
      }
    } else if (merchantId === "adam") {
      if (tajikTagEl) tajikTagEl.textContent = "МУРИНО • ПОДВАЛ • ЛАВКА МЕДАЛЕЙ";
      if (tajikTitleEl) tajikTitleEl.textContent = "АДАМ КАДЫРОВ • «МАСТЕР НАГРАД»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/adam_portrait.jpg";
      initialSpeech =
        "«Салам! Я Адам Кадыров. У меня тут коллекция редких медалей и орденов — баффы к ним появятся позже, а пока можешь присмотреться или забрать в рюкзак!»";
    } else if (merchantId === "tom") {
      if (tajikTagEl) tajikTagEl.textContent = "КОФЕЙНЯ «АНТЕЙКУ» • СТОЙКА ШОКОЛАДА";
      if (tajikTitleEl) tajikTitleEl.textContent = "ТОМ ПЁРЛ • ВЛАДЕЛЕЦ ШОКОЛАДНОЙ ЛАВКИ";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/tom_portrait.jpg";
      initialSpeech =
        "«Хе-хей! Загляни ко мне за шоколадками — лечат отменно, правда состав тут... специфический муринский, может слегка подташнивать!»";
    } else if (merchantId === "flug") {
      if (tajikTagEl) tajikTagEl.textContent = "КОФЕЙНЯ «АНТЕЙКУ» • СТОЙКА БАРИСТА";
      if (tajikTitleEl) tajikTitleEl.textContent = "MR. FLUG • «ДОБРО ПОЖАЛОВАТЬ В АНТЕЙКУ»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/flug_idle.png";
      initialSpeech = state.litBossDefeated
        ? "«Здравствуй. Литвин пал, так что для тебя открыто всё меню «Антейку»: чёрный крепкий кофе, человеческое мясо и кровавое вино.»"
        : "«Здравствуй. Я Mr. Flug. Сейчас могу предложить только чёрный крепкий кофе — особое меню откроется после победы над Литвиным.»";
    } else if (merchantId === "bar_myt") {
      if (tajikTagEl) tajikTagEl.textContent = "МЫТИЩИ • АЭРО-БАР У БАССЕЙНА";
      if (tajikTitleEl) tajikTitleEl.textContent = "БАРМЕН МЫТИЩ • «ЧИСТЫЙ ВАЙБ»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/bar_barmen_portrait.jpg";
      initialSpeech =
        "«Салют! Добро пожаловать в Аэро-Бар у самого бассейна Мытищ! Бери ледяной коктейль в стиле Frutiger Aero — мгновенно лечит, разгоняет и снимает любую тошноту!»";
    } else {
      if (tajikTagEl) tajikTagEl.textContent = "ЛАВКА В EBLANSHOP • ОВОЩИ И ФРУКТЫ";
      if (tajikTitleEl) tajikTitleEl.textContent = "РУСЛАН (РУСТАМ) • «ВСЁ СВЕЖЕЕ, БРАТ»";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/tajik_idle.png";
    }
    if (milkMerchantActions) {
      milkMerchantActions.innerHTML = "";
      milkMerchantActions.classList.add("hidden");
      const mqApi = window.MurinoMilkQuest;
      if (mqApi && mqApi.isQuestActive()) {
        const mqState = mqApi.getState();
        if (merchantId === "prapor" && !mqState.parts.controller) {
          milkMerchantActions.classList.remove("hidden");
          const b = document.createElement("button");
          b.type = "button";
          b.className = "myt-action-btn green";
          b.textContent = "🫡 ПОГОВОРИТЬ ПРО РУКОЯТКУ С ДВЕРИ (КВЕСТ)";
          b.addEventListener("click", () => {
            closeTajikDialog(true);
            mqApi.openPraporQuestDialog();
          });
          milkMerchantActions.appendChild(b);
        } else if (merchantId === "gunsmith" && state.gunsmithUnlocked && !mqState.parts.battery) {
          milkMerchantActions.classList.remove("hidden");
          if (!mqApi.isKadyrovGreeted()) {
            const gb = document.createElement("button");
            gb.type = "button";
            gb.className = "myt-action-btn";
            gb.textContent = "🤝 «САЛАМ АЛЕЙКУМ, РАМЗАН!» (ПОЗДОРОВАТЬСЯ)";
            gb.addEventListener("click", () => {
              mqApi.greetKadyrov();
              setTajikSpeech("«Ваалейкум ассалам, брат! Уважаю вежливых! Слушай, у меня тут лишний трамвайный <b>АКБ</b> лежит... Арендуй Приору за 500 $F — обгонишь мою Теслу и он твой!»");
              gb.remove();
              const rb = document.createElement("button");
              rb.type = "button";
              rb.className = "myt-action-btn green";
              rb.textContent = "🏎️ АРЕНДОВАТЬ ПРИОРУ У КАДЫРОВА (500 $F) И ПОГНАТЬ С ЕГО ТЕСЛОЙ!";
              rb.addEventListener("click", () => mqApi.startDragRace());
              milkMerchantActions.appendChild(rb);
            });
            milkMerchantActions.appendChild(gb);
          } else {
            const rb = document.createElement("button");
            rb.type = "button";
            rb.className = "myt-action-btn green";
            rb.textContent = "🏎️ АРЕНДОВАТЬ ПРИОРУ У КАДЫРОВА (500 $F) И ПОГНАТЬ С ЕГО ТЕСЛОЙ!";
            rb.addEventListener("click", () => mqApi.startDragRace());
            milkMerchantActions.appendChild(rb);
          }
        }
      }
    }
    if (tajikHandHotspot) {
      tajikHandHotspot.style.display = merchantId === "rustam" ? "" : "none";
    }
    if (tajikHandHint) {
      tajikHandHint.style.display = merchantId === "rustam" ? "" : "none";
    }
    renderTajikShop();
    if (window.MurinoDialog && tajikOverlay && tajikSpeechEl) {
      window.MurinoDialog.startSession({
        id: "tajik",
        overlayEl: tajikOverlay,
        cardEl: tajikCard,
        speechEl: tajikSpeechEl,
        npcId: merchantId,
        lines: [initialSpeech],
        charMs: 28,
        revealActionsOnLastLine: false,
        onNpcFade: setNpcAlphaFade,
        onUnlockControls: () => {
          state.tajikOpen = false;
        },
        onComplete: (id) => {
          state.tajikOpen = false;
          if (id) onNpcDialogClosed(id);
        },
      });
      return;
    }
    if (tajikSpeechEl) tajikSpeechEl.textContent = initialSpeech;
    if (tajikOverlay) tajikOverlay.classList.remove("hidden");
  }

  // ===== WILDBERRIES PVZ WORK, CHUPAP NPC, QUESTS & CLUB PROGRESSION =====
  const WB_XP_TABLE = [100, 160, 240, 340, 470, 620, 800, 1020, 1280, 1580, 1920, 2320, 2780, 3300, 3900];
  const WB_QUEST_CD_MS = 10 * 60 * 1000;
  let wbCdTimer = null;

  function formatWbCd(ms) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  const WB_PERK_LABELS = [
    "Ур. 1: Тупые клиенты -10%",
    "Ур. 2: Цена посылок +5%",
    "Ур. 3: Шанс 2 посылки сразу +5%",
    "Ур. 4: Эпическая посылка +2%",
    "Ур. 5: Легендарная посылка +1%",
    "Ур. 6: 2-й клиент сразу после 1-го +10%",
    "Ур. 7: 2-й клиент сразу после 1-го +5%",
    "Ур. 8: Шанс 2 посылки сразу +5%",
    "Ур. 9: Тупые клиенты -5%",
    "Ур. 10: Цена посылок +10%",
    "Ур. 11: Принос посылки Чюпепом -7% КД",
    "Ур. 12: Принос посылки Чюпепом -7% КД",
    "Ур. 13: Принос посылки Чюпепом -7% КД",
    "Ур. 14: Принос посылки Чюпепом -7% КД",
    "Ур. 15: Принос посылки Чюпепом -7% КД",
  ];

  // Exact QR normalized boxes on wb_phone_1, wb_phone_2, wb_phone_3
  const WB_PHONES = [
    { src: "assets/wb_phone_1.png", x0: 0.25, y0: 0.11, x1: 0.76, y1: 0.41 },
    { src: "assets/wb_phone_2.png", x0: 0.14, y0: 0.32, x1: 0.56, y1: 0.62 },
    { src: "assets/wb_phone_3.png", x0: 0.33, y0: 0.22, x1: 0.56, y1: 0.50 },
  ];

  function saveWb() {
    try { localStorage.setItem(WB_SAVE_KEY, JSON.stringify(state.wb)); } catch (_) {}
  }

  function getWbStats() {
    const lv = state.wb.level;
    const dumbChance = Math.max(0.05, 0.30 - (lv >= 1 ? 0.10 : 0) - (lv >= 9 ? 0.05 : 0));
    const valueMult = 1 + (lv >= 2 ? 0.05 : 0) + (lv >= 10 ? 0.10 : 0);
    const doubleParcelChance = (lv >= 3 ? 0.05 : 0) + (lv >= 8 ? 0.05 : 0);
    const legendChance = 0.03 + (lv >= 5 ? 0.01 : 0);
    const epicChance = 0.07 + (lv >= 4 ? 0.02 : 0);
    const rareChance = 0.10;
    const instantNextChance = (lv >= 6 ? 0.10 : 0) + (lv >= 7 ? 0.05 : 0);
    const chupapCdMult = Math.max(0.55, 1 - 0.07 * Math.max(0, lv - 10));
    return {
      dumbChance,
      valueMult,
      doubleParcelChance,
      rareChance,
      epicChance,
      legendChance,
      instantNextChance,
      chupapFetchSec: 2.0 * chupapCdMult,
    };
  }

  function grantWbXp(xpGain) {
    const wb = state.wb;
    if (wb.level >= 15) return;
    wb.xp += xpGain;
    let leveled = false;
    while (wb.level < 15) {
      const need = WB_XP_TABLE[wb.level] || 2500;
      if (wb.xp >= need) {
        wb.xp -= need;
        wb.level += 1;
        leveled = true;
      } else {
        break;
      }
    }
    if (wb.level >= 15) wb.xp = 0;
    saveWb();
    if (leveled) {
      sfxCarHorn();
      state.popups.push({
        x: state.player.x,
        y: state.player.y - 160,
        text: `⭐ WB КЛУБ: УРОВЕНЬ ${wb.level}!`,
        color: "#f0abfc",
        age: 0,
        maxAge: 2.4,
      });
    }
    renderWbChupapUI();
  }

  function renderWbChupapUI() {
    const wb = state.wb;
    const stats = getWbStats();
    const needXp = wb.level < 15 ? WB_XP_TABLE[wb.level] : 0;

    if (wbLevelBadge) wbLevelBadge.textContent = `⭐ WB КЛУБ • Ур. ${wb.level} / 15`;
    if (wbXpText) wbXpText.textContent = wb.level >= 15 ? "MAX УРОВЕНЬ" : `${wb.xp} / ${needXp} XP`;
    if (wbXpFill) {
      const pct = wb.level >= 15 ? 100 : Math.min(100, (wb.xp / Math.max(1, needXp)) * 100);
      wbXpFill.style.width = `${pct}%`;
    }
    if (wbActiveBonuses) {
      wbActiveBonuses.textContent =
        `Тупые: ${Math.round(stats.dumbChance * 100)}% • Стоимость: x${stats.valueMult.toFixed(2)} • 2 посылки: ${Math.round(stats.doubleParcelChance * 100)}% • Принос: ${stats.chupapFetchSec.toFixed(2)}с`;
    }

    if (wbHireBtn) {
      if (!wb.hired) {
        wbHireBtn.textContent = "💼 УСТРОИТЬСЯ • ВЗНОС 500 $F";
        wbHireBtn.disabled = false;
      } else {
        wbHireBtn.textContent = state.wbShift.active ? "📦 ИДЁТ СМЕНА..." : "💼 НАЧАТЬ СМЕНУ (РАБОТАТЬ)";
        wbHireBtn.disabled = state.wbShift.active;
      }
    }
    if (wbMilkFuseBtn) {
      const ready = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isWbReady());
      wbMilkFuseBtn.classList.toggle("hidden", !ready);
    }

    if (wbQuestsList) {
      wbQuestsList.innerHTML = "";
      const now = Date.now();
      const qDefs = [
        {
          id: "scans",
          title: "📦 Просканируй 20 посылок",
          cur: wb.quests.scans,
          target: 20,
          xp: 32,
          rewardF: 25,
          done: wb.quests.doneScans,
          cdUntil: wb.quests.cdScans || 0,
        },
        {
          id: "punches",
          title: "👊 Набей ебало 5 посетителям",
          cur: wb.quests.punches,
          target: 5,
          xp: 28,
          rewardF: 20,
          done: wb.quests.donePunches,
          cdUntil: wb.quests.cdPunches || 0,
        },
        {
          id: "rares",
          title: "💎 Просканируй дорогую посылку",
          cur: wb.quests.rares,
          target: 1,
          xp: 22,
          rewardF: 15,
          done: wb.quests.doneRares,
          cdUntil: wb.quests.cdRares || 0,
        },
      ];

      for (const q of qDefs) {
        const cdLeft = Math.max(0, q.cdUntil - now);
        const onCd = cdLeft > 0;
        const ready = !onCd && q.cur >= q.target;
        const card = document.createElement("div");
        card.className = "wb-quest-card";
        card.innerHTML = `
          <div class="wb-quest-title">${q.title}</div>
          <div class="wb-quest-meta">${onCd ? `⏱️ КД после награды: ${formatWbCd(cdLeft)}` : `Прогресс: ${Math.min(q.cur, q.target)} / ${q.target}`} • Выполнено: ${q.done}</div>
          <div class="wb-quest-meta">Награда: +${q.xp} XP и +${q.rewardF} $F</div>
        `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `wb-quest-btn${ready ? " ready" : ""}`;
        btn.textContent = onCd
          ? `⏳ КД ${formatWbCd(cdLeft)}`
          : ready
          ? "ЗАБРАТЬ НАГРАДУ!"
          : `В ПРОЦЕССЕ (${Math.min(q.cur, q.target)}/${q.target})`;
        btn.disabled = !ready;
        btn.addEventListener("click", () => {
          const clickNow = Date.now();
          if (q.id === "scans" && wb.quests.scans >= 20 && clickNow >= (wb.quests.cdScans || 0)) {
            wb.quests.scans = 0;
            wb.quests.doneScans += 1;
            wb.quests.cdScans = clickNow + WB_QUEST_CD_MS;
          } else if (q.id === "punches" && wb.quests.punches >= 5 && clickNow >= (wb.quests.cdPunches || 0)) {
            wb.quests.punches = 0;
            wb.quests.donePunches += 1;
            wb.quests.cdPunches = clickNow + WB_QUEST_CD_MS;
          } else if (q.id === "rares" && wb.quests.rares >= 1 && clickNow >= (wb.quests.cdRares || 0)) {
            wb.quests.rares = 0;
            wb.quests.doneRares += 1;
            wb.quests.cdRares = clickNow + WB_QUEST_CD_MS;
          } else {
            return;
          }
          state.follars += q.rewardF;
          try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
          updateFollarsHUD(true);
          sfxBillPickup();
          grantWbXp(q.xp);
          saveWb();
          renderWbChupapUI();
        });
        card.appendChild(btn);
        wbQuestsList.appendChild(card);
      }
    }

    if (wbPerksGrid) {
      wbPerksGrid.innerHTML = "";
      for (let i = 0; i < WB_PERK_LABELS.length; i++) {
        const div = document.createElement("div");
        const unlocked = wb.level >= i + 1;
        div.className = `wb-perk-item ${unlocked ? "unlocked" : "locked"}`;
        div.textContent = `${unlocked ? "✅" : "🔒"} ${WB_PERK_LABELS[i]}`;
        wbPerksGrid.appendChild(div);
      }
    }
  }

  function setWbSpeech(text, spring = true) {
    if (window.MurinoDialog && window.MurinoDialog.setLine("wb", text, { spring })) {
      return;
    }
    if (wbChupapSpeech) wbChupapSpeech.textContent = text;
  }

  function openWbChupapDialog(isFirstIntro = false) {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.tajikOpen || state.invOpen || state.wbShift.active || state.myt.dialogOpen) return;
    if (!isNpcInteractive("chupap")) return;
    state.wbOpen = true;
    keys.clear();
    state.wb.introSeen = true;
    saveWb();
    const speech = isFirstIntro
      ? "«Здарова! Я Чюпеп Богданович — тут и начальник, и работник ПВЗ. У нас можно устроиться работать за стойкой (взнос 500 фолларов без паспорта и медкнижки) или забрать посылку, когда появится телефон для заказов!»"
      : state.wb.hired
      ? "«Ну чё, готов выйти на смену? Вставай за стойку, сканируй QR сверху вниз — тупых с чёрным экраном сразу вырубай!»"
      : "«Паспорта и медкнижки у тебя нет, так что для работы неси 500 фолларов взнос. Зато потом смены — золотое дно!»";
    renderWbChupapUI();
    if (wbCdTimer) clearInterval(wbCdTimer);
    wbCdTimer = setInterval(() => {
      if (state.wbOpen) renderWbChupapUI();
    }, 1000);
    if (window.MurinoDialog && wbChupapOverlay && wbChupapSpeech) {
      window.MurinoDialog.startSession({
        id: "wb",
        overlayEl: wbChupapOverlay,
        cardEl: wbCard,
        speechEl: wbChupapSpeech,
        npcId: "chupap",
        lines: [speech],
        charMs: 28,
        revealActionsOnLastLine: false,
        onNpcFade: setNpcAlphaFade,
        onUnlockControls: () => {
          state.wbOpen = false;
          if (wbCdTimer) {
            clearInterval(wbCdTimer);
            wbCdTimer = null;
          }
        },
        onComplete: (id) => {
          state.wbOpen = false;
          if (id) onNpcDialogClosed(id);
        },
      });
      return;
    }
    if (wbChupapSpeech) wbChupapSpeech.textContent = speech;
    if (wbChupapOverlay) wbChupapOverlay.classList.remove("hidden");
  }

  function closeWbChupapDialog(immediate = false) {
    if (wbCdTimer) {
      clearInterval(wbCdTimer);
      wbCdTimer = null;
    }
    if (immediate) {
      state.wbOpen = false;
      if (window.MurinoDialog) window.MurinoDialog.forceReset("wb");
      if (wbChupapOverlay) wbChupapOverlay.classList.add("hidden");
      return;
    }
    if (window.MurinoDialog && window.MurinoDialog.close("wb")) {
      return;
    }
    state.wbOpen = false;
    if (wbChupapOverlay) wbChupapOverlay.classList.add("hidden");
  }

  function layoutWbQrHotspot() {
    if (!wbPhoneStage || !wbPhoneImg || !wbQrBox) return;
    const sh = state.wbShift;
    if (sh.isDumb) {
      wbQrBox.classList.add("hidden");
      return;
    }
    const cfg = WB_PHONES[sh.phoneIdx] || WB_PHONES[0];
    const stageRect = wbPhoneStage.getBoundingClientRect();
    const imgRect = wbPhoneImg.getBoundingClientRect();
    if (stageRect.width < 10 || imgRect.width < 10) return;
    const ox = imgRect.left - stageRect.left;
    const oy = imgRect.top - stageRect.top;
    wbQrBox.classList.remove("hidden");
    wbQrBox.style.left = `${ox + imgRect.width * cfg.x0}px`;
    wbQrBox.style.top = `${oy + imgRect.height * cfg.y0}px`;
    wbQrBox.style.width = `${imgRect.width * (cfg.x1 - cfg.x0)}px`;
    wbQrBox.style.height = `${imgRect.height * (cfg.y1 - cfg.y0)}px`;
  }

  function updateWbShiftHUD() {
    if (!wbShiftHud) return;
    const sh = state.wbShift;
    const show = state.zoneId === "wb_pvz" && sh.active && !sh.raidActive;
    wbShiftHud.classList.toggle("hidden", !show);
    if (show && wbShiftInfo) {
      wbShiftInfo.textContent = `💼 Сотрудник WB (Ур. ${state.wb.level}/15) • За смену: +${sh.earned} $F`;
    }
    syncQuickHotbarHUD();
  }

  function makeWbRandomVisitor(forceGuy = false) {
    const pool = forceGuy
      ? [
          { kind: "guy", idx: 0, name: "Парень в кепке (у Приоры)" },
          { kind: "guy", idx: 1, name: "Парень с молотком" },
          { kind: "guy", idx: 2, name: "Парень с Калашом" },
        ]
      : [
          { kind: "babka", idx: 0, name: "Бабка с 1-й скамейки" },
          { kind: "babka", idx: 1, name: "Злая Бабка" },
          { kind: "babka", idx: 2, name: "Бабка из Двора" },
          { kind: "babka", idx: 3, name: "Бабка с площадки" },
          { kind: "babka", idx: 4, name: "Бабка из Мытищ" },
          { kind: "guy", idx: 0, name: "Парень у Приоры" },
          { kind: "guy", idx: 1, name: "Браток у Приоры" },
          { kind: "guy", idx: 2, name: "Парень с АК у Приоры" },
          { kind: "tajik", idx: 0, name: "Рустам (EblanShop)" },
          { kind: "wizard", idx: 0, name: "Дед-Маг Мурино" },
        ];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return {
      ...pick,
      x: 966,
      y: 524,
      targetX: 645,
      state: "entering", // entering | waiting | leaving | ko
      koTimer: 0,
      koVx: 0,
      koVy: 0,
      koAngle: 0,
      facingX: -1,
    };
  }

  function openWbMinigameForClient() {
    const sh = state.wbShift;
    const cl = sh.client;
    if (!cl || !wbMinigame) return;
    sh.fetching = false;
    sh.fetchTimer = 0;
    sh.parcelResultTimer = 0;
    sh.scanProgress = 0;
    sh.scanArmed = false;
    sh.lastScanY = null;
    if (wbParcelResult) wbParcelResult.classList.add("hidden");
    if (wbScanFill) wbScanFill.style.width = "0%";
    if (wbScanPct) wbScanPct.textContent = "0%";
    if (wbScanLaser) wbScanLaser.classList.add("hidden");

    if (sh.isDumb) {
      if (wbClientName) wbClientName.textContent = `${cl.name} (ТУПОЙ КЛИЕНТ)`;
      if (wbClientSay) wbClientSay.textContent = "«Ээ братан вот код отсканируй, у меня всё открыто!»";
      if (wbPhoneImg) wbPhoneImg.src = "assets/wb_phone_off.png";
      if (wbScanHint) wbScanHint.textContent = "Телефон выключен! Жми «НАБИТЬ ЕБАЛО» справа!";
      if (wbPunchClientBtn) wbPunchClientBtn.classList.remove("hidden");
      if (wbQrBox) wbQrBox.classList.add("hidden");
    } else {
      const pCfg = WB_PHONES[sh.phoneIdx] || WB_PHONES[0];
      if (wbClientName) wbClientName.textContent = cl.name;
      if (wbClientSay) {
        wbClientSay.textContent =
          sh.parcelsLeft > 1
            ? `«Здравствуйте, у меня ${sh.parcelsLeft} посылки по этому коду!»`
            : "«Здравствуйте, вот мой QR-код на выдачу.»";
      }
      if (wbPhoneImg) {
        wbPhoneImg.src = pCfg.src;
        wbPhoneImg.onload = () => layoutWbQrHotspot();
      }
      if (wbScanHint) wbScanHint.textContent = "Зажми сканер и проведи СВЕРХУ ВНИЗ по QR-коду!";
      if (wbPunchClientBtn) wbPunchClientBtn.classList.add("hidden");
    }
    if (wbScannerImg) {
      wbScannerImg.style.left = "78%";
      wbScannerImg.style.top = "20%";
    }
    wbMinigame.classList.remove("hidden");
    requestAnimationFrame(() => layoutWbQrHotspot());
  }

  function spawnNextWbClient(instant = false) {
    const sh = state.wbShift;
    if (!sh.active || state.zoneId !== "wb_pvz") return;

    // 5% chance after serving >=1 client: 3 armed guys raid the PVZ to steal parcel for free!
    if (sh.clientsServed > 0 && Math.random() < 0.05) {
      sh.raidActive = true;
      sh.client = null;
      if (wbMinigame) wbMinigame.classList.add("hidden");
      const zone = ZONES.wb_pvz;
      zone.guys = [...zone.guys.filter((g) => !g.personal),
        makeGuy(0, 935, 480, "pm", 10),
        makeGuy(1, 985, 530, "hammer", 12),
        makeGuy(2, 1040, 575, "ak", 12),
      ].map((g) => { if (!g.netId) g.personal = true; return g; });
      for (const g of zone.guys.filter((g) => g.personal)) g.aggro = true;
      state.player.x = 795;
      state.player.y = 520;
      updateWbShiftHUD();
      sfxCarHorn();
      showZoneBanner("🚨 НАЛЁТ НА ПВЗ! 3 ПАРНЯ ХОТЯТ ОТЖАТЬ ПОСЫЛКУ БЕСПЛАТНО!");
      return;
    }

    const stats = getWbStats();
    sh.isDumb = Math.random() < stats.dumbChance;
    sh.phoneIdx = Math.floor(Math.random() * WB_PHONES.length);
    sh.parcelsLeft = Math.random() < stats.doubleParcelChance ? 2 : 1;
    // Prefer Prior-style guy or any random visitor for dumb clients
    sh.client = makeWbRandomVisitor(sh.isDumb && Math.random() < 0.65);
    sh.waitTimer = instant ? 0 : 0.25;
  }

  function rollWbParcelReward() {
    const stats = getWbStats();
    const r = Math.random();
    let tier, baseGold, baseXp, color;
    if (r < stats.legendChance) {
      tier = "🟡 ЛЕГЕНДАРНАЯ ПОСЫЛКА!";
      baseGold = 200;
      baseXp = 16;
      color = "#fde047";
    } else if (r < stats.legendChance + stats.epicChance) {
      tier = "🟣 ЭПИЧЕСКАЯ ПОСЫЛКА!";
      baseGold = 60;
      baseXp = 6;
      color = "#e879f9";
    } else if (r < stats.legendChance + stats.epicChance + stats.rareChance) {
      tier = "🔵 РЕДКАЯ ПОСЫЛКА!";
      baseGold = 20;
      baseXp = 2;
      color = "#38bdf8";
    } else {
      tier = "📦 Обычная посылка";
      baseGold = 5 + Math.floor(Math.random() * 6); // 5..10 $F
      baseXp = 0; // Experience ONLY for Rare+ parcels!
      color = "#bbf7d0";
    }
    const gold = Math.max(1, Math.round(baseGold * stats.valueMult));
    return { tier, gold, xp: baseXp, color, isExpensive: baseGold >= 20 };
  }

  function punchDumbWbClient() {
    const sh = state.wbShift;
    if (!sh.active || !sh.isDumb || !sh.client || sh.client.state !== "waiting") return;
    playPunchNaSound();
    sfxBite();
    state.shakeTimer = 0.28;
    state.shakePower = 10;
    sh.client.state = "ko";
    sh.client.koTimer = 0.85;
    sh.client.koVx = 560;
    sh.client.koVy = -190;
    sh.client.koAngle = 0;

    state.follars += 5;
    sh.earned += 5;
    sh.clientsServed += 1;
    try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
    updateFollarsHUD(true);
    if (Date.now() >= (state.wb.quests.cdPunches || 0)) {
      state.wb.quests.punches += 1;
    }
    saveWb();

    state.popups.push({
      x: sh.client.x,
      y: sh.client.y - 110,
      text: "👊 +5 $F (ВЫРУБИЛ С УДАРА!)",
      color: "#fca5a5",
      age: 0,
      maxAge: 1.3,
    });
    if (wbMinigame) wbMinigame.classList.add("hidden");
    updateWbShiftHUD();

    const stats = getWbStats();
    sh.waitTimer = Math.random() < stats.instantNextChance ? 0.05 : 0.8;
  }

  function startWbShift() {
    if (!state.wb.hired) {
      if (state.follars < 500) {
        setWbSpeech("«Брат, без паспорта и медкнижки нужен взнос 500 фолларов! Поднабей бабок во дворе и приходи!»");
        return;
      }
      state.follars -= 500;
      state.wb.hired = true;
      saveWb();
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(false);
      sfxBillPickup();
    }

    closeWbChupapDialog(true);
    const sh = state.wbShift;
    sh.active = true;
    sh.earned = 0;
    sh.clientsServed = 0;
    sh.raidActive = false;
    sh.fetching = false;
    sh.parcelResultTimer = 0;
    sh.client = null;
    ZONES.wb_pvz.guys = ZONES.wb_pvz.guys.filter((g) => !g.personal);
    state.player.x = 645;
    state.player.y = 456;
    state.player.facingX = 1;
    state.player.facingY = 0;
    state.popups.push({
      x: state.player.x,
      y: state.player.y - 125,
      text: "💼 СМЕНА НАЧАЛАСЬ • СОТРУДНИК WB",
      color: "#f0abfc",
      age: 0,
      maxAge: 1.8,
    });
    updateWbShiftHUD();
    spawnNextWbClient(true);
  }

  function endWbShift(silent = false) {
    const sh = state.wbShift;
    if (!sh.active && wbMinigame?.classList.contains("hidden")) return;
    sh.active = false;
    sh.raidActive = false;
    sh.fetching = false;
    sh.client = null;
    sh.waitTimer = 0;
    ZONES.wb_pvz.guys = ZONES.wb_pvz.guys.filter((g) => !g.personal);
    if (wbShiftHud) wbShiftHud.classList.add("hidden");
    if (wbMinigame) wbMinigame.classList.add("hidden");
    if (state.zoneId === "wb_pvz" && !silent) {
      state.player.x = 915;
      state.player.y = 515;
      showZoneBanner(`СМЕНА ОКОНЧЕНА • ЗАРАБОТАНО +${sh.earned} $F`);
    }
  }

  function updateWbShift(dt) {
    const sh = state.wbShift;
    if (!sh.active || state.zoneId !== "wb_pvz") return;

    // 5% raid: 3 armed guys burst into PVZ demanding free parcels
    if (sh.raidActive) {
      const zone = ZONES.wb_pvz;
      if (zone.guys.some((g) => g.personal) && zone.guys.filter((g) => g.personal).every((g) => g.hp <= 0 && g.koTimer <= 0)) {
        sh.raidActive = false;
        zone.guys = zone.guys.filter((g) => !g.personal);
        state.follars += 20;
        sh.earned += 20;
        try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
        updateFollarsHUD(true);
        sfxBillPickup();
        grantWbXp(12);
        saveWb();
        state.player.x = 645;
        state.player.y = 456;
        state.player.facingX = 1;
        state.player.facingY = 0;
        state.popups.push({
          x: state.player.x,
          y: state.player.y - 135,
          text: "🛡️ +20 $F ПРЕМИЯ • +12 XP WB КЛУБ!",
          color: "#fde047",
          age: 0,
          maxAge: 2.0,
        });
        showZoneBanner("ЧЮПЕП: «КРАСАВА! ДЕРЖИ 20 $F ПРЕМИИ И ОПЫТ WB КЛУБА!»");
        updateWbShiftHUD();
        sh.waitTimer = 0.85;
      }
      return;
    }

    if (!sh.client) {
      sh.waitTimer -= dt;
      if (sh.waitTimer <= 0) {
        spawnNextWbClient(false);
      }
      return;
    }

    const cl = sh.client;
    if (cl.state === "entering") {
      cl.facingX = -1;
      cl.x = Math.max(cl.targetX, cl.x - 320 * dt);
      if (cl.x <= cl.targetX) {
        cl.x = cl.targetX;
        cl.state = "waiting";
        openWbMinigameForClient();
      }
    } else if (cl.state === "waiting") {
      if (sh.fetching) {
        sh.fetchTimer = Math.max(0, sh.fetchTimer - dt);
        if (sh.fetchTimer <= 0) {
          sh.fetching = false;
          const rew = rollWbParcelReward();
          state.follars += rew.gold;
          sh.earned += rew.gold;
          try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
          updateFollarsHUD(true);
          sfxBillPickup();
          const now = Date.now();
          if (now >= (state.wb.quests.cdScans || 0)) state.wb.quests.scans += 1;
          if (rew.isExpensive && now >= (state.wb.quests.cdRares || 0)) state.wb.quests.rares += 1;
          if (rew.xp > 0) grantWbXp(rew.xp);
          else saveWb();
          updateWbShiftHUD();

          const xpSuffix = rew.xp > 0 ? ` • +${rew.xp} XP` : "";
          state.popups.push({
            x: 645,
            y: 300,
            text: `${rew.tier} +${rew.gold} $F${xpSuffix}`,
            color: rew.color,
            age: 0,
            maxAge: 1.5,
          });
          sh.parcelsLeft = Math.max(0, (sh.parcelsLeft || 1) - 1);
          sh.parcelResultTimer = 0.55;
        }
      } else if (sh.parcelResultTimer > 0) {
        sh.parcelResultTimer -= dt;
        if (sh.parcelResultTimer <= 0) {
          if (sh.parcelsLeft > 0) {
            openWbMinigameForClient();
            if (wbClientSay) wbClientSay.textContent = "«А вот второй QR-код на вторую посылку!»";
            if (wbScanHint) wbScanHint.textContent = "Отсканируй 2-ю посылку СВЕРХУ ВНИЗ!";
          } else {
            sh.clientsServed += 1;
            if (wbMinigame) wbMinigame.classList.add("hidden");
            cl.state = "leaving";
            cl.facingX = 1;
          }
        }
      }
    } else if (cl.state === "leaving") {
      cl.facingX = 1;
      cl.x += 340 * dt;
      if (cl.x >= 966) {
        sh.client = null;
        const stats = getWbStats();
        if (Math.random() < stats.instantNextChance) {
          spawnNextWbClient(true);
        } else {
          sh.waitTimer = 0.75;
        }
      }
    } else if (cl.state === "ko") {
      cl.koTimer -= dt;
      cl.x += cl.koVx * dt;
      cl.y += cl.koVy * dt;
      cl.koVy += 480 * dt;
      cl.koAngle += 9 * dt;
      if (cl.koTimer <= 0 || cl.x > 1360) {
        sh.client = null;
      }
    }
  }

  function closeTajikDialog(immediate = false) {
    if (immediate) {
      state.tajikOpen = false;
      if (window.MurinoDialog) window.MurinoDialog.forceReset("tajik");
      if (tajikOverlay) tajikOverlay.classList.add("hidden");
      return;
    }
    if (window.MurinoDialog && window.MurinoDialog.close("tajik")) {
      return;
    }
    state.tajikOpen = false;
    if (tajikOverlay) tajikOverlay.classList.add("hidden");
  }

  function triggerDoorInteract() {
    if (!state.started || state.dead || state.paused || state.wizardOpen || state.teleportOpen || state.tajikOpen || state.wbOpen || state.invOpen || state.range.open || state.casino.open || state.myt.dialogOpen || state.wbShift.active || state.transition.active || state.myt.lift.active || !state.nearDoor) return;
    const d = state.nearDoor;
    if (d.action === "talk_wizard") {
      openWizardDialog();
    } else if (d.action === "talk_tajik") {
      openTajikDialog("rustam");
    } else if (d.action === "talk_chupap") {
      openWbChupapDialog(false);
    } else if (d.action === "talk_merchant") {
      openTajikDialog(d.merchantId || "rustam");
    } else if (d.action === "talk_fog_host") {
      if (window.MurinoMilkQuest && window.MurinoMilkQuest.isQuestActive() && !window.MurinoMilkQuest.getState().parts.pantograph) {
        window.MurinoMilkQuest.openFogHostDialog();
        return;
      }
      const lines = [
        "«Крути слот справа, нищий — x100 сам себя не выбьет!»",
        "«Выпадет 3 Фога — сотку с тебя спишу без сдачи!»",
        "«Бананы x1.5, Сливы x2, Виноград x3… но мой пиджак стоит дороже всего Мурино»",
        "«1 Фог на барабане — и всё, приехали. Тяни рычаг!»",
      ];
      const msg = lines[state.casino.fogHostSpeechIdx % lines.length];
      state.casino.fogHostSpeechIdx += 1;
      state.popups.push({ x: 480, y: 270, text: msg, color: "#fca5a5", age: 0, maxAge: 2.8 });
    } else if (d.action === "inspect_controller_door") {
      if (window.MurinoMilkQuest && window.MurinoMilkQuest.isQuestActive()) {
        window.MurinoMilkQuest.inspectControllerDoor();
      }
    } else if (d.action === "inspect_sandbox") {
      if (window.MurinoMilkQuest && window.MurinoMilkQuest.isQuestActive()) {
        window.MurinoMilkQuest.startSandboxHeist();
      }
    } else if (d.action === "open_casino") {
      openCasinoSlot();
    } else if (d.action === "talk_big_myt") {
      openBigMytDialog();
    } else if (d.action === "talk_cloud_entity") {
      openCloudEntityDialog();
    } else if (d.action === "talk_artur") {
      openArturDialog();
    } else if (d.action === "talk_giga_myt") {
      openGigaMytDialog();
    } else if (d.action === "talk_giga_border") {
      if (window.MurinoMilkQuest) {
        if (window.MurinoMilkQuest.isDepotBriefed && window.MurinoMilkQuest.isDepotBriefed() && window.MurinoMilkQuest.openGigaKppReturnDialog) {
          window.MurinoMilkQuest.openGigaKppReturnDialog();
        } else if (window.MurinoMilkQuest.openGigaBorderDialog) {
          window.MurinoMilkQuest.openGigaBorderDialog();
        }
      }
    } else if (d.action === "talk_giga_depot") {
      if (window.MurinoMilkQuest && window.MurinoMilkQuest.openGigaDepotDialog) {
        window.MurinoMilkQuest.openGigaDepotDialog();
      }
    } else if (d.action === "install_tram_part" && d.partId) {
      if (window.MurinoMilkQuest && window.MurinoMilkQuest.tryInstallSlot) {
        window.MurinoMilkQuest.tryInstallSlot(d.partId);
      }
    } else if (d.action === "talk_moydodyr") {
      openMoyDodyrDialog();
    } else if (d.action === "use_laundry_tub") {
      useLaundryTub(d.tubIdx);
    } else if (d.action === "talk_border_mytya") {
      openBorderMytyaDialog();
    } else if (d.action === "talk_lifeguard") {
      openLifeguardDialog();
    } else if (d.action === "activate_foam_station") {
      activateFoamStation();
    } else if (d.action === "use_human_carwash") {
      useHumanCarwash();
    } else if (d.action === "enter_cloud_office") {
      startShowerLift("cloud_office", 220, 566, true);
    } else if (d.action === "exit_cloud_office") {
      startShowerLift("him_grad", 2475, 566, false);
    } else if (d.action === "toggle_myt_boombox") {
      state.myt.boomboxMuted = !state.myt.boomboxMuted;
      syncMurinoTheme();
      if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
      state.popups.push({
        x: d.x, y: d.y - 95,
        text: state.myt.boomboxMuted ? "🔇 МУЗЫКА НА ПАУЗЕ" : "🎵 МУЗЫКА МЫТИЩ ВКЛ!",
        color: "#7dd3fc", age: 0, maxAge: 1.8,
      });
    } else if (d.action === "pickup_capsule") {
      collectMytCapsule(d.pickupRef);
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
        (d.targetZone === "eblan_shop" || state.zoneId === "eblan_shop" || d.targetZone === "wb_pvz" || state.zoneId === "wb_pvz"
          ? "shop"
          : d.targetZone === "lit_arena" || state.zoneId === "lit_arena" || d.targetZone === "army_barracks" || state.zoneId === "army_barracks"
          ? "heavy"
          : d.targetZone === "apartment" || state.zoneId === "apartment" || d.targetZone === "dorm_interior" || state.zoneId === "dorm_interior"
          ? "wood"
          : null);
      startTransition({ targetZone: d.targetZone, spawnX: d.spawnX, spawnY: d.spawnY, doorSound: ds });
    }
  }

  function triggerStartMenuIntro() {
    if (!startOverlay) return;
    startOverlay.classList.remove("start-leaving");
    startOverlay.classList.remove("start-intro");
    void startOverlay.offsetWidth;
    startOverlay.classList.add("start-intro");
    if (typeof startLogoBounds !== "undefined") {
      startLogoBounds.dirty = true;
    }
  }

  function updateStartCoopHint() {
    if (!startCoopStatus) return;
    startCoopStatus.classList.remove("warn");
    const srv = serverUrlInput ? serverUrlInput.value.trim() : "";
    startCoopStatus.textContent = srv
      ? `🌐 Сервер друга: ${srv.slice(0, 42)}${srv.length > 42 ? "…" : ""}`
      : "Готов к входу • Локация: Мурино";
  }

  playBtn.addEventListener("click", startGame);
  if (joinFriendBtn) {
    joinFriendBtn.addEventListener("click", () => {
      unlockAudio();
      const srv = serverUrlInput ? serverUrlInput.value.trim() : "";
      if (!srv) {
        if (serverUrlInput) {
          serverUrlInput.classList.add("input-warn");
          serverUrlInput.focus();
          setTimeout(() => serverUrlInput.classList.remove("input-warn"), 1600);
        }
        if (startCoopStatus) {
          startCoopStatus.classList.add("warn");
          startCoopStatus.textContent = "⚠️ Вставь ссылку или код друга в поле выше!";
        }
        return;
      }
      if (startCoopStatus) {
        startCoopStatus.classList.remove("warn");
        startCoopStatus.textContent = "⏳ Подключение к другу и вход в Мурино...";
      }
      startGame();
    });
  }
  if (serverUrlInput) {
    serverUrlInput.addEventListener("input", () => {
      serverUrlInput.classList.remove("input-warn");
      updateStartCoopHint();
    });
    serverUrlInput.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        startGame();
      }
    });
  }
  if (playerNameInput) {
    playerNameInput.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        startGame();
      }
    });
  }
  if (startMusicBtn) {
    startMusicBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      unlockAudio();
      if (menuAudioWaitingGesture && !settings.bgmMuted) {
        menuAudioWaitingGesture = false;
        syncMurinoTheme();
        syncBgmButton();
        return;
      }
      settings.bgmMuted = !settings.bgmMuted;
      saveSettings();
      syncBgmButton();
      syncLitvinAudioVolume();
    });
  }
  const startMusicSelect = document.getElementById("start-music-select");
  if (startMusicSelect) {
    startMusicSelect.value = menuTracks[settings.menuTrack] ? settings.menuTrack : "murino";
    startMusicSelect.addEventListener("change", () => {
      settings.menuTrack = startMusicSelect.value;
      murinoThemeEl.pause();
      murinoThemeEl.src = (menuTracks[settings.menuTrack] || menuTracks.murino)[0];
      saveSettings();
      syncBgmButton();
      syncMurinoTheme();
    });
  }
  let redeemedPromoCodes = [];
  try {
    const rawPromos = localStorage.getItem(PROMO_CODES_KEY);
    if (rawPromos) {
      const parsedPromos = JSON.parse(rawPromos);
      if (Array.isArray(parsedPromos)) redeemedPromoCodes = parsedPromos;
    }
  } catch (_) {}

  function saveRedeemedPromoCodes() {
    try {
      localStorage.setItem(PROMO_CODES_KEY, JSON.stringify(redeemedPromoCodes));
    } catch (_) {}
  }

  function renderPromoHistory() {
    if (!promoHistoryList) return;
    if (!redeemedPromoCodes.length) {
      promoHistoryList.textContent = "Пока нет активированных кодов";
      return;
    }
    promoHistoryList.innerHTML = redeemedPromoCodes
      .map((code) => {
        const entry = PROMO_CODES[code];
        const bonus = entry ? entry.label : "Активирован";
        return `<div>✅ <b>${code}</b> — ${bonus}</div>`;
      })
      .join("");
  }

  function setPauseTab(tabName) {
    const isCodes = tabName === "codes";
    if (tabBtnSettings) {
      tabBtnSettings.classList.toggle("active", !isCodes);
      tabBtnSettings.setAttribute("aria-selected", String(!isCodes));
    }
    if (tabBtnCodes) {
      tabBtnCodes.classList.toggle("active", isCodes);
      tabBtnCodes.setAttribute("aria-selected", String(isCodes));
    }
    if (tabPanelSettings) tabPanelSettings.classList.toggle("hidden", isCodes);
    if (tabPanelCodes) tabPanelCodes.classList.toggle("hidden", !isCodes);
    if (isCodes) {
      renderPromoHistory();
      if (promoStatusMsg) {
        promoStatusMsg.textContent = "";
        promoStatusMsg.className = "promo-status-msg";
      }
      if (promoCodeInput) setTimeout(() => promoCodeInput.focus(), 20);
    }
  }

  function redeemPromoCode() {
    if (!promoCodeInput) return;
    const code = promoCodeInput.value.trim().toUpperCase();
    if (!code) {
      if (promoStatusMsg) {
        promoStatusMsg.textContent = "⚠️ Введи промокод!";
        promoStatusMsg.className = "promo-status-msg err";
      }
      return;
    }
    const reward = PROMO_CODES[code];
    if (!reward) {
      if (promoStatusMsg) {
        promoStatusMsg.textContent = "❌ Неверный или несуществующий код!";
        promoStatusMsg.className = "promo-status-msg err";
      }
      return;
    }
    if (redeemedPromoCodes.includes(code)) {
      if (promoStatusMsg) {
        promoStatusMsg.textContent = `⚠️ Код ${code} уже был активирован!`;
        promoStatusMsg.className = "promo-status-msg err";
      }
      return;
    }

    redeemedPromoCodes.push(code);
    saveRedeemedPromoCodes();
    if (reward.follars) {
      state.follars += reward.follars;
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(true);
      state.popups.push({
        x: state.player.x,
        y: state.player.y - 135,
        text: `🎁 КОД ${code}: ${reward.label}!`,
        color: "#6ee7b7",
        age: 0,
        maxAge: 2.5,
      });
    }
    if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
    else sfxMenuPickup();
    promoCodeInput.value = "";
    renderPromoHistory();
    if (promoStatusMsg) {
      promoStatusMsg.textContent = `🎉 Код ${code} активирован! Начислено ${reward.label}!`;
      promoStatusMsg.className = "promo-status-msg ok";
    }
  }

  renderPromoHistory();

  if (tabBtnSettings) tabBtnSettings.addEventListener("click", () => setPauseTab("settings"));
  if (tabBtnCodes) tabBtnCodes.addEventListener("click", () => setPauseTab("codes"));
  if (promoRedeemBtn) promoRedeemBtn.addEventListener("click", redeemPromoCode);
  if (promoCodeInput) {
    promoCodeInput.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        redeemPromoCode();
      }
    });
  }

  retryBtn.addEventListener("click", retryGame);
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      unlockAudio();
      if (state.started && !state.dead) {
        if (!state.paused) setPauseTab("settings");
        setPaused(!state.paused);
      }
    });
  }
  if (promoBtn) {
    promoBtn.addEventListener("click", () => {
      unlockAudio();
      if (!state.started || state.dead) return;
      if (!state.paused) {
        setPaused(true);
        setPauseTab("codes");
      } else if (tabPanelCodes && tabPanelCodes.classList.contains("hidden")) {
        setPauseTab("codes");
      } else {
        setPaused(false);
      }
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
        window.MurinoAudio.stopMytishchiMusic();
      }
      if (window.MurinoEffects) window.MurinoEffects.clearAll();
      state.started = false;
      state.myt.lift.active = false;
      state.myt.carwashRoamerActive = false;
      endWbShift(true);
      closeWbChupapDialog(true);
      closeTajikDialog(true);
      closeWizardDialog(true);
      closeMytDialog(true);
      if (window.MurinoDialog) window.MurinoDialog.forceReset();
      resetZoneNpcs("yard1");
      state.zoneId = "yard1";
      state.litBoss = null;
      state.player.x = 200;
      state.player.y = 520;
      state.player.hp = state.player.maxHp;
      updateHpHUD();
      updateBossHUD();
      syncQuickHotbarHUD();
      syncChistolovHUD();
      stopPomylsyaVideo();
      startOverlay.classList.remove("hidden");
      triggerStartMenuIntro();
      updateStartCoopHint();
      syncMurinoTheme();
    });
  }
  if (bgmBtn) {
    bgmBtn.addEventListener("click", () => {
      unlockAudio();
      settings.bgmMuted = !settings.bgmMuted;
      saveSettings();
      syncBgmButton();
      syncLitvinAudioVolume();
      if (state.zoneId === "shops_plaza" && ZONES.shops_plaza.priora) {
        updatePrioraMusicVolume(Math.abs(state.player.x - ZONES.shops_plaza.priora.x));
      }
    });
  }
  if (quickHotbarHud) {
    quickHotbarHud.querySelectorAll("[data-qslot]").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        unlockAudio();
        const s = Number(btn.getAttribute("data-qslot"));
        useQuickSlot(s);
      });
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
  if (skillTeleportBtn) {
    skillTeleportBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      unlockAudio();
      openTeleportDialog();
    });
  }
  if (buyBratvaBtn) buyBratvaBtn.addEventListener("click", buyBratvaSkill);
  if (buyTeleportBtn) buyTeleportBtn.addEventListener("click", buyTeleportSkill);
  if (closeWizardBtn) closeWizardBtn.addEventListener("click", () => closeWizardDialog());
  if (closeTeleportBtn) closeTeleportBtn.addEventListener("click", closeTeleportDialog);
  if (closeTajikBtn) closeTajikBtn.addEventListener("click", () => closeTajikDialog());
  if (wbHireBtn) wbHireBtn.addEventListener("click", startWbShift);
  if (wbPickupBtn) {
    wbPickupBtn.addEventListener("click", () => {
      sfxBillPickup();
      if (window.MurinoMilkQuest && window.MurinoMilkQuest.isWbReady()) {
        window.MurinoMilkQuest.pickupWbFuse(() => closeWbChupapDialog());
        return;
      }
      setWbSpeech("«Твоих заказов пока не поступало — закажи деталь через 📱 Телефон!»");
    });
  }
  if (wbMilkFuseBtn) {
    wbMilkFuseBtn.addEventListener("click", () => {
      if (window.MurinoMilkQuest) {
        window.MurinoMilkQuest.pickupWbFuse(() => closeWbChupapDialog());
      }
    });
  }
  if (wbCloseBtn) wbCloseBtn.addEventListener("click", () => closeWbChupapDialog());
  if (wbEndShiftBtn) wbEndShiftBtn.addEventListener("click", () => endWbShift(false));
  if (wbPunchClientBtn) wbPunchClientBtn.addEventListener("click", punchDumbWbClient);

  if (wbPhoneStage) {
    const handleScannerPointer = (e, isDown) => {
      const sh = state.wbShift;
      if (!sh.active || sh.isDumb || sh.fetching || sh.parcelResultTimer > 0) return;
      const stageRect = wbPhoneStage.getBoundingClientRect();
      const px = Math.max(0, Math.min(stageRect.width, e.clientX - stageRect.left));
      const py = Math.max(0, Math.min(stageRect.height, e.clientY - stageRect.top));
      if (wbScannerImg) {
        wbScannerImg.style.left = `${px}px`;
        wbScannerImg.style.top = `${py}px`;
      }
      if (!sh.dragging && !isDown) return;

      const cfg = WB_PHONES[sh.phoneIdx] || WB_PHONES[0];
      const imgRect = wbPhoneImg.getBoundingClientRect();
      const ox = imgRect.left - stageRect.left;
      const oy = imgRect.top - stageRect.top;
      const qrLeft = ox + imgRect.width * cfg.x0;
      const qrRight = ox + imgRect.width * cfg.x1;
      const qrTop = oy + imgRect.height * cfg.y0;
      const qrBot = oy + imgRect.height * cfg.y1;
      const qrW = Math.max(20, qrRight - qrLeft);
      const qrH = Math.max(20, qrBot - qrTop);

      const rx = (px - qrLeft) / qrW;
      const ry = (py - qrTop) / qrH;
      const inside = rx >= -0.18 && rx <= 1.18 && ry >= -0.18 && ry <= 1.18;

      if (wbScanLaser) {
        wbScanLaser.classList.toggle("hidden", !inside);
        if (inside) wbScanLaser.style.top = `${py}px`;
      }

      if (isDown) {
        sh.scanArmed = inside && ry <= 0.45;
        sh.lastScanY = inside ? ry : null;
        return;
      }

      if (inside) {
        if (!sh.scanArmed && ry <= 0.45) {
          sh.scanArmed = true;
          sh.lastScanY = ry;
        } else if (sh.scanArmed && sh.lastScanY !== null) {
          const dy = ry - sh.lastScanY;
          if (dy > 0.004) {
            sh.scanProgress = Math.min(100, sh.scanProgress + dy * 138);
            if (wbScanFill) wbScanFill.style.width = `${Math.round(sh.scanProgress)}%`;
            if (wbScanPct) wbScanPct.textContent = `${Math.round(sh.scanProgress)}%`;
            if (wbScanHint) wbScanHint.textContent = "✅ Отлично, тяни вниз до 100%!";
            sh.lastScanY = ry;

            if (sh.scanProgress >= 100) {
              // Scan complete! Hide phone overlay so player sees Chupap bring parcel from the warehouse!
              sh.dragging = false;
              sh.scanArmed = false;
              sh.fetching = true;
              sh.fetchDur = getWbStats().chupapFetchSec;
              sh.fetchTimer = sh.fetchDur;
              sfxBillPickup();
              if (wbScanLaser) wbScanLaser.classList.add("hidden");
              if (wbMinigame) wbMinigame.classList.add("hidden");
            }
          } else if (dy < -0.06) {
            sh.scanArmed = false;
            sh.lastScanY = ry;
            if (wbScanHint) wbScanHint.textContent = "⚠️ Не снизу вверх! Проведи строго СВЕРХУ ВНИЗ!";
          }
        } else {
          sh.lastScanY = ry;
        }
      } else {
        sh.lastScanY = null;
      }
    };

    wbPhoneStage.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      state.wbShift.dragging = true;
      try { wbPhoneStage.setPointerCapture(e.pointerId); } catch (_) {}
      handleScannerPointer(e, true);
    });
    wbPhoneStage.addEventListener("pointermove", (e) => {
      handleScannerPointer(e, false);
    });
    const endDrag = () => {
      state.wbShift.dragging = false;
      state.wbShift.lastScanY = null;
      if (wbScanLaser) wbScanLaser.classList.add("hidden");
    };
    wbPhoneStage.addEventListener("pointerup", endDrag);
    wbPhoneStage.addEventListener("pointercancel", endDrag);
  }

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
      } else if (state.inv.helmet === "papakha") {
        if (addInvItem({ id: "papakha", name: "Папаха", img: "assets/papakha.png", stackable: false, qty: 1 })) {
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
      if (tajikHandHint) tajikHandHint.style.display = "none";
      if (tajikPortraitEl) tajikPortraitEl.src = "assets/tajik_thumb.png";
      setTajikSpeech(
        "«Ара брат, ты первый кто проявил вежливость и поздоровался со мной! Ты теперь мне как брат, покупай на здоровье и заходи еще!»"
      );
      renderTajikShop();
    });
  }
  if (gunsmithThoughtBtn) {
    gunsmithThoughtBtn.addEventListener("click", () => {
      if (state.activeMerchant !== "gunsmith") return;
      const pName = (state.playerName || (playerNameInput && playerNameInput.value) || "Игрок").trim() || "Игрок";
      if (tajikTitleEl) tajikTitleEl.textContent = `💭 ${pName} (В МЫСЛЯХ)`;
      setTajikSpeech(
        `«${pName}: Похоже, мне нужно стать одним из них... Наверное, нужно приобрести папаху — и тогда он начнёт продавать мне оружие.»`
      );
      gunsmithThoughtBtn.classList.add("hidden");
      if (closeTajikBtn) closeTajikBtn.textContent = "ПОНЯТНО (ESC)";
    });
  }
  if (buyBucketBtn) {
    buyBucketBtn.addEventListener("click", () => {
      if (state.inv.helmet === "bucket" || state.inv.items.some((it) => it.id === "bucket")) return;
      if (state.follars < 2000) {
        setTajikSpeech("«2 000 фолларов надо на ведро, брат! Не хватает, брат!»");
        return;
      }
      state.follars -= 2000;
      const prevHelm = state.inv.helmet;
      state.inv.helmet = "bucket";
      if (prevHelm === "helmet") addInvItem({ id: "army_helmet", name: "Каска СШ-68", emoji: "🪖", stackable: false, qty: 1 });
      else if (prevHelm === "papakha") addInvItem({ id: "papakha", name: "Папаха", img: "assets/papakha.png", stackable: false, qty: 1 });
      saveInv();
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(false);
      if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
      else sfxMenuPickup();
      setTajikSpeech("«Держи крепкое ведро, брат! Надевай на голову — минус 20% урона даёт, брат!»");
      renderTajikShop();
    });
  }
  if (buyPapakhaBtn) {
    buyPapakhaBtn.addEventListener("click", () => {
      if (state.inv.helmet === "papakha" || state.inv.items.some((it) => it.id === "papakha")) return;
      if (state.follars < 1500) {
        setTajikSpeech("«1 500 фолларов надо на папаху, брат! Копи, брат!»");
        return;
      }
      if (!addInvItem({ id: "papakha", name: "Папаха", img: "assets/papakha.png", stackable: false, qty: 1 })) {
        setTajikSpeech("«Рюкзак полный, брат! Освободи место!»");
        return;
      }
      state.follars -= 1500;
      saveInv();
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(false);
      if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
      else sfxMenuPickup();
      setTajikSpeech("«Держи настоящую папаху, брат! Надень её — и свои трогать не будут!»");
      renderTajikShop();
    });
  }
  if (buyKeyBtn) {
    buyKeyBtn.addEventListener("click", () => {
      if (state.inv.hasPrioraKey) return;
      if (state.follars < 40000) {
        setTajikSpeech("«Ключ от чёткой Приоры стоит 40 000 фолларов, брат! Копи, брат!»");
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
      setTajikSpeech("«Ключ твой, брат! Иди в тупик к подъезду 555 — там посередине арка во двор, за ней Приора, брат!»");
      renderTajikShop();
    });
  }

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") {
      if (e.code === "Escape") {
        if (promoCodeInput && document.activeElement === promoCodeInput) {
          promoCodeInput.blur();
          if (state.paused) setPaused(false);
        } else if (chatForm) {
          chatForm.classList.add("hidden");
          if (chatInput) chatInput.blur();
        }
      }
      return;
    }
    if (e.code === "Escape" || e.code === "KeyP") {
      if (state.range.open) {
        if (e.code === "Escape") closeShootingRange();
        return;
      }
      if (state.casino.open) {
        if (e.code === "Escape") closeCasinoSlot();
        return;
      }
      if (state.myt.dialogOpen) {
        if (e.code === "Escape") closeMytDialog();
        return;
      }
      if (state.tajikOpen) closeTajikDialog();
      else if (state.wbOpen) closeWbChupapDialog();
      else if (state.invOpen) closeInventory();
      else if (state.wizardOpen) closeWizardDialog();
      else if (state.teleportOpen) closeTeleportDialog();
      else if (
        window.MurinoDialog &&
        (window.MurinoDialog.isSessionClosing("myt") ||
          window.MurinoDialog.isSessionClosing("tajik") ||
          window.MurinoDialog.isSessionClosing("wb") ||
          window.MurinoDialog.isSessionClosing("wizard") ||
          window.MurinoDialog.isSessionClosing("boss"))
      ) {
        return;
      } else if (state.started && !state.dead && (state.paused || !state.transition.active)) setPaused(!state.paused);
    } else if (state.range.open) {
      if (e.code === "KeyR" && !e.repeat) startRangeReload();
      return;
    } else if (state.casino.open) {
      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        triggerCasinoSpin();
      }
      return;
    } else if (state.myt.dialogOpen || state.tajikOpen || state.wizardOpen || state.wbOpen) {
      return;
    } else if (e.code === "KeyR" && !e.repeat && state.myt.arturPending) {
      replyToArtur();
    } else if (e.code === "KeyB" && !e.repeat && state.started && !state.dead) {
      togglePlayerBasin();
    } else if (e.code === "KeyV" && !e.repeat && state.teleportOwned) {
      unlockAudio();
      if (state.teleportOpen) closeTeleportDialog();
      else openTeleportDialog();
    } else if (e.code === "KeyC") {
      e.preventDefault();
      if (state.invOpen) closeInventory();
      else openInventory();
    } else if (e.code === "Digit1") {
      useQuickSlot(0);
    } else if (e.code === "Digit2") {
      useQuickSlot(1);
    } else if (e.code === "Digit3") {
      useQuickSlot(2);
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
    clockOffset: null,
    ping: null,
    worldPackets: [],
    debug: false,
  };
  const zoneNet = window.createZoneCoop({
    state, zones: ZONES, coop, send: coopSend, getBabkaPos, spawnDog: spawnZoneDog,
    hit: (target, msg) => {
      if (target.kind === "guy") damageGuy(target.entity, msg.dmg, msg.knockX, true, msg.fromBullet);
      else if (target.kind === "dog") damageDog(target.entity, msg.dmg, msg.knockX, msg.knockY, true, msg.fromBullet);
      else if (target.kind === "babka") damageBabka(target.entity, target.bench, msg.dmg, msg.knockX, true, msg.fromBullet);
      else if (target.kind === "boss") damageLitBoss(msg.dmg, msg.knockX, msg.fromBullet);
    },
    hud: updateBossHUD,
    showBoss: showBossDialogStep,
    closeBoss: () => bossDialogOverlay?.classList.add("hidden"),
    bossDefeated: () => {
      state.litBossDefeated = true;
      state.litBossRespawnAt = Date.now() + LIT_BOSS_RESPAWN_MS;
      try {
        localStorage.setItem(LIT_BOSS_KEY, "1");
        localStorage.setItem(LIT_BOSS_RESPAWN_KEY, String(state.litBossRespawnAt));
      } catch (_) {}
      showZoneBanner("МЫТИЩИ ОТКРЫТЫ! ЛИТВИН РЕСПАВНИТСЯ ЧЕРЕЗ 60с");
    },
    rewardBills: (x, y, rewardId, rewardIndex) => {
      spawnFollarBills(x, y, 1);
      Object.assign(state.bills[state.bills.length - 1], { rewardId, rewardIndex });
    },
    rewardLoot: (loot) => {
      if (["pm", "ak"].includes(loot.type)) {
        const type = loot.type;
        if (!state.inv.items.some((it) => it.id === `weapon_${type}`) && !addInvItem({ id: `weapon_${type}`, name: type === "ak" ? "Автомат Калашникова" : "Пистолет Макарова", weaponType: type, kind: "perm_weapon", img: `assets/gun_${type}.png`, stackable: false, qty: 1 })) return false;
        const key = type === "ak" ? "ammoAk" : "ammoPm";
        state.inv[key] = (state.inv[key] || 0) + 20;
      } else if (loot.type === "hammer") { state.player.weapon = "hammer"; state.player.ammo = 20; }
      else if (loot.type === "lit_original" && !addInvItem({ id: "lit_original", name: "Lit Energy", img: "assets/can_original.png", heal: 34, speedBuff: 12, kind: "drink", stackable: true, qty: 2 })) return false;
      saveInv(); updateWeaponHUD(); return true;
    },
    saveMoney: (accountId, total) => {
      const key = `murino_reward_journal:${location.origin}:${accountId}`;
      let journal;
      try { journal = JSON.parse(localStorage.getItem(key) || "null"); } catch (_) {}
      if (journal?.pending && Number(localStorage.getItem(STORAGE_KEY)) === journal.before) {
        state.follars = journal.after;
        localStorage.setItem(STORAGE_KEY, String(state.follars));
      }
      const previous = journal?.total || 0;
      if (total > previous) {
        const next = { total, before: state.follars, after: state.follars + total - previous, pending: true };
        localStorage.setItem(key, JSON.stringify(next));
        state.follars = next.after;
        localStorage.setItem(STORAGE_KEY, String(state.follars));
        next.pending = false;
        localStorage.setItem(key, JSON.stringify(next));
        updateFollarsHUD(true);
      }
    },
  });
  const spectateBar = document.createElement("div");
  spectateBar.style.cssText = "display:none;position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9500;max-width:95vw;padding:10px;border:1px solid #64748b;border-radius:10px;background:#0f172a;color:#fff;font:13px system-ui;gap:7px;align-items:center;flex-wrap:wrap";
  const spectateLabel = document.createElement("span");
  spectateBar.appendChild(spectateLabel);
  for (const [label, command] of [["К себе", "tphere"], ["Мут", "mute"], ["Пермабан", "perma"], ["Завершить", "unspectate"]]) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    b.onclick = () => {
      let cmd = `/${command}`;
      if (command !== "unspectate") cmd += ` ${coop.spectating?.name || ""}`;
      if (["mute", "perma"].includes(command)) {
        const reason = prompt("Причина наказания:"); if (!reason?.trim()) return;
        if (command === "mute") { const minutes = prompt("Мут на сколько минут?", "5"); if (!minutes || !Number.isFinite(Number(minutes)) || Number(minutes) < 1) return; cmd += ` ${Number(minutes)}`; }
        cmd += ` ${reason.trim()}`;
      }
      coopSend({ type: "apanel_cmd", command: cmd });
    };
    spectateBar.appendChild(b);
  }
  document.body.appendChild(spectateBar);
  function showSpectateView(player) {
    if (!player || !ZONES[player.zoneId]) return;
    if (!coop.spectating) {
      coop.spectateRestore = { zoneId: state.zoneId, dog: state.dog, litBoss: state.litBoss, bratva: state.bratvaSummons, bullets: state.bullets, bills: state.bills, drops: state.weaponDrops, cameraX: state.cameraX, camZoom: state.camZoom, camFocusX: state.camFocusX, camFocusY: state.camFocusY };
      document.getElementById("apanel-modal")?.remove();
      keys.clear(); joy.dx = joy.dy = 0;
      state.bills = []; state.weaponDrops = []; state.bullets = []; state.dog = null; state.litBoss = null; state.bratvaSummons = [];
    }
    if (state.zoneId !== player.zoneId) { state.dog = null; state.litBoss = null; state.bullets = []; state.bratvaSummons = []; }
    coop.spectating = player;
    state.zoneId = player.zoneId;
    state.cameraX = Number.isFinite(player.cameraX) ? player.cameraX : Math.max(0, player.x - CANVAS_W * .5);
    state.camZoom = player.camZoom || 1;
    state.camFocusX = player.camFocusX || player.x;
    state.camFocusY = player.camFocusY || player.y;
    spectateLabel.textContent = `${player.name} • HP ${Math.ceil(player.hp)} • ${player.inputType === "touch" ? "телефон" : "мышь"}`;
    spectateBar.style.display = "flex";
  }
  function stopSpectateLocal() {
    if (!coop.spectating) return;
    const r = coop.spectateRestore;
    coop.spectating = null; coop.spectateRestore = null;
    Object.assign(state, { zoneId: r.zoneId, dog: r.dog, litBoss: r.litBoss, bratvaSummons: r.bratva, bullets: r.bullets, bills: r.bills, weaponDrops: r.drops, cameraX: r.cameraX, camZoom: r.camZoom, camFocusX: r.camFocusX, camFocusY: r.camFocusY });
    zoneNet.net.zoneId = null; zoneNet.net.hostId = null;
    spectateBar.style.display = "none";
    sendCoopState();
  }
  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    coop.pointerX = (e.clientX - rect.left) / rect.width * CANVAS_W;
    coop.pointerY = (e.clientY - rect.top) / rect.height * CANVAS_H;
    coop.inputType = e.pointerType === "touch" ? "touch" : "mouse";
    state.pointerActive = true;
    const hitSlot = hitTestTramSlot(coop.pointerX + state.cameraX, coop.pointerY);
    state.myt.hoveredTramSlot = hitSlot ? hitSlot.id : null;
    canvas.style.cursor = hitSlot ? "pointer" : "";
  });
  canvas.addEventListener("pointerleave", () => {
    state.pointerActive = false;
    state.myt.hoveredTramSlot = null;
    canvas.style.cursor = "";
  });
  joystickZone.addEventListener("pointerdown", () => { coop.inputType = "touch"; });
  window.addEventListener("keydown", (e) => {
    if (!coop.spectating || e.key === "F4") return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === "Escape") coopSend({ type: "apanel_cmd", command: "/unspectate" });
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);

  const netDebug = document.createElement("div");
  netDebug.style.cssText = "display:none;position:fixed;left:12px;top:12px;z-index:99999;background:#000c;color:#baffc9;font:12px monospace;padding:8px;white-space:pre;pointer-events:none";
  document.body.appendChild(netDebug);
  const apanelQuick = document.createElement("button");
  apanelQuick.type = "button";
  apanelQuick.title = "Открыть админ-панель (F4)";
  apanelQuick.setAttribute("aria-label", "Открыть админ-панель");
  apanelQuick.style.cssText = "display:none;position:fixed;right:12px;top:64px;z-index:9000;padding:8px 12px;border:1px solid #64748b;border-radius:8px;background:#1e293b;color:#fff;cursor:pointer";
  const apanelQuickIcon = document.createElement("span");
  apanelQuickIcon.className = "mi";
  apanelQuickIcon.setAttribute("aria-hidden", "true");
  apanelQuickIcon.textContent = "admin_panel_settings";
  apanelQuick.append(apanelQuickIcon, document.createTextNode(" Панель"));
  const toggleApanelQuick = () => {
    const m = document.getElementById("apanel-modal");
    if (m) {
      m.style.display = m.style.display === "none" ? "flex" : "none";
      return;
    }
    coopSend({ type: "chat", text: "/apanel" });
  };
  apanelQuick.onclick = toggleApanelQuick;
  document.body.appendChild(apanelQuick);

  const tabOverlay = document.createElement("div");
  tabOverlay.id = "tab-players-overlay";
  tabOverlay.style.cssText = "display:none;position:fixed;top:72px;left:50%;transform:translateX(-50%);z-index:9500;min-width:340px;max-width:92vw;background:rgba(15,23,42,0.92);border:1px solid #334155;border-radius:10px;padding:12px 16px;color:#f8fafc;font-family:system-ui,sans-serif;pointer-events:none;box-shadow:0 12px 32px rgba(0,0,0,0.5)";
  document.body.appendChild(tabOverlay);

  function renderTabList(list) {
    const items = Array.isArray(list) ? list : [];
    const roleColors = { root: "#fb7185", admin: "#fbbf24", moderator: "#38bdf8", player: "#94a3b8" };
    const hdr = document.createElement("div");
    hdr.style.cssText = "display:flex;align-items:center;gap:6px;font-weight:700;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #334155;font-size:14px;";
    setUiIconText(hdr, "groups", `ОНЛАЙН: ${items.length}`);
    const body = document.createElement("div");
    body.style.cssText = "display:flex;flex-direction:column;gap:4px;font-size:13px;";
    for (const p of items) {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:12px;";
      const nameEl = document.createElement("span");
      nameEl.textContent = p.nick || "Игрок";
      const right = document.createElement("span");
      right.style.cssText = "display:flex;align-items:center;gap:8px;";
      const roleEl = document.createElement("span");
      roleEl.textContent = p.role || "player";
      roleEl.style.cssText = `padding:1px 6px;border-radius:4px;font-size:11px;font-weight:700;background:#0f172a;color:${roleColors[p.role] || "#94a3b8"};border:1px solid #334155;`;
      const zoneEl = document.createElement("span");
      zoneEl.textContent = p.zoneId || "";
      zoneEl.style.color = "#64748b";
      right.append(roleEl, zoneEl);
      row.append(nameEl, right);
      body.appendChild(row);
    }
    tabOverlay.replaceChildren(hdr, body);
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && coop.authenticated && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
      e.preventDefault();
      if (tabOverlay.style.display === "none") {
        tabOverlay.style.display = "block";
        renderTabList(coop.tabPlayers || [{ nick: playerNameInput?.value || "Я", role: coop.role || "player", zoneId: state.zoneId }]);
        coopSend({ type: "tab_list" });
      }
      return;
    }
    if (e.key === "F4" && !e.repeat && coop.authenticated) {
      e.preventDefault();
      toggleApanelQuick();
      return;
    }
    if (e.key !== "F3" || e.repeat) return;
    e.preventDefault();
    coop.debug = !coop.debug;
    netDebug.style.display = coop.debug ? "block" : "none";
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "Tab") tabOverlay.style.display = "none";
  });
  window.addEventListener("blur", () => {
    tabOverlay.style.display = "none";
  });

  function sendCoopState() {
    if (!coop.connected || !coop.authenticated || !state.started || !state.player || coop.spectating) return;
    const p = state.player;
    const paused = state.dead || state.paused || state.wizardOpen || state.teleportOpen || state.tajikOpen || state.wbOpen || state.invOpen || state.range.open || state.casino.open || state.myt.dialogOpen;
    coopSend({
      type: "state", zoneId: state.zoneId,
      x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10,
      facingX: Math.round(p.facingX * 100) / 100, facingY: Math.round(p.facingY * 100) / 100,
      aimAngle: Math.round((p.aimAngle || 0) * 100) / 100,
      isMoving: !paused && p.isMoving, attackTimer: paused ? 0 : Math.round(p.attackTimer * 100) / 100,
      weapon: p.weapon, ammo: p.ammo, hp: Math.round(p.hp), maxHp: p.maxHp, helmet: state.inv.helmet,
      cameraX: state.cameraX, camZoom: state.camZoom, camFocusX: state.camFocusX, camFocusY: state.camFocusY,
      pointerX: coop.pointerX, pointerY: coop.pointerY, inputType: coop.inputType || "mouse",
    });
  }
  setInterval(sendCoopState, 50);
  setInterval(() => {
    if (coop.connected && coop.authenticated) { coopSend({ type: "net_ping", sentAt: Date.now() }); coopSend({ type: "reward_sync" }); }
  }, 2000);

  function updateRemotePlayers(dt) {
    const serverNow = Date.now() + (coop.clockOffset || 0);
    const renderAt = serverNow - 100;
    for (const rp of coop.remotes.values()) {
      const samples = rp.snapshots || [];
      while (samples.length > 2 && samples[1].time <= renderAt) samples.shift();
      if (samples.length >= 2) {
        const a = samples[0], b = samples[1];
        const span = b.time - a.time;
        if (span > 0) {
          const t = Math.max(0, Math.min(1 + 200 / span, (renderAt - a.time) / span));
          rp.x = a.x + (b.x - a.x) * t;
          rp.y = a.y + (b.y - a.y) * t;
        }
      } else if (samples.length === 1) {
        rp.x = samples[0].x;
        rp.y = samples[0].y;
      }
      if (rp.isMoving) rp.walkTime = (rp.walkTime || 0) + dt;
      if (rp.attackTimer > 0) rp.attackTimer = Math.max(0, rp.attackTimer - dt);
    }
    if (coop.debug) {
      const zone = ZONES[state.zoneId];
      const enemies = zone ? (zone.guys || []).filter((g) => g.hp > 0).length + (zone.benches || []).reduce((n, b) => n + b.occupants.filter((o) => o.hp > 0).length, 0) + (state.dog && state.dog.hp > 0 ? 1 : 0) : 0;
      coop.worldPackets = coop.worldPackets.filter((t) => Date.now() - t < 1000);
      netDebug.textContent = `Ping: ${coop.ping == null ? "—" : Math.round(coop.ping) + " мс"}\nХост зоны: ${zoneNet.net.hostId || "ожидание"}\nВраги локально: ${enemies}\nИгроки в зоне: ${coop.remotes.size + (coop.authenticated && !coop.spectating ? 1 : 0)}\nWorld: ${coop.worldPackets.length} пак/с`;
    }
  }

  try {
    if (playerNameInput) playerNameInput.value = localStorage.getItem(NICK_KEY) || "МЕЛЛСТРОЙ";
    if (serverUrlInput) serverUrlInput.value = localStorage.getItem(SERVER_KEY) || "";
  } catch (_) {}
  updateStartCoopHint();
  syncMurinoTheme();

  const handleFirstMenuGesture = () => {
    if (isStartMenuOpen() && (menuAudioWaitingGesture || (murinoThemeEl.paused && !settings.bgmMuted))) {
      unlockAudio();
      syncMurinoTheme();
    }
  };
  window.addEventListener("pointerdown", handleFirstMenuGesture, { capture: true, passive: true });
  window.addEventListener("keydown", handleFirstMenuGesture, { capture: true, passive: true });
  window.addEventListener("touchstart", handleFirstMenuGesture, { capture: true, passive: true });

  function updateCoopHUD() {
    if (!coopPillEl) return;
    if (coop.connected) {
      coopPillEl.classList.add("online");
      setUiIconText(coopPillEl, "radio_button_checked", `ОНЛАЙН: ${1 + coop.remotes.size}`, "#a3e635");
      if (chatBtn) chatBtn.classList.remove("hidden");
      if (chatBox) chatBox.classList.remove("hidden");
    } else {
      coopPillEl.classList.remove("online");
      setUiIconText(coopPillEl, "radio_button_unchecked", "СОЛО");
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

  function renderApanelPlayers(online) {
    const listEl = document.getElementById("apanel-players");
    if (!listEl) return;
    coop.apanelOnline = online;
    const filter = (document.getElementById("apanel-player-search")?.value || "").trim().toLowerCase();
    listEl.innerHTML = "";
    for (const p of online) {
      if (filter && !p.nick.toLowerCase().includes(filter)) continue;
      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #334155;gap:8px;flex-wrap:wrap;";
      const info = document.createElement("span");
      info.textContent = `${p.nick} [${p.role}] (${p.zoneId})`;
      const btns = document.createElement("div");
      btns.style.cssText = "display:flex;gap:4px;flex-wrap:wrap;";
      for (const [label, cmd] of [
        ["Кик", `/kick ${p.nick}`],
        ["Мут", `/mute ${p.nick}`],
        ["Временный бан", `/tempban ${p.nick}`],
        ["Пермабан", `/perma ${p.nick}`],
        ["Тп к", `/tp ${p.nick}`],
        ["Тп сюда", `/tphere ${p.nick}`],
        ["Наблюдать", `/spectate ${p.nick}`],
        ["+HP", `/give ${p.nick} hp 100`],
        ["+AK", `/give ${p.nick} ak 1`],
      ]) {
        const b = document.createElement("button");
        const icons = { "Кик": "logout", "Мут": "volume_off", "Временный бан": "schedule", "Пермабан": "block", "Тп к": "person_pin_circle", "Тп сюда": "move_up", "Наблюдать": "visibility", "+HP": "health_and_safety", "+AK": "add_circle" };
        const icon = document.createElement("span");
        icon.className = "material-symbols-rounded";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = icons[label];
        icon.style.cssText = "font-size:16px;vertical-align:middle;margin-right:3px";
        b.append(icon, document.createTextNode(label));
        b.style.cssText = "padding:4px 7px;border:none;border-radius:4px;background:#334155;color:#fff;cursor:pointer;font-size:11px;";
        b.onclick = () => {
          if (["Кик", "Мут", "Временный бан", "Пермабан"].includes(label)) {
            let duration = "";
            if (["Мут", "Временный бан"].includes(label)) {
              const minutes = window.prompt("Длительность в минутах:", label === "Мут" ? "5" : "60");
              if (!minutes || !Number.isSafeInteger(Number(minutes)) || Number(minutes) < 1 || Number(minutes) > 525600) return;
              duration = ` ${Number(minutes)}`;
            }
            const reason = window.prompt(`Причина: ${label} ${p.nick}`);
            if (!reason || !reason.trim()) return;
            coopSend({ type: "apanel_cmd", command: `${cmd}${duration} ${reason.trim()}` });
          } else coopSend({ type: "apanel_cmd", command: cmd });
        };
        btns.appendChild(b);
      }
      row.appendChild(info);
      row.appendChild(btns);
      listEl.appendChild(row);
    }
  }

  function renderApanelData(data) {
    if (data.online) renderApanelPlayers(data.online);
    for (const [key, rows] of [["reports", data.reports], ["bans", data.bans], ["audit", data.audit]]) {
      const pane = document.getElementById("apanel-" + key);
      if (!pane || !rows) continue;
      pane.replaceChildren();
      for (const item of rows) {
        const row = document.createElement("div");
        const info = document.createElement("span");
        info.textContent = key === "reports" ? `${item.fromNick}: ${item.text} ` : key === "bans" ? `${item.nick_lower || item.ip}: ${item.reason} ` : `${item.actor_nick} — ${item.action} ${item.target || ""} ${item.reason || ""}`;
        row.appendChild(info);
        const addButton = (label, action) => {
          const button = document.createElement("button");
          button.textContent = label;
          button.onclick = action;
          row.appendChild(button);
        };
        if (key === "reports") {
          addButton("Ответить", () => {
            const reply = window.prompt(`Ответ игроку ${item.fromNick}:`);
            if (reply && reply.trim()) coopSend({ type: "apanel_cmd", action: "reply_report", reportId: item.id, text: reply });
          });
          addButton("Тп к игроку", () => coopSend({ type: "apanel_cmd", command: `/tp ${item.fromNick}` }));
          addButton("Закрыть", () => coopSend({ type: "apanel_cmd", action: "close_report", reportId: item.id }));
        } else if (key === "bans") {
          addButton("Разбанить", () => coopSend({ type: "apanel_cmd", command: `/unban ${item.nick_lower || item.ip}` }));
        }
        pane.appendChild(row);
      }
    }
  }

  function openApanelModal(authed, dataOrOnline) {
    const data = Array.isArray(dataOrOnline) ? { online: dataOrOnline } : (dataOrOnline || {});
    let modal = document.getElementById("apanel-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "apanel-modal";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,0.82);z-index:9999;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;color:#f8fafc;";
      document.body.appendChild(modal);
    }
    modal.style.display = "flex";
    if (!authed) {
      modal.innerHTML = `
        <div style="background:#1e293b;border:1px solid #334155;border-radius:10px;padding:20px;width:320px;">
          <h3 style="margin:0 0 12px;"><span class="mi">admin_panel_settings</span> Вход в /apanel</h3>
          <input id="apanel-pass" type="password" placeholder="Админ-пароль" style="width:100%;padding:8px;border-radius:6px;border:1px solid #334155;background:#0f172a;color:#fff;margin-bottom:8px;box-sizing:border-box;" />
          <div id="apanel-err" style="color:#fb7185;font-size:13px;min-height:18px;margin-bottom:8px;"></div>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button id="apanel-close" style="padding:8px 12px;border:none;border-radius:6px;background:#334155;color:#fff;cursor:pointer;">Закрыть</button>
            <button id="apanel-login" style="padding:8px 12px;border:none;border-radius:6px;background:#38bdf8;color:#0f172a;font-weight:700;cursor:pointer;">Войти</button>
          </div>
        </div>`;
      document.getElementById("apanel-close").onclick = () => modal.remove();
      document.getElementById("apanel-login").onclick = () => {
        coopSend({ type: "apanel_auth", password: document.getElementById("apanel-pass").value });
      };
    } else {
      modal.innerHTML = `
        <div style="background:#1e293b;border:1px solid #334155;border-radius:10px;padding:18px;width:620px;max-width:95vw;max-height:85vh;overflow:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h3 style="margin:0;"><span class="mi">admin_panel_settings</span> Панель администратора (/apanel)</h3>
            <div style="display:flex;gap:6px;">
              <button id="apanel-min" title="Свернуть (F4)" style="padding:6px 10px;border:none;border-radius:6px;background:#334155;color:#fff;font-weight:700;cursor:pointer;"><span class="mi">remove</span></button>
              <button id="apanel-close" style="padding:6px 10px;border:none;border-radius:6px;background:#fb7185;color:#0f172a;font-weight:700;cursor:pointer;"><span class="mi">close</span></button>
            </div>
          </div>
          <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
            <button class="ap-tab" data-tab="players" style="padding:5px 10px;border:none;border-radius:5px;background:#38bdf8;color:#0f172a;font-weight:700;cursor:pointer;">Игроки</button>
            <button class="ap-tab" data-tab="reports" style="padding:5px 10px;border:none;border-radius:5px;background:#334155;color:#fff;cursor:pointer;">Репорты</button>
            <button class="ap-tab" data-tab="bans" style="padding:5px 10px;border:none;border-radius:5px;background:#334155;color:#fff;cursor:pointer;">Баны</button>
            <button class="ap-tab" data-tab="audit" style="padding:5px 10px;border:none;border-radius:5px;background:#334155;color:#fff;cursor:pointer;">Аудит</button>
            <button class="ap-tab" data-tab="world" style="padding:5px 10px;border:none;border-radius:5px;background:#334155;color:#fff;cursor:pointer;">Мир</button>
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <input id="apanel-cmd-inp" placeholder="/say Привет! или /kick Ник" style="flex:1;padding:8px;border-radius:6px;border:1px solid #334155;background:#0f172a;color:#fff;" />
            <button id="apanel-cmd-send" style="padding:8px 12px;border:none;border-radius:6px;background:#a3e635;color:#0f172a;font-weight:700;cursor:pointer;">OK</button>
          </div>
          <div id="apanel-out" style="font-family:monospace;font-size:12px;color:#a3e635;min-height:18px;margin-bottom:10px;"></div>
          <div id="apanel-players-pane" class="ap-pane"><input id="apanel-player-search" type="search" placeholder="Поиск по нику" aria-label="Поиск игрока" style="width:100%;padding:8px;margin-bottom:8px;box-sizing:border-box"><div id="apanel-players"></div></div>
          <div id="apanel-reports" class="ap-pane" style="display:none;"></div>
          <div id="apanel-bans" class="ap-pane" style="display:none;"></div>
          <div id="apanel-audit" class="ap-pane" style="display:none;"></div>
          <div id="apanel-world" class="ap-pane" style="display:none;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <button id="ap-god" style="padding:6px 10px;border:none;border-radius:6px;background:#a3e635;color:#0f172a;cursor:pointer;">Бессмертие вкл/выкл</button>
              <button id="ap-spawn-guy" style="padding:6px 10px;border:none;border-radius:6px;background:#38bdf8;color:#0f172a;font-weight:700;cursor:pointer;">Заспавнить врага</button>
              <button id="ap-clear-enemies" style="padding:6px 10px;border:none;border-radius:6px;background:#fb7185;color:#0f172a;font-weight:700;cursor:pointer;">Очистить врагов в зоне</button>
            </div>
          </div>
        </div>`;
      document.getElementById("apanel-min").onclick = () => { modal.style.display = "none"; };
      document.getElementById("apanel-close").onclick = () => modal.remove();
      document.getElementById("apanel-player-search").oninput = () => renderApanelPlayers(coop.apanelOnline || []);
      document.getElementById("apanel-cmd-send").onclick = () => {
        const inp = document.getElementById("apanel-cmd-inp");
        if (inp.value.trim()) { coopSend({ type: "apanel_cmd", command: inp.value.trim() }); inp.value = ""; }
      };
      document.getElementById("ap-spawn-guy").onclick = () => coopSend({ type: "apanel_cmd", command: "/spawn_enemy guy" });
      document.getElementById("ap-god").onclick = () => coopSend({ type: "apanel_cmd", command: "/god" });
      document.getElementById("ap-clear-enemies").onclick = () => coopSend({ type: "apanel_cmd", command: "/clear_enemies" });
      modal.querySelectorAll(".ap-tab").forEach((btn) => {
        btn.onclick = () => {
          modal.querySelectorAll(".ap-pane").forEach((p) => (p.style.display = "none"));
          document.getElementById(btn.dataset.tab === "players" ? "apanel-players-pane" : "apanel-" + btn.dataset.tab).style.display = "block";
        };
      });
      renderApanelData(data);
    }
  }

  function coopSend(obj) {
    if (coop.ws && coop.ws.readyState === WebSocket.OPEN) {
      try { coop.ws.send(JSON.stringify(obj)); } catch (_) {}
    }
  }

  function resolveWsUrl() {
    const manual = serverUrlInput ? serverUrlInput.value.trim() : "";
    const configured = manual || (window.GAME_CONFIG && window.GAME_CONFIG.SERVER_URL ? String(window.GAME_CONFIG.SERVER_URL).trim() : "");
    if (configured) {
      if (configured.startsWith("ws://") || configured.startsWith("wss://")) return configured;
      if (configured.startsWith("https://")) return "wss://" + configured.slice(8).replace(/\/+$/, "");
      if (configured.startsWith("http://")) return "ws://" + configured.slice(7).replace(/\/+$/, "");
      const proto = configured.startsWith("127.") || configured.startsWith("192.168.") || configured.startsWith("localhost") ? "ws://" : "wss://";
      return proto + configured.replace(/\/+$/, "");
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
      coopSend({ type: "hello", name: nick, coopVersion: 2 });
      return;
    }

    try {
      const ws = new WebSocket(url);
      coop.ws = ws;
      ws.onopen = () => {
        coop.connected = true;
        coop.authenticated = false;
        coop._reconnectAttempts = 0;
        if (coop._reconnectTimer) {
          clearTimeout(coop._reconnectTimer);
          coop._reconnectTimer = null;
        }
        let savedToken = null;
        try { savedToken = localStorage.getItem("murino_session_token"); } catch (_) {}
        coopSend({ type: "hello", name: nick, token: savedToken, coopVersion: 2 });
        updateCoopHUD();
      };
      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (_) { return; }
        if (zoneNet.message(msg)) return;
        if (msg.type === "welcome") {
          coop.protocol = msg.coopVersion;
          coop.id = msg.id;
          coop.authenticated = Boolean(msg.authenticated);
          coop.remotes.clear();
          updateCoopHUD();
        } else if (msg.type === "auth_ok") {
          coop.id = msg.id || coop.id;
          coop.authenticated = true;
          coopSend({ type: "reward_sync" });
          apanelQuick.style.display = ["moderator", "admin", "root"].includes(msg.role) ? "block" : "none";
          if (msg.token) {
            try { localStorage.setItem("murino_session_token", msg.token); } catch (_) {}
          }
          coop.remotes.clear();
          for (const rp of msg.players || []) {
            if (rp.id !== coop.id && rp.zoneId === state.zoneId) coop.remotes.set(rp.id, rp);
          }
          updateCoopHUD();
        } else if (msg.type === "system_msg") {
          appendChatLine("СИСТЕМА", msg.color || "#fbbf24", msg.text || "");
        } else if (msg.type === "kicked") {
          coop.authenticated = false;
          appendChatLine("СИСТЕМА", "#fb7185", `Отключён: ${msg.reason || "без причины"}`);
        } else if (msg.type === "logged_out") {
          coop.authenticated = false;
          apanelQuick.style.display = "none";
          try { localStorage.removeItem("murino_session_token"); } catch (_) {}
          appendChatLine("СИСТЕМА", "#fbbf24", "Вы вышли из аккаунта.");
        } else if (msg.type === "role_update") {
          apanelQuick.style.display = ["moderator", "admin", "root"].includes(msg.role) ? "block" : "none";
        } else if (msg.type === "apanel_prompt") {
          openApanelModal(false, []);
        } else if (msg.type === "apanel_ok") {
          openApanelModal(true, msg);
        } else if (msg.type === "apanel_err") {
          const errEl = document.getElementById("apanel-err");
          if (errEl) errEl.textContent = msg.error || "Ошибка";
        } else if (msg.type === "tab_list") {
          coop.tabPlayers = msg.players || [];
          if (tabOverlay.style.display !== "none") renderTabList(coop.tabPlayers);
        } else if (msg.type === "apanel_result") {
          const outEl = document.getElementById("apanel-out");
          if (outEl) outEl.textContent = msg.message || "OK";
          renderApanelData(msg);
        } else if (msg.type === "admin_give") {
          if (msg.item === "hp" && state.player) state.player.hp = Math.min(state.player.maxHp || 100, (state.player.hp || 0) + (Number(msg.value) || 50));
          else if (msg.item === "ammo" && state.player) state.player.ammo = (state.player.ammo || 0) + (Number(msg.value) || 30);
          else if ((msg.item === "pm" || msg.item === "ak" || msg.item === "hammer") && state.player) state.player.weapon = msg.item;
          appendChatLine("СИСТЕМА", "#a3e635", `Администратор выдал вам: ${msg.item}`);
        } else if (msg.type === "admin_god") {
          coop.godMode = Boolean(msg.enabled);
          appendChatLine("СИСТЕМА", "#a3e635", `Бессмертие ${coop.godMode ? "включено" : "выключено"}.`);
        } else if (msg.type === "admin_tp" && state.player) {
          if (coop.spectating) stopSpectateLocal();
          if (msg.zoneId) state.zoneId = msg.zoneId;
          if (Number.isFinite(msg.x)) state.player.x = msg.x;
          if (Number.isFinite(msg.y)) state.player.y = msg.y;
          spawnZoneDog(state.zoneId);
        } else if (msg.type === "spectate_view") {
          showSpectateView(msg.player);
        } else if (msg.type === "spectate_stop") {
          stopSpectateLocal();
        } else if (msg.type === "enemy_attack") {
          if (!coop.spectating && msg.zoneId === state.zoneId && Math.hypot(state.player.x - msg.x, state.player.y - msg.y) <= msg.radius) damagePlayer(msg.dmg, msg.label);
        } else if (msg.type === "boss_advance") {
          if (zoneNet.isHost()) advanceBossDialog();
        } else if (msg.type === "host_summon") {
          if (zoneNet.isHost() && msg.epoch === zoneNet.net.epoch && msg.zoneId === state.zoneId) {
            state.bratvaSummons = state.bratvaSummons.filter((b) => b.ownerId !== msg.ownerId);
            for (let i = 0; i < 3; i++) state.bratvaSummons.push({ idx: i, ownerId: msg.ownerId, x: msg.x + (i - 1) * 68, y: msg.y + 20, facingX: 1, life: 25, maxLife: 25, hitCooldown: 0, jumpPhase: i * 1.9, attackFlash: 0 });
          }
        } else if (msg.type === "admin_announce") {
          appendChatLine("ОБЪЯВЛЕНИЕ", "#fbbf24", msg.text || "");
        } else if (msg.type === "admin_world_cmd") {
          const zone = ZONES[state.zoneId];
          if (zone && msg.action === "clear") {
            zone.guys.length = 0;
            state.dog = null;
          } else if (zone && msg.action === "spawn" && msg.enemyType === "guy") {
            const idx = zone.guys.reduce((max, guy) => Math.max(max, guy.idx), -1) + 1;
            zone.guys.push(makeGuy(idx, msg.x, msg.y, "pm", 14));
          }
        } else if (msg.type === "player_join" && msg.player && msg.player.id !== coop.id) {
          if (msg.player.zoneId === state.zoneId) coop.remotes.set(msg.player.id, msg.player);
          updateCoopHUD();
          appendChatLine("СИСТЕМА", "#a3e635", `${msg.player.name} зашёл в Мурино`);
        } else if (msg.type === "player_leave_zone") {
          const player = coop.remotes.get(msg.id);
          if (player && player.zoneId === msg.zoneId) coop.remotes.delete(msg.id);
          updateCoopHUD();
        } else if (msg.type === "player_leave") {
          const left = coop.remotes.get(msg.id);
          coop.remotes.delete(msg.id);
          updateCoopHUD();
          if (left) appendChatLine("СИСТЕМА", "#f87171", `${left.name} вышел`);
        } else if (msg.type === "player_meta") {
          const rp = coop.remotes.get(msg.id);
          if (rp) rp.name = msg.name;
        } else if (msg.type === "net_pong") {
          coop.ping = Math.max(0, Date.now() - msg.sentAt);
        } else if (msg.type === "world") {
          if (msg.zoneId !== state.zoneId || !Number.isFinite(msg.serverTime)) return;
          const arrival = Date.now();
          coop.clockOffset = msg.serverTime - arrival + (coop.ping || 0) / 2;
          coop.worldPackets.push(arrival);
          if (coop.worldPackets.length > 100) coop.worldPackets.shift();
          const present = new Set();
          for (const rp of msg.players || []) {
            if (rp.id === coop.id || rp.zoneId !== state.zoneId) continue;
            present.add(rp.id);
            let prev = coop.remotes.get(rp.id);
            if (!prev || prev.zoneId !== rp.zoneId) {
              prev = { ...rp, snapshots: [] };
              coop.remotes.set(rp.id, prev);
            }
            const { x, y, ...fields } = rp;
            Object.assign(prev, fields);
            if (Number.isFinite(x) && Number.isFinite(y)) {
              const samples = prev.snapshots || (prev.snapshots = []);
              if (!samples.length || msg.serverTime > samples[samples.length - 1].time) samples.push({ time: msg.serverTime, x, y });
              if (samples.length > 12) samples.shift();
            }
          }
          for (const id of coop.remotes.keys()) if (!present.has(id)) coop.remotes.delete(id);
          updateCoopHUD();
        } else if (msg.type === "enemy_hit") {
          if (!zoneNet.online()) applyRemoteEnemyHit(msg);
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
        coop.godMode = false;
        stopSpectateLocal();
        apanelQuick.style.display = "none";
        coop.remotes.clear();
        updateCoopHUD();
        if (!coop._reconnectTimer) {
          const attempt = (coop._reconnectAttempts || 0) + 1;
          coop._reconnectAttempts = attempt;
          const delay = Math.min(10000, 1000 * Math.pow(2, attempt - 1));
          coop._reconnectTimer = setTimeout(() => {
            coop._reconnectTimer = null;
            connectCoop();
          }, delay);
        }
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
    if (state.started) return;
    unlockAudio();
    state.started = true;
    state.dead = false;
    menuAudioWaitingGesture = false;
    syncBgmButton();
    if (startOverlay) {
      startOverlay.classList.add("start-leaving");
      setTimeout(() => {
        if (state.started) {
          startOverlay.classList.add("hidden");
          startOverlay.classList.remove("start-leaving");
        }
      }, 420);
    }
    gameoverOverlay.classList.add("hidden");
    if (window.MurinoDialog) window.MurinoDialog.forceReset();
    resetZoneNpcs(state.zoneId);
    syncBratvaHUD();
    connectCoop();
    spawnZoneDog(state.zoneId);
    showZoneBanner(ZONES[state.zoneId].name);
    syncMurinoTheme();
    syncQuickHotbarHUD();
    syncChistolovHUD();
    stopPomylsyaVideo();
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
    state.puddleSlowTimer = 0;
    state.drinkBuffTimer = 0;
    state.nauseaTimer = 0;
    state.bullets = zoneNet.online() ? state.bullets.filter((b) => !b.fromPlayer) : [];
    state.popups = [];
    if (!zoneNet.online()) {
      state.mangoPuddles = [];
      state.bossGrenades = [];
      state.bossLaser = null;
    }
    state.myt.arturPending = false;
    state.myt.arturGreeted = false;
    state.myt.arturTimer = 0;
    state.myt.inBasin = false;
    state.myt.foamBurstTimer = 0;
    state.myt.carwashTimer = 0;
    state.myt.carwashCd = 0;
    state.myt.carwashRoamerActive = false;
    state.myt.lift.active = false;
    closeMytDialog(true);
    closeWbChupapDialog(true);
    closeTajikDialog(true);
    closeWizardDialog(true);
    if (window.MurinoDialog) window.MurinoDialog.forceReset();
    resetZoneNpcs(state.zoneId);
    stopPomylsyaVideo();
    if (mytArturBar) mytArturBar.classList.add("hidden");
    gameoverOverlay.classList.add("hidden");
    updateHpHUD();
    if (!zoneNet.online()) spawnZoneDog(state.zoneId);
    syncMurinoTheme();
    syncQuickHotbarHUD();
    syncChistolovHUD();
    if (state.zoneId === "shops_plaza") startPrioraMusicRandom();
    if (state.zoneId === "granitsa") {
      state.myt.kppBarrierOpen = window.MurinoMilkQuest && window.MurinoMilkQuest.isBorderDone && window.MurinoMilkQuest.isBorderDone() ? 1 : 0;
    }
  }

  function findAutoAimTarget() {
    if (!settings.autoAim) return null;
    const p = state.player;
    const zone = ZONES[state.zoneId];
    let best = null;
    let bestDist = 660;

    if (p.weapon === "chistolov") {
      if (state.zoneId === "granitsa" && state.myt.gryazny) {
        for (const gr of state.myt.gryazny) {
          if (gr.captured) continue;
          const gy = gr.y - (gr.big ? 62 : 44);
          const d = Math.hypot(gr.x - p.x, gy - (p.y - 68));
          if (d < bestDist) {
            bestDist = d;
            best = { x: gr.x, y: gy, kind: "gryazen" };
          }
        }
      }
      return best;
    }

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
    if (window.MurinoMilkQuest && window.MurinoMilkQuest.isWaveActive()) {
      const we = window.MurinoMilkQuest.getNearestWaveEnemy(p.x, p.y, bestDist);
      if (we) {
        const wy = we.y - (we.kind === "babka" ? 42 : 56);
        const d = Math.hypot(we.x - p.x, wy - (p.y - 68));
        if (d < bestDist) {
          bestDist = d;
          best = { x: we.x, y: wy, kind: "milk_wave" };
        }
      }
    }
    return best;
  }

  function triggerAttack() {
    const p = state.player;
    if (state.transition.active || state.dead || state.paused || state.wizardOpen || state.teleportOpen || state.tajikOpen || state.wbOpen || state.invOpen || state.range.open || state.casino.open || state.myt.dialogOpen || (state.wbShift.active && !state.wbShift.raidActive) || isBossCutsceneLocked() || p.attackCooldown > 0) return;

    if (state.drivingPriora) {
      p.attackCooldown = 0.45;
      sfxCarHorn();
      state.popups.push({ x: p.x, y: p.y - 120, text: "БИ-БИП!", color: "#fef08a", age: 0, maxAge: 0.55 });
      return;
    }

    if (p.weapon === "chistolov") {
      if (state.myt.capturedGryazny.length >= MAX_CHISTOLOV_CAP) {
        p.attackCooldown = 0.4;
        state.popups.push({
          x: p.x, y: p.y - 125,
          text: `ЧИСТОЛОВ ПОЛОН (${MAX_CHISTOLOV_CAP}/${MAX_CHISTOLOV_CAP})! НЕСИ В ВАННУ!`,
          color: "#fbbf24", age: 0, maxAge: 1.25,
        });
        return;
      }
      p.attackCooldown = 0.36;
      if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);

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
      const muzzleX = pivotX + nx * 46;
      const muzzleY = pivotY + ny * 46;
      state.bullets.push({
        fromPlayer: true,
        kind: "chistolov_orb",
        x: muzzleX,
        y: muzzleY,
        vx: nx * 920,
        vy: ny * 920,
        dmg: 1,
        color: "#38bdf8",
        age: 0,
      });
      if (window.MurinoEffects) {
        window.MurinoEffects.spawnHitSparks(muzzleX, muzzleY, "#7dd3fc", 8);
      }
      state.punchRings.push({ x: muzzleX, y: muzzleY, age: 0, maxAge: 0.16 });
      return;
    }

    // If holding PM or AK: shoot with strict 0.5s cooldown from exact muzzle tip!
    if (p.weapon === "pm" || p.weapon === "ak") {
      const curAmmo = p.weapon === "ak" ? (state.inv.ammoAk || 0) : (state.inv.ammoPm || 0);
      p.ammo = curAmmo;
      if (curAmmo <= 0) {
        p.attackCooldown = 0.35;
        state.popups.push({ x: p.x, y: p.y - 120, text: "НЕТ ПАТРОНОВ! (I — сменить)", color: "#f87171", age: 0, maxAge: 0.9 });
        updateWeaponHUD();
        return;
      }
      p.attackCooldown = 0.5; // strictly 1 shot per 0.5s, cannot spam!
      const newAmmo = Math.max(0, curAmmo - 1);
      if (p.weapon === "ak") state.inv.ammoAk = newAmmo;
      else state.inv.ammoPm = newAmmo;
      p.ammo = newAmmo;
      saveInv();
      const isAk = p.weapon === "ak";
      sfxGunshot(isAk);

      const target = findAutoAimTarget();
      let aimAngle = Math.atan2(p.facingY, p.facingX);
      let pivotX = p.x + (p.facingX >= 0 ? 16 : -16);
      const pivotY = p.y - 68;
      if (target) {
        pivotX = p.x + (target.x >= p.x ? 16 : -16);
        aimAngle = Math.atan2(target.y - pivotY, target.x - pivotX);
        p.facingX = target.x >= p.x ? Math.abs(Math.cos(aimAngle)) : -Math.abs(Math.cos(aimAngle));
        p.facingY = Math.sin(aimAngle);
      }
      p.aimAngle = aimAngle;

      const nx = Math.cos(aimAngle);
      const ny = Math.sin(aimAngle);
      if (!target) pivotX = p.x + (nx >= 0 ? 16 : -16);
      const maxBarrel = isAk ? 40 : 25;
      const barrelLen = target ? Math.min(maxBarrel, Math.max(4, Math.hypot(target.x - pivotX, target.y - pivotY) - 6)) : maxBarrel;
      const muzzleX = pivotX + nx * barrelLen;
      const muzzleY = pivotY + ny * barrelLen;

      const ws = getWeaponBonuses();
      const baseGunDmg = isAk ? 3 : 2;
      const isCrit = ws.critChance > 0 && Math.random() * 100 < ws.critChance;
      const finalDmg = Number((baseGunDmg * (1 + ws.dmgPct / 100) * (isCrit ? ws.critMul : 1)).toFixed(2));
      state.bullets.push({
        fromPlayer: true,
        x: muzzleX,
        y: muzzleY,
        vx: nx * 820,
        vy: ny * 820,
        dmg: finalDmg,
        isCrit,
        color: isCrit ? "#fbbf24" : isAk ? "#fde047" : "#fb923c",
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
    if (babka.hp <= 0) return;
    if (zoneNet.requestHit(babka, dmg, knockDirX, 0, fromBullet, zoneNet.net.attackOwner)) return;
    if (!zoneNet.online() && !fromRemote && coop.connected) {
      const occIdx = bench.occupants.indexOf(babka);
      coopSend({ type: "enemy_hit", targetType: "babka", benchId: bench.id, occIdx, dmg, knockX: knockDirX, knockY: 0 });
    }
    const bPos = getBabkaPos(babka, bench);
    const bx = bPos.x;
    const by = bPos.y - 33;
    babka.hp = Math.max(0, babka.hp - dmg);
    babka.hitFlash = 0.18;
    babka.shakeTimer = 0.26;
    babka.aggroTimer = 16.0;
    if (bench && bench.occupants) {
      for (const occ of bench.occupants) {
        if (occ.hp > 0) occ.aggroTimer = 16.0;
      }
    }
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
      if (!zoneNet.online()) spawnFollarBills(bx, bench.y + 18, 2 + Math.floor(Math.random() * 3));
      state.shakeTimer = 0.18;
      state.shakePower = 7;
    } else {
      state.shakeTimer = 0.1;
      state.shakePower = 4;
    }
  }

  function damageDog(dog, dmg, knockDirX, knockDirY, fromRemote = false, fromBullet = false) {
    if (dog.hp <= 0) return;
    if (zoneNet.requestHit(dog, dmg, knockDirX, knockDirY, fromBullet, zoneNet.net.attackOwner)) return;
    if (!zoneNet.online() && !fromRemote && coop.connected) {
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
      if (!zoneNet.online() && !fromRemote) spawnFollarBills(dog.x, dog.y + 8, 2);
      state.shakeTimer = 0.18;
      state.shakePower = 7;
    } else {
      startDogBarkLoop();
      state.shakeTimer = 0.1;
      state.shakePower = 4;
    }
  }

  function damageGuy(guy, dmg, knockDirX, fromRemote = false, fromBullet = false) {
    if (guy.hp <= 0) return;
    if (zoneNet.requestHit(guy, dmg, knockDirX, 0, fromBullet, zoneNet.net.attackOwner)) return;
    if (!zoneNet.online() && !fromRemote && coop.connected) {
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
      if (!zoneNet.online() || guy.personal) spawnFollarBills(guy.x, guy.y + 10, 2 + Math.floor(Math.random() * 2));

      // Chance to drop equipped PM, AK, or Hammer!
      if ((!zoneNet.online() || guy.personal) && guy.weapon && Math.random() < (guy.dropChance || 0.09)) {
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
    if (state.dead || coop.godMode || coop.spectating) return;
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
      syncMurinoTheme();
      endWbShift(true);
      closeWbChupapDialog(true);
      closeTajikDialog(true);
      closeWizardDialog(true);
      stopDogBarkLoop();
      stopPrioraMusic();
      stopLitvinAudio();
      if (window.MurinoAudio) {
        window.MurinoAudio.stopPrioraEngine();
        window.MurinoAudio.stopFactoryAmbience();
        window.MurinoAudio.stopStreetAmbience();
        window.MurinoAudio.stopShopAmbience();
        window.MurinoAudio.stopMytishchiMusic();
      }
      if (mytArturBar) mytArturBar.classList.add("hidden");
      state.myt.lift.active = false;
      state.myt.carwashRoamerActive = false;
      closeMytDialog(true);
      if (window.MurinoDialog) window.MurinoDialog.forceReset();
      stopPomylsyaVideo();
      closeTeleportDialog();
      syncBratvaHUD();
      gameoverTitleEl.textContent = label.includes("АРТУР")
        ? "УНИЧТОЖЕН РЮКЗАКОМ АРТУРА (НЕ СКАЗАЛ «ПРИВЕТ»)"
        : label.includes("ЧУМА") || label.includes("ГИДРОЛИТ")
        ? "ЗАРАЖЁН ГИДРОЛИТОВОЙ ЧУМОЙ"
        : label.includes("КРАЙ")
        ? "УПАЛ В ПУСТОТУ КРАЯ МЫТИЩ"
        : label.includes("КУСЬ")
        ? "ЗАГРЫЗЛА СОБАКА"
        : state.zoneId === "lit_arena"
        ? "ПОВЕРЖЕН КОРОЛЁМ LIT ENERGY"
        : state.zoneId === "wb_pvz"
        ? "ОГРАБИЛИ ПВЗ WILDBERRIES"
        : "ПОДСТРЕЛИЛИ У ПРИОРЫ";
      gameoverStatsEl.textContent = `Собранные Фоллары: ${state.follars} F$`;
      syncQuickHotbarHUD();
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

    if (window.MurinoMilkQuest && window.MurinoMilkQuest.isWaveActive()) {
      const we = window.MurinoMilkQuest.getNearestWaveEnemy(hitX, hitY + 38, hitRadius + 24);
      if (we && window.MurinoMilkQuest.hitWaveEnemy(we, meleeDmg, nx, false)) {
        hitSomething = true;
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
    if (!exitObj || !exitObj.targetZone || !ZONES[exitObj.targetZone]) return;
    state.teleportOpen = false;
    if (teleportOverlay) teleportOverlay.classList.add("hidden");
    state.invOpen = false;
    if (inventoryOverlay) inventoryOverlay.classList.add("hidden");
    state.wizardOpen = false;
    state.tajikOpen = false;
    state.wbOpen = false;
    if (state.paused) setPaused(false);
    try {
      closeMytDialog(true);
      state.myt.dialogOpen = false;
      state.myt.activeDialogNpc = null;
      if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      if (window.MurinoMilkQuest) {
        if (window.MurinoMilkQuest.stopCameraPan) window.MurinoMilkQuest.stopCameraPan();
        if (window.MurinoMilkQuest.closeJournalOverlay) window.MurinoMilkQuest.closeJournalOverlay();
        if (window.MurinoMilkQuest.closePhoneApp) window.MurinoMilkQuest.closePhoneApp();
      }
      stopDogBarkLoop();
      stopPrioraMusic();
      stopLitvinAudio();
      try { if (!mytishchiThemeEl.paused) mytishchiThemeEl.pause(); } catch (_) {}
      if (window.MurinoAudio) {
        window.MurinoAudio.stopPrioraEngine();
        window.MurinoAudio.stopFactoryAmbience();
        window.MurinoAudio.stopStreetAmbience();
        window.MurinoAudio.stopShopAmbience();
        window.MurinoAudio.stopMytishchiMusic();
        if (exitObj.doorSound) {
          window.MurinoAudio.playDoorOpen(audioCtx, settings.sfxVol, exitObj.doorSound);
        }
      }
      state.myt.arturPending = false;
      state.myt.arturTimer = 0;
      if (mytArturBar) mytArturBar.classList.add("hidden");
      if (window.MurinoEffects) window.MurinoEffects.clearAll();
      if (!exitObj.doorSound) sfxTransition();
    } catch (err) {
      console.error("startTransition cleanup:", err);
    }
    state.transition = {
      active: true,
      phase: "out",
      alpha: 0,
      elapsed: 0,
      targetZone: exitObj.targetZone,
      spawnX: Number.isFinite(exitObj.spawnX) ? exitObj.spawnX : 260,
      spawnY: Number.isFinite(exitObj.spawnY) ? exitObj.spawnY : 540,
    };
  }

  function resolveCollisions(px, py) {
    const zone = ZONES[state.zoneId];
    const maxW = zone.edgeX ? zone.edgeX - 16 : zone.width - 28;
    let x = Math.max(28, Math.min(maxW, px));
    const minY =
      zone.interior === "lit_arena"
        ? 452
        : zone.interior === "wb_pvz"
        ? 436
        : zone.interior === "gunsmith_basement" || zone.interior === "fog_shop"
        ? 508
        : zone.interior === "anteiku_cafe"
        ? 510
        : zone.interior === "dorm_interior" || zone.interior === "army_barracks"
        ? 395
        : zone.interior === "cloud_office"
        ? 456
        : zone.interior === "tram_interior"
        ? (x > 1015 ? 344 : 272)
        : zone.exteriorType === "mytishchi_aero"
        ? 462
        : zone.exteriorType === "mytishchi_border"
        ? 475
        : zone.exteriorType === "tram_depot"
        ? 582
        : zone.exteriorType === "him_grad" || zone.exteriorType === "granitsa"
        ? 395
        : 365;
    const maxY =
      zone.interior === "wb_pvz"
        ? 695
        : zone.interior === "tram_interior"
        ? (x >= 548 && x <= 632 ? 484 : (x >= 194 && x <= 272) || (x >= 972 && x <= 1072) ? 446 : 424)
        : 682;
    if (zone.interior === "tram_interior") {
      x = Math.max(186, Math.min(1086, x));
    }
    let y = Math.max(minY, Math.min(maxY, py));

    if (zone.interior === "tram_interior") {
      const tramSolids = [
        // Upper passenger seats (walkable gaps left clear between seats)
        { left: 296, right: 374, top: 200, bottom: 312 },
        { left: 432, right: 504, top: 200, bottom: 312 },
        { left: 654, right: 716, top: 200, bottom: 312 },
        { left: 748, right: 818, top: 200, bottom: 312 },
        { left: 850, right: 922, top: 200, bottom: 312 },
        // Lower passenger seats (walkable gaps left clear between seats)
        { left: 288, right: 360, top: 382, bottom: 465 },
        { left: 424, right: 496, top: 382, bottom: 465 },
        { left: 654, right: 716, top: 382, bottom: 465 },
        { left: 746, right: 816, top: 382, bottom: 465 },
        // Front closed steel sandbox hopper ("ПЕСОК")
        { left: 852, right: 964, top: 382, bottom: 465 },
        // Driver's cab glazed partition wall (lower doorway y >= 338 stays open)
        { left: 992, right: 1022, top: 180, bottom: 338 },
        // Driver's armchair, controller pedestal upper zone & upper console
        { left: 1022, right: 1120, top: 180, bottom: 344 },
        // Front lower-right cab console box
        { left: 1074, right: 1120, top: 388, bottom: 465 },
      ];
      for (let pass = 0; pass < 2; pass++) {
        for (const box of tramSolids) {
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
        x = Math.max(186, Math.min(1086, x));
        const passMinY = x > 1015 ? 344 : 272;
        const passMaxY = x >= 548 && x <= 632 ? 484 : (x >= 194 && x <= 272) || (x >= 972 && x <= 1072) ? 446 : 424;
        y = Math.max(passMinY, Math.min(passMaxY, y));
      }
    }

    if (zone.id === "granitsa") {
      const kppBox = { left: 106, right: 394, top: 375, bottom: 438 };
      if (x > kppBox.left && x < kppBox.right && y > kppBox.top && y < kppBox.bottom) {
        const dLeft = Math.abs(x - kppBox.left);
        const dRight = Math.abs(kppBox.right - x);
        const dBot = Math.abs(kppBox.bottom - y);
        const m = Math.min(dLeft, dRight, dBot);
        if (m === dBot) y = kppBox.bottom;
        else if (m === dLeft) x = kppBox.left;
        else x = kppBox.right;
      }
      const borderDone = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isBorderDone && window.MurinoMilkQuest.isBorderDone());
      if (!borderDone && x > 438 && x < 622 && y < 432) {
        y = 432;
        if (state.myt.kppBarrierHintCd <= 0) {
          state.myt.kppBarrierHintCd = 1.6;
          state.popups.push({
            x: 520,
            y: 345,
            text: "🚧 ПОГОВОРИ С ГИГА МЫТЕЙ НА КПП (E)!",
            color: "#fbbf24",
            age: 0,
            maxAge: 1.5,
          });
        }
      }
    }

    if (zone.interior === "cloud_office") {
      for (const box of [
        { left: 938, right: 1262, top: 474, bottom: 552 },
        { left: 616, right: 704, top: 448, bottom: 472 },
      ]) {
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

    // Solid building footprint collider for wide 3-story ЖК «Отбеленный» in Chim Grad (prevents walking onto windows/facade!)
    if (zone.id === "him_grad") {
      const zhkBox = { left: 1451, right: 2269, top: 300, bottom: 454 };
      if (x > zhkBox.left && x < zhkBox.right && y > zhkBox.top && y < zhkBox.bottom) {
        const dLeft = Math.abs(x - zhkBox.left);
        const dRight = Math.abs(zhkBox.right - x);
        const dBot = Math.abs(zhkBox.bottom - y);
        const m = Math.min(dLeft, dRight, dBot);
        if (m === dBot) y = zhkBox.bottom;
        else if (m === dLeft) x = zhkBox.left;
        else x = zhkBox.right;
      }
    }

    // Solid collider for the Shower Cabin Lift in Chim Grad and Sky Office
    if (!(state.myt.lift && state.myt.lift.active)) {
      const liftBox =
        zone.id === "him_grad"
          ? { left: 2398, right: 2552, top: 486, bottom: 546 }
          : zone.interior === "cloud_office"
          ? { left: 143, right: 297, top: 486, bottom: 546 }
          : null;
      if (liftBox && x > liftBox.left && x < liftBox.right && y > liftBox.top && y < liftBox.bottom) {
        const dLeft = Math.abs(x - liftBox.left);
        const dRight = Math.abs(liftBox.right - x);
        const dTop = Math.abs(y - liftBox.top);
        const dBot = Math.abs(liftBox.bottom - y);
        const m = Math.min(dLeft, dRight, dTop, dBot);
        if (m === dBot) y = liftBox.bottom;
        else if (m === dTop) y = liftBox.top;
        else if (m === dLeft) x = liftBox.left;
        else x = liftBox.right;
      }
    }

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

    // Fog Shop counter & side slot machine colliders
    if (zone.interior === "fog_shop") {
      const boxes = [
        { left: 335, right: 625, top: 472, bottom: 525 },
        { left: 1066, right: 1205, top: 486, bottom: 534 },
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

    // Wildberries PVZ counter collider when walking freely
    if (zone.interior === "wb_pvz" && !state.wbShift.active) {
      const box = { left: 356, right: 742, top: 456, bottom: 482 };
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

    return { x, y };
  }

  function updateZoneProjectiles(dt) {
    if (!state.started || coop.spectating || state.transition.active) return;
    if (!zoneNet.online() && gameplayPaused()) return;
    const zone = ZONES[state.zoneId], p = state.player;
    const bossLocked = isBossCutsceneLocked();
    if (zoneNet.online() && state.bossLaser && !state.bossLaser.charging && !bossLocked) {
      const laser = state.bossLaser;
      zoneNet.net.laserCd = Math.max(0, zoneNet.net.laserCd - dt);
      const dx = p.x - laser.x, dy = p.y - 54 - laser.y;
      const rx = Math.cos(laser.angle), ry = Math.sin(laser.angle);
      if (dx * rx + dy * ry > 12 && Math.abs(dx * -ry + dy * rx) <= 26 && zoneNet.net.laserCd <= 0) {
        zoneNet.net.laserCd = 0.36;
        damagePlayer(laser.dmg, "ЛУЧ ЭНЕРГИИ!", "burn");
      }
    }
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
        if (g.fuse <= 0 && zoneNet.contactOnce(g)) {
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

    // Bullets update
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      if (!b || b._clear) {
        state.bullets.splice(i, 1);
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.gravity) b.vy += b.gravity * dt;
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
      if (b.age > (b.maxAge || 2.2) || b.x < 0 || b.x > zone.width || b.y < 100 || b.y > 720) {
        state.bullets.splice(i, 1);
        continue;
      }
      if (b.fromPlayer) {
        let hit = false;
        if (b.kind === "chistolov_orb") {
          if (state.zoneId === "granitsa" && state.myt.gryazny) {
            for (const gr of state.myt.gryazny) {
              if (!gr.captured && Math.hypot(b.x - gr.x, b.y - (gr.y - (gr.big ? 62 : 44))) < (gr.big ? 62 : 48)) {
                hitGryazenWithChistolov(gr, b.vx);
                hit = true;
                break;
              }
            }
          }
          if (hit) {
            if (window.MurinoEffects) window.MurinoEffects.spawnHitSparks(b.x, b.y, "#38bdf8", 14);
            state.bullets.splice(i, 1);
          }
          continue;
        }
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
        if (!hit && window.MurinoMilkQuest && window.MurinoMilkQuest.isWaveActive()) {
          const we = window.MurinoMilkQuest.getNearestWaveEnemy(b.x, b.y + 46, 58);
          if (we) {
            window.MurinoMilkQuest.hitWaveEnemy(we, b.dmg, b.vx >= 0 ? 1 : -1, b.isCrit);
            hit = true;
          }
        }
        if (hit) {
          if (b.isCrit) {
            if (window.MurinoEffects) window.MurinoEffects.spawnHitSparks(b.x, b.y, "#fbbf24", 12);
            state.popups.push({
              x: b.x + (Math.random() - 0.5) * 18,
              y: b.y - 42,
              text: `💥 КРИТ! -${b.dmg.toFixed(1)}`,
              color: "#fbbf24",
              age: 0,
              maxAge: 0.72,
            });
          }
          state.bullets.splice(i, 1);
        }
      } else if (!b.remoteFriendly) {
        // Enemy projectile hits player
        if (Math.hypot(b.x - p.x, b.y - (p.y - 60)) < (b.canKey ? 38 : 34) && zoneNet.contactOnce(b)) {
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
            damagePlayer(
              b.dmg,
              b.canKey
                ? "🥤 БАНКА LIT!"
                : b.kind === "seed_shell"
                ? "🌻 ШЕЛУХА!"
                : b.kind === "babka_stone"
                ? "🪨 КАМЕНЬ!"
                : "ПУЛЯ!",
              b.canKey ? "hit" : "bullet"
            );
          }
          state.bullets.splice(i, 1);
        }
      }
    }
    if (state.bullets.some((bul) => bul._clear)) {
      state.bullets = state.bullets.filter((bul) => !bul._clear);
    }

  }

  function zoneEnemyBullet(bullet) {
    if (zoneNet.online() && !bullet.personal) {
      bullet.netId = `${state.zoneId}:projectile:${zoneNet.makeId()}`;
      coopSend({ type: "enemy_projectile", epoch: zoneNet.net.epoch, projectile: bullet });
    }
    state.bullets.push(bullet);
  }

  function zoneMelee(x, y, radius, dmg, label) {
    if (zoneNet.online()) coopSend({ type: "enemy_attack", epoch: zoneNet.net.epoch, x, y, radius, dmg, label });
    else damagePlayer(dmg, label);
  }

  function gameplayPaused() {
    return state.dead || state.paused || state.wizardOpen || state.teleportOpen || state.tajikOpen || state.wbOpen || state.invOpen || state.range.open || state.casino.open || state.myt.dialogOpen || (window.MurinoMilkQuest && window.MurinoMilkQuest.isOverlayOpen());
  }

  function simulateZoneEnemies(dt) {
    if (!zoneNet.online() && gameplayPaused()) return;
    if (!state.started || coop.spectating || state.transition.active) return;
    const authority = zoneNet.isHost();
    if (!authority && !ZONES[state.zoneId].guys.some((g) => g.personal)) return;
    const zone = ZONES[state.zoneId];
    const p = state.player;
    const bossLocked = isBossCutsceneLocked();
    // Respawn Litvin automatically when 60s cooldown finishes
    if (authority && state.zoneId === "lit_arena" && !state.litBoss && !state.transition.active && Date.now() >= state.litBossRespawnAt) {
      spawnLitBoss("lit_arena");
    }
    if (authority && state.litBoss && state.litBoss.stage === "pending_cam" && !state.transition.active) {
      state.litBoss.stage = "cam_player";
      state.litBoss.stageTimer = 0;
    }
    // King Lit Energy Boss AI (Cutscene -> Phase 1 -> 700 HP Vibe Phase 2)
    if (authority && state.litBoss) {
      const boss = state.litBoss;
      const p = zoneNet.online() ? zoneNet.nearest(boss) : state.player;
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
        if (boss.koTimer <= 0 && boss.hp <= 0) {
          state.litBoss = null;
        }
      } else if (boss.hp <= 0) {
        state.litBoss = null;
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
          const maxWait = Number.isFinite(litvinVibeEl.duration) && litvinVibeEl.duration > 1
            ? litvinVibeEl.duration + 0.6
            : 9.0;
          if (litvinVibeEl.ended || boss.stageTimer >= maxWait) {
            litvinVibeEl.onended = null;
            litvinVibePlaying = false;
            syncLitvinAudioVolume();
            boss.stage = "fight";
            boss.attackCooldown = 0.85;
            updateBossHUD();
          }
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
            zoneMelee(boss.x, boss.y, 78, isP2 ? 14 : 11, "КОРОЛЬ LIT ENERGY!");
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
                zoneEnemyBullet({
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
                zoneEnemyBullet({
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
                      if (!zoneNet.online()) damagePlayer(lz.dmg, "⚡ ЛУЧ ЭНЕРГИИ!");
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
    // Babkas update (with natural entrance emergence animation & ranged abilities!)
    if (authority) for (const bench of zone.benches) {
      for (const b of bench.occupants) {
        if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
        if (b.shakeTimer > 0) b.shakeTimer = Math.max(0, b.shakeTimer - dt);
        if (b.bubbleTimer > 0) b.bubbleTimer = Math.max(0, b.bubbleTimer - dt);
        if (b.aggroTimer > 0) b.aggroTimer = Math.max(0, b.aggroTimer - dt);
        if (b.abilityCd > 0) b.abilityCd = Math.max(0, b.abilityCd - dt);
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
        } else if (b.hp > 0 && b.walkState === "seated" && (b.bType === 1 || b.bType === 2)) {
          const bPos = getBabkaPos(b, bench);
          const targetP = zoneNet.online() ? zoneNet.nearest({ x: bPos.x, y: bPos.y }) : state.player;
          const distP = Math.hypot(targetP.x - bPos.x, targetP.y - bPos.y);
          const triggerOk = b.aggroTimer > 0
            ? distP < 480
            : (distP < 340 && (state.zoneId !== "yard1" || targetP.x > 260 || targetP.isMoving));
          if (!state.dead && !state.transition.active && (b.abilityCd || 0) <= 0 && triggerOk) {
            const bx = bPos.x;
            const by = bPos.y - 54;
            if (b.bType === 1) {
              const baseAng = Math.atan2((targetP.y - 52) - by, targetP.x - bx);
              for (const spread of [-0.14, 0, 0.14]) {
                const ang = baseAng + spread;
                zoneEnemyBullet({
                  fromPlayer: false,
                  kind: "seed_shell",
                  x: bx,
                  y: by,
                  vx: Math.cos(ang) * 365,
                  vy: Math.sin(ang) * 365,
                  dmg: 4,
                  spin: 12,
                  rot: ang,
                  maxAge: 1.8,
                  color: "#e2e8f0",
                  age: 0,
                });
              }
              b.abilityCd = 3.2 + Math.random() * 1.0;
              b.bubbleText = "ТЬФУ! СЕМЕЧКИ!";
              b.bubbleTimer = 1.2;
              if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol * 0.8);
            } else {
              const gAcc = 280;
              const flightT = Math.max(0.42, Math.min(0.82, distP / 430));
              const vx = (targetP.x - bx) / flightT;
              const vy = ((targetP.y - 52) - by - 0.5 * gAcc * flightT * flightT) / flightT;
              zoneEnemyBullet({
                fromPlayer: false,
                kind: "babka_stone",
                x: bx,
                y: by,
                vx,
                vy,
                gravity: gAcc,
                dmg: 9,
                spin: 9.5,
                rot: 0,
                maxAge: 2.0,
                color: "#94a3b8",
                age: 0,
              });
              b.abilityCd = 4.4 + Math.random() * 1.2;
              b.bubbleText = "ПОЛУЧАЙ КАМНЕМ!";
              b.bubbleTimer = 1.3;
            }
          }
        }
      }
    }

    // 3 Guys update (Priora squad leashed strictly to Priora vicinity in shops_plaza, or WB raid)
    const isPrioraGuardZone = state.zoneId === "shops_plaza" && Boolean(zone.priora);
    const prioraX = isPrioraGuardZone ? zone.priora.x : 0;
    const guardMinX = prioraX - 380;
    const guardMaxX = prioraX + 380;
    const anyGuyAggro = zone.guys.some((gg) => gg.aggro && gg.hp > 0);
    for (const g of zone.guys) {
      if (!authority && !g.personal) continue;
      const p = zoneNet.online() && !g.personal ? zoneNet.nearest(g) : state.player;
      const leashHere = isPrioraGuardZone && !g.personal;
      const playerNearPriora = !leashHere || Math.abs(p.x - prioraX) <= 440;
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
        if (state.zoneId !== "wb_pvz") {
          g.respawnTimer = Math.max(0, g.respawnTimer - dt);
          if (g.respawnTimer <= 0) {
            g.hp = g.maxHp;
            g.x = g.homeX;
            g.y = g.homeY;
            g.koAngle = 0;
            g.aggro = false;
            g.shootTimer = 1.0 + g.idx * 0.5;
          }
        }
      } else if (!state.transition.active) {
        const dx = p.x - g.x;
        const dy = p.y - g.y;
        const distToP = Math.hypot(dx, dy);
        const curHelmet = zoneNet.online() && !g.personal ? p.helmet : state.inv.helmet;

        if (leashHere && (!playerNearPriora || curHelmet === "papakha")) {
          g.aggro = false;
          const hdx = g.homeX - g.x;
          const hdy = g.homeY - g.y;
          const hdist = Math.hypot(hdx, hdy);
          if (hdist > 4) {
            g.x += (hdx / hdist) * 145 * dt;
            g.y += (hdy / hdist) * 145 * dt;
          }
        } else if (!g.aggro && curHelmet !== "papakha" && playerNearPriora && (distToP < (leashHere ? 460 : 560) || anyGuyAggro)) {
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
            const minX = leashHere ? guardMinX : 40;
            const maxX = leashHere ? guardMaxX : zone.width - 40;
            const minY = leashHere ? 405 : 380;
            const maxY = leashHere ? 565 : 675;
            g.x = Math.max(minX, Math.min(maxX, g.x + (dx / distToP) * spd * dt));
            g.y = Math.max(minY, Math.min(maxY, g.y + (dy / distToP) * spd * dt));
          }

          if (g.weapon === "hammer") {
            if (distToP <= 56 && g.meleeCooldown <= 0) {
              g.meleeCooldown = 1.15;
              if (g.personal) damagePlayer(12, "МОЛОТКОМ!"); else zoneMelee(g.x, g.y, 56, 12, "МОЛОТКОМ!");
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

              zoneEnemyBullet({
                personal: Boolean(g.personal),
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

    // Stray Dog AI
    const dog = state.dog;
    if (authority && dog) {
      const p = zoneNet.online() ? zoneNet.nearest(dog) : state.player;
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
            zoneMelee(dog.x, dog.y, 46, 20, "КУСЬ!");
          }
        }
      }
    }

  }

  function completeZoneSwap(tr) {
    tr.phase = "in";
    const newZone = ZONES[tr.targetZone] || ZONES.yard1;
    const prevZoneId = state.zoneId;
    const prevX = state.player.x;
    state.zoneId = newZone.id;
    state.player.x = Number.isFinite(tr.spawnX) ? tr.spawnX : 260;
    state.player.y = Number.isFinite(tr.spawnY) ? tr.spawnY : 540;
    state.camZoom = 1;
    state.camFocusX = CANVAS_W * 0.5;
    state.camFocusY = CANVAS_H * 0.5;
    state.camLookY = 0;
    if (state.myt && state.myt.lift) state.myt.lift.active = false;
    state.myt.dialogOpen = false;
    state.myt.activeDialogNpc = null;
    if (window.MurinoMilkQuest && window.MurinoMilkQuest.stopCameraPan) {
      try { window.MurinoMilkQuest.stopCameraPan(); } catch (err) { console.error("Transition enter error:", err); }
    }
    state.bills = [];
    state.puddleSlowTimer = 0;
    state.weaponDrops = [];
    state.bullets = [];
    state.popups = [];
    state.punchRings = [];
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
        if (!state.parkedPriora) {
          state.parkedPriora = { zoneId: state.zoneId, x: state.player.x, y: state.player.y, facingX: 1 };
        }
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
    try { showZoneBanner(newZone.name); } catch (err) { console.error("Transition enter error:", err); }
    try { resetZoneNpcs(state.zoneId); } catch (err) { console.error("Transition enter error:", err); }
    try { spawnZoneDog(state.zoneId); } catch (err) { console.error("Transition enter error:", err); }
    if (state.zoneId === "shops_plaza") {
      try { startPrioraMusicRandom(); } catch (err) { console.error("Transition enter error:", err); }
    }
    try { syncMurinoTheme(); } catch (err) { console.error("Transition enter error:", err); }
    if (window.MurinoMilkQuest && window.MurinoMilkQuest.onEnterZone) {
      try { window.MurinoMilkQuest.onEnterZone(state.zoneId); } catch (err) { console.error("Transition enter error:", err); }
    }
  }

  function update(dt) {
    if (coop.spectating) return;
    const zone = ZONES[state.zoneId] || ZONES.yard1;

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

    if (window.MurinoTramRoute) {
      window.MurinoTramRoute.syncLaunchButton();
      window.MurinoTramRoute.updateDepotCloud(dt);
    }

    if (!state.started || state.dead || state.paused) return;

    // Fade-to-black zone transition MUST always progress BEFORE any NPC/camera/modal checks
    if (state.transition.active) {
      const tr = state.transition;
      tr.elapsed = (tr.elapsed || 0) + dt;
      if (tr.phase === "out") {
        tr.alpha = Math.min(1, tr.alpha + dt * 3.4);
        if (tr.alpha >= 1) {
          completeZoneSwap(tr);
        }
      } else {
        tr.alpha = Math.max(0, tr.alpha - dt * 3.4);
        if (tr.alpha <= 0) {
          tr.active = false;
          try { syncMurinoTheme(); } catch (_) {}
        }
      }
      if (tr.elapsed > 2.0) {
        if (tr.phase === "out") completeZoneSwap(tr);
        tr.alpha = 0;
        tr.active = false;
      }
    }

    if (state.myt.dialogOpen && mytDialogOverlay && mytDialogOverlay.classList.contains("hidden")) {
      state.myt.dialogOpen = false;
      state.myt.activeDialogNpc = null;
    }
    try { updateNpcVis(dt); } catch (err) { console.error("updateNpcVis error:", err); }
    if (window.MurinoMilkQuest) {
      window.MurinoMilkQuest.updateCameraPan(dt);
      const camOv = window.MurinoMilkQuest.getCameraOverride();
      if (camOv) {
        const tX = Math.max(0, Math.min(zone.width - CANVAS_W, camOv.x - CANVAS_W * 0.5));
        state.cameraX += (tX - state.cameraX) * Math.min(1, dt * 4.5);
        state.camZoom += (camOv.zoom - state.camZoom) * Math.min(1, dt * 3.8);
        state.camFocusX += (camOv.x - state.camFocusX) * Math.min(1, dt * 4.2);
        state.camFocusY += (camOv.y - state.camFocusY) * Math.min(1, dt * 4.2);
      }
    }

    if (state.wizardOpen || state.teleportOpen || state.tajikOpen || state.wbOpen || state.invOpen || state.range.open || state.casino.open || state.myt.dialogOpen || (window.MurinoMilkQuest && window.MurinoMilkQuest.isOverlayOpen())) return;

    const p = state.player;
    if (state.myt.lift && state.myt.lift.active) {
      const lf = state.myt.lift;
      const cabX = lf.goingUp ? 2475 : 220;
      const cabY = 514;
      p.x += (cabX - p.x) * Math.min(1, dt * 18);
      p.y = cabY;
      p.isMoving = false;
      if (!lf.transitionStarted && !state.transition.active) {
        lf.timer -= dt;
        if (lf.timer <= 0) {
          lf.transitionStarted = true;
          startTransition({ targetZone: lf.targetZone, spawnX: lf.spawnX, spawnY: lf.spawnY });
        }
      }
    }
    if (state.zoneId === "wb_pvz" && !state.wb.introSeen && !state.transition.active) {
      openWbChupapDialog(true);
    }
    const bossLocked = isBossCutsceneLocked() || (state.wbShift.active && !state.wbShift.raidActive) || Boolean(state.myt.lift && state.myt.lift.active);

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
    if (state.nauseaTimer > 0) state.nauseaTimer = Math.max(0, state.nauseaTimer - dt);

    const mag = Math.hypot(mx, my);
    if (mag > 0.05 && !state.transition.active && !bossLocked) {
      const clampedMag = Math.min(1, mag);
      const nx = (mx / mag) * clampedMag;
      const ny = (my / mag) * clampedMag;
      const puddleMeta = state.puddleSlowTimer > 0 && window.MurinoEffects
        ? window.MurinoEffects.getFlavorMeta(state.puddleFlavor)
        : null;
      const slowMul = puddleMeta ? puddleMeta.slowMul : (state.puddleSlowTimer > 0 ? 0.6 : 1.0);
      const nauseaMul = state.nauseaTimer > 0 ? 0.88 : 1.0;
      const buffMul = state.drinkBuffTimer > 0 ? 1.28 : 1.0;
      const spd = (state.drivingPriora ? 510 : p.speed * buffMul * nauseaMul) * slowMul;
      p.vx = nx * spd;
      p.vy = ny * spd;
      p.facingX = nx;
      p.facingY = ny;
      p.isMoving = true;
      p.walkTime += dt;
      if (!state.drivingPriora && window.MurinoAudio) {
        const surf =
          zone.interior === "lit_arena" || zone.interior === "tram_interior"
            ? "metal"
            : zone.interior === "eblan_shop" || zone.interior === "dorm_interior" || zone.interior === "gunsmith_basement" || zone.interior === "fog_shop"
            ? "tile"
            : zone.interior === "apartment" || zone.interior === "army_barracks" || zone.interior === "anteiku_cafe"
            ? "wood"
            : zone.interior === "entrance" || zone.exteriorType === "mytishchi_border" || zone.exteriorType === "tram_depot"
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
        !zone.interior && zone.exteriorType !== "mytishchi_aero" && zone.exteriorType !== "him_grad" && zone.exteriorType !== "granitsa" && !state.dead && !state.transition.active,
        zone.fogDensity,
        state.paused,
        settings.sfxVol
      );
      window.MurinoAudio.updateShopAmbience(
        audioCtx,
        (zone.interior === "eblan_shop" || zone.interior === "fog_shop") && !state.dead && !state.transition.active,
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
    updateMytishchiWorld(dt);
    if ((p.weapon === "pm" || p.weapon === "ak" || p.weapon === "chistolov") && p.ammo > 0) {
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
    const getDoorNpcId = (d) => {
      if (!d) return null;
      if (d.action === "talk_lifeguard") return "lifeguard_myt";
      if (d.action === "talk_big_myt") return "big_myt";
      if (d.action === "talk_cloud_entity") return "cloud_entity";
      if (d.action === "talk_moydodyr") return "moydodyr";
      if (d.action === "talk_border_mytya") return "border_mytya";
      if (d.action === "talk_artur") return "artur";
      if (d.action === "talk_giga_myt") return "giga_myt";
      if (d.action === "talk_giga_border") return "giga_kpp_border";
      if (d.action === "talk_giga_depot") return "giga_kpp_depot";
      if (d.action === "talk_merchant") return d.merchantId || "rustam";
      return null;
    };
    const resolveDoorPrompt = (d) => {
      if (!d) return d;
      if (d.action === "use_human_carwash") {
        if (state.myt.carwashTimer > 0) {
          return { ...d, label: `АВТОМОЙКА ДЛЯ ЛЮДЕЙ: МОЕТСЯ (${Math.ceil(state.myt.carwashTimer)}с)` };
        }
        if (state.myt.carwashCd > 0) {
          return { ...d, label: `АВТОМОЙКА ПЕРЕЗАРЯДКА (${Math.ceil(state.myt.carwashCd)}с)` };
        }
      } else if (d.action === "activate_foam_station" && state.myt.foamBurstTimer > 0) {
        return { ...d, label: `ПЕНОГЕНЕРАТОР АКТИВЕН (${Math.ceil(state.myt.foamBurstTimer)}с)` };
      }
      return d;
    };
    state.nearDoor = null;
    if (!state.transition.active && !state.wbShift.active) {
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
      } else if (zone.chupap && !state.wbShift.active && isNpcInteractive("chupap") && (Math.hypot(p.x - zone.chupap.x, p.y - zone.chupap.y) < 235 || (p.x < 785 && p.y > 430))) {
        state.nearDoor = { x: zone.chupap.x, y: zone.chupap.y, label: "ПОГОВОРИТЬ С ЧЮПЕПОМ", action: "talk_chupap" };
      } else if (zone.tajik && isNpcInteractive("rustam") && Math.hypot(p.x - zone.tajik.x, p.y - zone.tajik.y) < 165) {
        state.nearDoor = { x: zone.tajik.x, y: zone.tajik.y, label: "ПОГОВОРИТЬ С ТАДЖИКОМ", action: "talk_tajik" };
      } else if (state.zoneId === "lit_arena" && state.litBossDefeated && (!state.litBoss || state.litBoss.hp <= 0) && isNpcInteractive("litvin") && Math.hypot(p.x - 1960, p.y - 530) < 130) {
        state.nearDoor = {
          x: 1960,
          y: 530,
          label: "КУПИТЬ LIT ENERGY У ЛИТВИНА",
          action: "talk_merchant",
          merchantId: "litvin",
        };
      } else if (zone.merchants && zone.merchants.some((m) => isNpcInteractive(m.id) && Math.hypot(p.x - m.x, p.y - m.y) < 120)) {
        const hitM = zone.merchants
          .filter((m) => isNpcInteractive(m.id))
          .reduce((best, m) =>
            Math.hypot(p.x - m.x, p.y - m.y) < Math.hypot(p.x - best.x, p.y - best.y) ? m : best
          );
        state.nearDoor = {
          x: hitM.x,
          y: hitM.y,
          label: hitM.label,
          action: "talk_merchant",
          merchantId: hitM.id,
        };
      } else if (zone.merchant && isNpcInteractive(zone.merchant.id) && Math.hypot(p.x - zone.merchant.x, p.y - zone.merchant.y) < 130) {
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
      } else if (zone.wizard && isNpcInteractive("wizard") && Math.hypot(p.x - zone.wizard.x, p.y - (zone.wizard.y + 18)) < 105) {
        state.nearDoor = { x: zone.wizard.x, y: zone.wizard.y, label: "ПОГОВОРИТЬ С ДЕДОМ", action: "talk_wizard" };
      } else if (zone.id === "him_grad") {
        let laundryDoor = null;
        let bestDoorDist = 105;
        if (zone.doors && zone.doors.length > 0) {
          for (const d of zone.doors) {
            const npcId = getDoorNpcId(d);
            if (npcId && !isNpcInteractive(npcId)) continue;
            const dist = Math.hypot(p.x - d.x, p.y - d.y);
            if (dist < bestDoorDist) {
              bestDoorDist = dist;
              if (d.action === "use_laundry_tub") {
                const tub = state.myt.tubs[d.tubIdx];
                let tubLabel = d.label;
                if (tub && tub.done) {
                  const rew = (tub.occupant && tub.occupant.reward) || 20;
                  tubLabel = `ВАННА №${d.tubIdx + 1}: ПОЛУЧИТЬ +${rew} $F`;
                } else if (tub && tub.washing) {
                  tubLabel = `ВАННА №${d.tubIdx + 1}: МОЕТСЯ (${Math.ceil(tub.timer)}с)`;
                } else {
                  tubLabel = `ВАННА №${d.tubIdx + 1}: ПОЛОЖИТЬ ГРЯЗНЮ (${state.myt.capturedGryazny.length}/${MAX_CHISTOLOV_CAP})`;
                }
                laundryDoor = { ...d, label: tubLabel };
              } else {
                laundryDoor = resolveDoorPrompt(d);
              }
            }
          }
        }
        const da = Math.hypot(p.x - state.myt.artur.x, p.y - state.myt.artur.y);
        const dg = Math.hypot(p.x - state.myt.giga.x, p.y - state.myt.giga.y);
        if (laundryDoor) {
          state.nearDoor = laundryDoor;
        } else if (isNpcInteractive("artur") && da < 115) {
          state.nearDoor = { x: state.myt.artur.x, y: state.myt.artur.y, label: "АРТУР (ПОЗДОРОВАТЬСЯ)", action: "talk_artur" };
        } else if (isNpcInteractive("giga_myt") && dg < 120) {
          state.nearDoor = { x: state.myt.giga.x, y: state.myt.giga.y, label: "ГИГА МЫТЯ • ОХРАННИК ЧИСТОЙ ЗОНЫ", action: "talk_giga_myt" };
        }
      }
      if (!state.nearDoor && state.zoneId === "yard1" && window.MurinoMilkQuest && window.MurinoMilkQuest.isQuestActive() && !window.MurinoMilkQuest.getState().parts.sandbox && !window.MurinoMilkQuest.isWaveActive()) {
        if (Math.hypot(p.x - 1615, p.y - 434) < 110) {
          state.nearDoor = { x: 1615, y: 434, label: "ЗЕЛЁНЫЙ ЯЩИК С ПЕСКОМ", action: "inspect_sandbox" };
        }
      }
      if (!state.nearDoor && zone.doors && zone.doors.length > 0) {
        for (const d of zone.doors) {
          if (d.requiresBoss && !state.litBossDefeated) continue;
          if (d.requiresGigaBorder && (!window.MurinoMilkQuest || !window.MurinoMilkQuest.isBorderDone || !window.MurinoMilkQuest.isBorderDone())) continue;
          if (d.action === "talk_giga_border") {
            const bDone = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isBorderDone && window.MurinoMilkQuest.isBorderDone());
            const briefed = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isDepotBriefed && window.MurinoMilkQuest.isDepotBriefed());
            if (bDone && !briefed) continue;
          }
          if (d.action === "talk_giga_depot") {
            const briefed = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isDepotBriefed && window.MurinoMilkQuest.isDepotBriefed());
            if (briefed) continue;
          }
          if (d.requiresMilkQuest) {
            const mqApi = window.MurinoMilkQuest;
            if (!mqApi || !mqApi.isQuestActive()) continue;
            const mqSt = mqApi.getState();
            if (d.action === "talk_fog_host" && mqSt.parts.pantograph) continue;
            if (d.action === "inspect_controller_door" && mqSt.parts.controller) continue;
          }
          const npcId = getDoorNpcId(d);
          if (npcId && !isNpcInteractive(npcId)) continue;
          if (Math.hypot(p.x - d.x, p.y - d.y) < 105) {
            state.nearDoor = resolveDoorPrompt(d);
            break;
          }
        }
      }
      if (!state.nearDoor && (state.zoneId === "tram_depot" || state.zoneId === "tram_interior") && window.MurinoMilkQuest && window.MurinoMilkQuest.getTramSlots) {
        const slots = window.MurinoMilkQuest.getTramSlots(state.zoneId);
        let bestDist = 112;
        for (const s of slots) {
          if (window.MurinoMilkQuest.isPartInstalled && window.MurinoMilkQuest.isPartInstalled(s.id)) continue;
          const dist = Math.hypot(p.x - (s.interactX ?? s.x), p.y - (s.interactY ?? s.y));
          if (dist < bestDist) {
            bestDist = dist;
            const owned = window.MurinoMilkQuest.isPartOwned && window.MurinoMilkQuest.isPartOwned(s.id);
            state.nearDoor = {
              x: s.x,
              y: s.y,
              partId: s.id,
              action: "install_tram_part",
              label: owned ? `УСТАНОВИТЬ: ${s.shortName.toUpperCase()}` : `НУЖНО: ${s.shortName.toUpperCase()}`,
            };
          }
        }
      }
      if (!state.nearDoor && state.myt.pickups) {
        for (const pk of state.myt.pickups) {
          if (!pk.collected && pk.zone === state.zoneId && Math.hypot(p.x - pk.x, p.y - pk.y) < 92) {
            state.nearDoor = { x: pk.x, y: pk.y, label: "ВЗЯТЬ КАПСУЛУ ДЛЯ СТИРКИ", action: "pickup_capsule", pickupRef: pk };
            break;
          }
        }
      }
      if (!state.nearDoor && zone.entrances && zone.entrances.length > 0) {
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
            : state.nearDoor.action === "talk_chupap"
            ? "📦"
            : state.nearDoor.action === "talk_merchant"
            ? state.nearDoor.merchantId === "prapor"
              ? "🪖"
              : state.nearDoor.merchantId === "gunsmith"
              ? "🔫"
              : state.nearDoor.merchantId === "adam"
              ? "🏅"
              : state.nearDoor.merchantId === "tom"
              ? "🍫"
              : state.nearDoor.merchantId === "flug"
              ? "☕"
              : state.nearDoor.merchantId === "litvin"
              ? "⚡"
              : state.nearDoor.merchantId === "bar_myt"
              ? "🍹"
              : "🍜"
            : state.nearDoor.action === "talk_moydodyr"
            ? "🧼"
            : state.nearDoor.action === "use_laundry_tub"
            ? "🛁"
            : state.nearDoor.action === "talk_border_mytya"
            ? "😷"
            : state.nearDoor.action === "talk_lifeguard"
            ? "🚨"
            : state.nearDoor.action === "activate_foam_station"
            ? "✨"
            : state.nearDoor.action === "use_human_carwash" ||
              state.nearDoor.action === "enter_cloud_office" ||
              state.nearDoor.action === "exit_cloud_office"
            ? "🚿"
            : state.nearDoor.action === "talk_cloud_entity"
            ? "☁️"
            : state.nearDoor.action === "talk_fog_host"
            ? "🔨"
            : state.nearDoor.action === "inspect_controller_door"
            ? "🚪"
            : state.nearDoor.action === "inspect_sandbox"
            ? "📦"
            : state.nearDoor.action === "toggle_myt_boombox"
            ? "📻"
            : state.nearDoor.action === "pickup_capsule"
            ? "🫧"
            : state.nearDoor.action === "talk_big_myt" ||
              state.nearDoor.action === "talk_artur" ||
              state.nearDoor.action === "talk_giga_myt" ||
              state.nearDoor.action === "talk_giga_border" ||
              state.nearDoor.action === "talk_giga_depot"
            ? "💬"
            : state.nearDoor.action === "install_tram_part"
            ? "🔧"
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
    if (zoneNet.isHost()) for (let bi = state.bratvaSummons.length - 1; bi >= 0; bi--) {
      const b = state.bratvaSummons[bi];
      const p = b.ownerId && b.ownerId !== coop.id ? (coop.remotes.get(b.ownerId) || state.player) : state.player;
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
      if (window.MurinoMilkQuest && window.MurinoMilkQuest.isWaveActive()) {
        const we = window.MurinoMilkQuest.getNearestWaveEnemy(b.x, b.y, targetDist);
        if (we) {
          targetDist = Math.hypot(we.x - b.x, we.y - b.y);
          target = { kind: "milk_wave", ref: we, x: we.x, y: we.y };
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
          zoneNet.net.attackOwner = b.ownerId;
          if (target.kind === "guy") damageGuy(target.ref, 3, kdir);
          else if (target.kind === "boss") damageLitBoss(3, kdir);
          else if (target.kind === "dog") damageDog(target.ref, 3, kdir, dy >= 0 ? 1 : -1);
          else if (target.kind === "milk_wave" && window.MurinoMilkQuest) window.MurinoMilkQuest.hitWaveEnemy(target.ref, 3, kdir);
          else if (target.kind === "babka") damageBabka(target.ref, target.bench, 3, kdir);
          zoneNet.net.attackOwner = null;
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
    if (window.MurinoMilkQuest) window.MurinoMilkQuest.updateSandboxWaves(dt);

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
    const camOv2 = window.MurinoMilkQuest ? window.MurinoMilkQuest.getCameraOverride() : null;
    if (camOv2) {
      targetCamX = Math.max(0, Math.min(zone.width - CANVAS_W, camOv2.x - CANVAS_W * 0.5));
      targetZoom = camOv2.zoom;
      targetFocusX = camOv2.x;
      targetFocusY = camOv2.y;
    } else if (state.litBoss && state.zoneId === "lit_arena" && state.litBoss.hp > 0) {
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

    let targetLookY = 0;
    const modalBlocked =
      state.wizardOpen ||
      state.teleportOpen ||
      state.tajikOpen ||
      state.wbOpen ||
      state.invOpen ||
      state.range.open ||
      state.casino.open ||
      state.myt.dialogOpen ||
      state.transition.active ||
      Boolean(state.myt.lift && state.myt.lift.active) ||
      (window.MurinoMilkQuest && window.MurinoMilkQuest.isOverlayOpen && window.MurinoMilkQuest.isOverlayOpen());
    if (state.zoneId === "him_grad" && state.pointerActive && !modalBlocked && coop.pointerY < 290) {
      const upRatio = Math.max(0, Math.min(1, (290 - coop.pointerY) / 245));
      const eased = upRatio * upRatio * (3 - 2 * upRatio);
      const distZhk = Math.abs(p.x - 1860);
      const zhkProx = distZhk <= 900 ? 1 : Math.max(0, 1 - (distZhk - 900) / 450);
      const maxLook = 130 + zhkProx * 195;
      targetLookY = eased * maxLook;
    }
    state.camLookY += (targetLookY - state.camLookY) * Math.min(1, dt * 6.0);

    if (!state.transition.active) {
      if (
        state.zoneId === "granitsa" &&
        window.MurinoMilkQuest &&
        window.MurinoMilkQuest.isBorderDone &&
        window.MurinoMilkQuest.isBorderDone() &&
        p.x >= 465 &&
        p.x <= 595 &&
        p.y <= 406
      ) {
        startTransition({ targetZone: "tram_depot", spawnX: 145, spawnY: 615, doorSound: "metal" });
      }
      for (const ex of zone.exits) {
        if (ex.requiresBoss && !state.litBossDefeated) continue;
        if (ex.requiresGigaBorder && (!window.MurinoMilkQuest || !window.MurinoMilkQuest.isBorderDone || !window.MurinoMilkQuest.isBorderDone())) continue;
        if (p.x >= ex.x && p.x <= ex.x + ex.w && p.y >= ex.y && p.y <= ex.y + ex.h) {
          startTransition(ex);
          break;
        }
      }
    }

    // Weapon drops pickup (permanent AK/PM + ammo, or Hammer!)
    for (let i = state.weaponDrops.length - 1; i >= 0; i--) {
      const wd = state.weaponDrops[i];
      wd.age += dt;
      if (Math.hypot(p.x - wd.x, p.y - wd.y) < 46) {
        if (wd.rewardId) { zoneNet.collectLoot(wd); state.weaponDrops.splice(i, 1); continue; }
        if (wd.type === "ak") {
          if (!state.inv.items.some((it) => it.id === "weapon_ak")) {
            addInvItem({ id: "weapon_ak", name: "Автомат Калашникова", emoji: "🔫", img: "assets/gun_ak.png", weaponType: "ak", stackable: false, qty: 1 });
          }
          state.inv.ammoAk = (state.inv.ammoAk || 0) + 20;
          p.weapon = "ak";
          p.ammo = state.inv.ammoAk;
          saveInv();
        } else if (wd.type === "pm") {
          if (!state.inv.items.some((it) => it.id === "weapon_pm")) {
            addInvItem({ id: "weapon_pm", name: "Пистолет Макарова", emoji: "🔫", img: "assets/gun_pm.png", weaponType: "pm", stackable: false, qty: 1 });
          }
          state.inv.ammoPm = (state.inv.ammoPm || 0) + 20;
          p.weapon = "pm";
          p.ammo = state.inv.ammoPm;
          saveInv();
        } else {
          p.weapon = wd.type;
          p.ammo = 20;
        }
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
          if (c.rewardId) { zoneNet.collectBill(c); sfxBillPickup(); continue; }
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
    updateWbShift(dt);
    if (window.MurinoEffects) window.MurinoEffects.update(dt);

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
    } else if (zone.interior === "fog_shop") {
      if (sprites.fogInterior.complete && sprites.fogInterior.naturalWidth > 0) {
        ctx.drawImage(sprites.fogInterior, -camX, 0, 1440, CANVAS_H);
      } else {
        ctx.fillStyle = "#181014";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
      ctx.fillRect(44 - camX, 248, 116, 22);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(44 - camX, 248, 116, 22);
      ctx.fillStyle = "#fecaca";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("НА УЛИЦУ (E)", 102 - camX, 263);
      ctx.restore();
      const fogAlpha = getNpcAlpha("fog_host");
      if (sprites.fogSuit.complete && sprites.fogSuit.naturalWidth > 0 && fogAlpha > 0.01) {
        const fx = 480 - camX;
        const fh = 96;
        const fw = (sprites.fogSuit.naturalWidth / sprites.fogSuit.naturalHeight) * fh;
        ctx.save();
        ctx.globalAlpha *= fogAlpha;
        ctx.beginPath();
        ctx.rect(0, 0, CANVAS_W, 389);
        ctx.clip();
        ctx.drawImage(sprites.fogSuit, fx - fw / 2, 294, fw, fh);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= fogAlpha;
        ctx.fillStyle = "rgba(18, 10, 14, 0.92)";
        ctx.fillRect(fx - 76, 266, 152, 20);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(fx - 76, 266, 152, 20);
        ctx.fillStyle = "#fecaca";
        ctx.font = "bold 11px Courier New";
        ctx.textAlign = "center";
        const fogQuestOn = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isQuestActive() && !window.MurinoMilkQuest.getState().parts.pantograph);
        ctx.fillText(fogQuestOn ? "ФОГ • АУКЦИОН (E)" : "ФОГ • ХОЗЯИН", fx, 280);
        ctx.restore();
      }
    } else if (zone.interior === "wb_pvz") {
      if (sprites.wbInterior.complete && sprites.wbInterior.naturalWidth > 0) {
        ctx.drawImage(sprites.wbInterior, 0, 0, CANVAS_W, CANVAS_H);
      } else {
        ctx.fillStyle = "#581c87";
        ctx.fillRect(0, 0, CANVAS_W, 330);
        ctx.fillStyle = "#475569";
        ctx.fillRect(0, 330, CANVAS_W, CANVAS_H - 330);
      }
    } else if (zone.interior === "lit_arena") {
      if (window.MurinoEffects) {
        window.MurinoEffects.drawLitFactoryBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state);
      } else if (sprites.litArenaBg.complete && sprites.litArenaBg.naturalWidth > 0) {
        ctx.drawImage(sprites.litArenaBg, 0, 0, CANVAS_W, CANVAS_H);
      }
      if (state.litBossDefeated && (!state.litBoss || state.litBoss.hp <= 0)) {
        const lAlpha = getNpcAlpha("litvin");
        const lx = 1960 - camX;
        const ly = 530;
        if (lAlpha > 0.01 && lx > -160 && lx < CANVAS_W + 160) {
          ctx.save();
          ctx.globalAlpha *= lAlpha;
          ctx.fillStyle = "rgba(0,0,0,0.4)";
          ctx.beginPath();
          ctx.ellipse(lx, ly + 4, 42, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sprites.litvinP1.complete && sprites.litvinP1.naturalWidth > 0) {
            const lh = 175;
            const lw = (sprites.litvinP1.naturalWidth / sprites.litvinP1.naturalHeight) * lh;
            ctx.drawImage(sprites.litvinP1, lx - lw / 2, ly - lh, lw, lh);
          }
          ctx.fillStyle = "rgba(6, 78, 59, 0.9)";
          ctx.fillRect(lx - 96, ly - 208, 192, 22);
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(lx - 96, ly - 208, 192, 22);
          ctx.fillStyle = "#ecfdf5";
          ctx.font = "bold 11px Courier New";
          ctx.textAlign = "center";
          ctx.fillText("ЛИТВИН • LIT ENERGY (E)", lx, ly - 193);
          ctx.restore();
        }
      }
    } else if (zone.interior === "gunsmith_basement") {
      if (sprites.basementInterior.complete && sprites.basementInterior.naturalWidth > 0) {
        ctx.drawImage(sprites.basementInterior, -camX, 0, zone.width, CANVAS_H);
      } else {
        ctx.fillStyle = "#18181b";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
      // Exit sign neatly above the Mellstroy-scaled left basement door
      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(130 - camX, 202, 130, 20);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(130 - camX, 202, 130, 20);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("НА УЛИЦУ (E)", 195 - camX, 216);
      ctx.restore();
    } else if (zone.interior === "anteiku_cafe") {
      if (sprites.anteikuInterior.complete && sprites.anteikuInterior.naturalWidth > 0) {
        ctx.drawImage(sprites.anteikuInterior, -camX, 0, zone.width, CANVAS_H);
      } else {
        ctx.fillStyle = "#18181b";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
      ctx.fillRect(36 - camX, 254, 130, 20);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36 - camX, 254, 130, 20);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("НА УЛИЦУ (E)", 101 - camX, 268);
      ctx.restore();
    } else if (zone.interior === "dorm_interior" && window.MurinoEffects) {
      window.MurinoEffects.drawDormInteriorBackdrop(ctx, camX, CANVAS_W, zone, getNpcAlphaMap());
    } else if (zone.interior === "army_barracks" && window.MurinoEffects) {
      window.MurinoEffects.drawArmyBarracksBackdrop(
        ctx,
        camX,
        CANVAS_W,
        getNpcAlphaMap(),
        sprites,
        window.MurinoMilkQuest ? window.MurinoMilkQuest.getState() : null
      );
    } else if (zone.interior === "cloud_office" && window.MurinoEffects) {
      window.MurinoEffects.drawCloudOfficeBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state.time);
    } else if (zone.interior === "tram_interior" && window.MurinoEffects) {
      const mqApi = window.MurinoMilkQuest;
      const installed = mqApi && mqApi.getInstalledMap ? mqApi.getInstalledMap() : {};
      const slots = mqApi && mqApi.getTramSlots ? mqApi.getTramSlots("tram_interior") : [];
      const ownedMap = {};
      if (mqApi && mqApi.isPartOwned) {
        for (const s of slots) ownedMap[s.id] = mqApi.isPartOwned(s.id);
      }
      window.MurinoEffects.drawTramInteriorBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state.time, {
        installed,
        slots,
        ownedMap,
        hoveredSlotId: state.myt.hoveredTramSlot,
      });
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
    if (zone.exteriorType === "mytishchi_aero" && window.MurinoEffects) {
      window.MurinoEffects.drawMytishchiAeroBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state.time, {
        npcAlphas: getNpcAlphaMap(),
        foamBurstTimer: state.myt.foamBurstTimer,
      });
      return;
    }
    if (zone.exteriorType === "him_grad" && window.MurinoEffects) {
      window.MurinoEffects.drawHimGradBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state.time, state.camLookY);
      return;
    }
    if (zone.exteriorType === "granitsa" && window.MurinoEffects) {
      const borderDone = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isBorderDone && window.MurinoMilkQuest.isBorderDone());
      window.MurinoEffects.drawGranitsaBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state.time, {
        borderDone,
        barrierOpen: state.myt.kppBarrierOpen,
      });
      return;
    }
    if (zone.exteriorType === "mytishchi_border" && window.MurinoEffects) {
      const borderDone = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isBorderDone && window.MurinoMilkQuest.isBorderDone());
      window.MurinoEffects.drawMytishchiBorderBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state.time, {
        borderDone,
        barrierOpen: state.myt.kppBarrierOpen,
      });
      return;
    }
    if (zone.exteriorType === "tram_depot" && window.MurinoEffects) {
      const mqApi = window.MurinoMilkQuest;
      const installed = mqApi && mqApi.getInstalledMap ? mqApi.getInstalledMap() : {};
      const slots = mqApi && mqApi.getTramSlots ? mqApi.getTramSlots("tram_depot") : [];
      const ownedMap = {};
      if (mqApi && mqApi.isPartOwned) {
        for (const s of slots) ownedMap[s.id] = mqApi.isPartOwned(s.id);
      }
      window.MurinoEffects.drawTramDepotBackdrop(ctx, camX, CANVAS_W, CANVAS_H, zone, sprites, state.time, {
        installed,
        slots,
        ownedMap,
        hoveredSlotId: state.myt.hoveredTramSlot,
      });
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
          if (!isMyt && zone.id === "avenue" && panelIdx === 7) {
            // Clean Murino overcast night sky gap between panel blocks (no translucent stretched facade!)
            const skyGap = ctx.createLinearGradient(0, 0, 0, FACADE_DRAW_H);
            skyGap.addColorStop(0, "#1d2630");
            skyGap.addColorStop(0.45, "#232e39");
            skyGap.addColorStop(0.85, "#2a3540");
            skyGap.addColorStop(1, "#333d46");
            ctx.fillStyle = skyGap;
            ctx.fillRect(sx, 0, wallDrawW + 1, FACADE_DRAW_H);

            // Soft snowy ground line at the back of the alley
            ctx.fillStyle = "#2d343c";
            ctx.fillRect(sx, FACADE_DRAW_H - 18, wallDrawW + 1, 18);
            ctx.fillStyle = "rgba(182, 196, 210, 0.24)";
            ctx.fillRect(sx, FACADE_DRAW_H - 8, wallDrawW + 1, 8);

            // Concrete end-walls finishing adjacent Murino panel apartment buildings + subtle alley shadow
            ctx.drawImage(fac, 545, 0, 22, 768, sx, 0, 14, FACADE_DRAW_H);
            ctx.drawImage(fac, 545, 0, 22, 768, sx + wallDrawW - 14, 0, 14, FACADE_DRAW_H);
            const shL = ctx.createLinearGradient(sx + 14, 0, sx + 42, 0);
            shL.addColorStop(0, "rgba(12, 16, 22, 0.42)");
            shL.addColorStop(1, "rgba(12, 16, 22, 0)");
            ctx.fillStyle = shL;
            ctx.fillRect(sx + 14, 0, 28, FACADE_DRAW_H);
            const shR = ctx.createLinearGradient(sx + wallDrawW - 42, 0, sx + wallDrawW - 14, 0);
            shR.addColorStop(0, "rgba(12, 16, 22, 0)");
            shR.addColorStop(1, "rgba(12, 16, 22, 0.42)");
            ctx.fillStyle = shR;
            ctx.fillRect(sx + wallDrawW - 42, 0, 28, FACADE_DRAW_H);
          } else {
            ctx.save();
            if (flip) {
              ctx.translate(sx + wallDrawW, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(fac, wallSrcX, 0, wallSrcW, 768, 0, 0, wallDrawW + 1, FACADE_DRAW_H);
            } else {
              ctx.drawImage(fac, wallSrcX, 0, wallSrcW, 768, sx, 0, wallDrawW + 1, FACADE_DRAW_H);
            }
            ctx.restore();
          }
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
          ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
          ctx.fillRect(sx - 124, dy - 32, 248, 24);
          ctx.strokeStyle = "#ef4444";
          ctx.strokeRect(sx - 124, dy - 32, 248, 24);
          ctx.fillStyle = "#fecaca";
          ctx.fillText("ВСЁ ОТ ФОГА • КАЗИНО (E)", sx, dy - 16);
          ctx.restore();
        }
      } else if (shop.type === "wb") {
        const wbImg = sprites.shopWb;
        const drawX = Math.round(shop.x - FACADE_DOOR_OFFSET_X - camX);
        if (wbImg.complete && wbImg.naturalWidth > 0) {
          ctx.drawImage(wbImg, 0, 0, wbImg.naturalWidth, wbImg.naturalHeight, drawX, 0, FACADE_TILE_W, FACADE_DRAW_H);
        }
        const pulse = 0.78 + Math.sin(t * 4) * 0.22;
        const wbSpill = ctx.createRadialGradient(sx, 382, 8, sx, 396, 125);
        wbSpill.addColorStop(0, `rgba(192, 38, 211, ${0.24 * pulse})`);
        wbSpill.addColorStop(1, "rgba(192, 38, 211, 0)");
        ctx.fillStyle = wbSpill;
        ctx.fillRect(sx - 130, 355, 260, 95);

        if (Math.abs(state.player.x - shop.x) < 250) {
          ctx.save();
          ctx.font = "bold 12px Courier New";
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(22, 8, 36, 0.9)";
          ctx.fillRect(sx - 115, 192, 230, 22);
          ctx.strokeStyle = "#d946ef";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx - 115, 192, 230, 22);
          ctx.fillStyle = "#f5d0fe";
          ctx.fillText("WILDBERRIES • ПВЗ (E)", sx, 207);
          ctx.restore();
        }
      } else if (shop.type === "anteiku") {
        const sw = 324;
        const sh = Math.round(324 * 520 / 760);
        const dx = Math.round(sx - sw / 2);
        const dy = 384 - sh;

        if (sprites.anteikuFacade.complete && sprites.anteikuFacade.naturalWidth > 0) {
          ctx.drawImage(sprites.anteikuFacade, dx, dy, sw, sh);
        }
        // Subtle dim Murino doorway spill onto snow/asphalt
        const doorX = dx + Math.round(sw * 0.743);
        const spill = ctx.createRadialGradient(doorX, 386, 5, doorX, 396, 85);
        spill.addColorStop(0, "rgba(210, 222, 232, 0.13)");
        spill.addColorStop(1, "rgba(210, 222, 232, 0)");
        ctx.fillStyle = spill;
        ctx.fillRect(doorX - 85, 358, 170, 80);

        if (Math.abs(state.player.x - (shop.x + 75)) < 200) {
          ctx.save();
          ctx.font = "bold 12px Courier New";
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(18, 14, 16, 0.92)";
          ctx.fillRect(sx - 102, dy - 16, 204, 21);
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx - 102, dy - 16, 204, 21);
          ctx.fillStyle = "#fecaca";
          ctx.fillText("КОФЕЙНЯ «АНТЕЙКУ» (E)", sx, dy - 2);
          ctx.restore();
        }
      }
    }

    if (zone.doors) {
      for (const d of zone.doors) {
        if (!d.isBasement) continue;
        const bx = d.x - camX;
        if (bx > -220 && bx < CANVAS_W + 220) {
          let labelY = 270;
          if (sprites.basementEntrance.complete && sprites.basementEntrance.naturalWidth > 0) {
            const bh = 82;
            const bw = Math.round(bh * (sprites.basementEntrance.naturalWidth / sprites.basementEntrance.naturalHeight));
            const topY = 400 - bh;
            labelY = topY - 24;
            // Sized cleanly to the adjacent Murino entrance door & Mellstroy, blended to facade
            ctx.drawImage(sprites.basementEntrance, Math.round(bx - bw * 0.5), topY, bw, bh);
          }
          ctx.save();
          ctx.fillStyle = "rgba(10, 12, 16, 0.86)";
          ctx.fillRect(bx - 74, labelY, 148, 19);
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx - 74, labelY, 148, 19);
          ctx.fillStyle = "#fde68a";
          ctx.font = "bold 10px Courier New";
          ctx.textAlign = "center";
          ctx.fillText("ПОДВАЛ ОРУЖЕЙНИКА (E)", bx, labelY + 13);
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
    if (zone.interior === "eblan_shop" || zone.interior === "fog_shop" || zone.interior === "wb_pvz" || zone.interior === "lit_arena" || zone.interior === "gunsmith_basement" || zone.interior === "anteiku_cafe" || zone.interior === "cloud_office" || zone.interior === "tram_interior") return;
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

    const isMytCustom = zone.exteriorType === "mytishchi_aero" || zone.exteriorType === "him_grad" || zone.exteriorType === "granitsa" || zone.exteriorType === "mytishchi_border" || zone.exteriorType === "tram_depot";
    if (!isMytCustom) {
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
    }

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
      if (ex.requiresGigaBorder && (!window.MurinoMilkQuest || !window.MurinoMilkQuest.isBorderDone || !window.MurinoMilkQuest.isBorderDone())) {
        ctx.fillStyle = "rgba(251, 191, 36, 0.72)";
        ctx.font = "bold 11px Tahoma, Arial";
        ctx.textAlign = "center";
        ctx.fillText("🚧 КПП", sx + ex.w / 2, ex.y + ex.h / 2);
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

  // Rotate PM / AK / Hammer / Chistolov cleanly 360° (gun sprites point LEFT by default!)
  function drawRotatedGun(weapon, pivotX, pivotY, angle, scaleMul = 1) {
    const gunImg =
      weapon === "ak"
        ? sprites.gunAk
        : weapon === "pm"
        ? sprites.gunPm
        : weapon === "chistolov"
        ? sprites.chistolov
        : sprites.hammer;
    if (!gunImg || !gunImg.complete || gunImg.naturalWidth <= 0) return;
    const gw = (weapon === "ak" ? 72 : weapon === "chistolov" ? 78 : weapon === "hammer" ? 50 : 44) * scaleMul;
    const gh = (weapon === "ak" ? 38 : weapon === "chistolov" ? 40 : weapon === "hammer" ? 46 : 34) * scaleMul;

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
    if (babka.koTimer <= 0 && babka.hp > 0 && !babka.bubbleTimer && typeof BABKA_NAMES !== "undefined") {
      const bName = BABKA_NAMES[babka.bType] || "Баба Клава";
      ctx.save();
      ctx.font = "bold 10px Courier New";
      const tw = ctx.measureText(bName).width + 10;
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.fillRect(drawPx - tw / 2, drawPy - drawH - 22 - walkBob, tw, 14);
      ctx.fillStyle = "#fed7aa";
      ctx.textAlign = "center";
      ctx.fillText(bName, drawPx, drawPy - drawH - 11 - walkBob);
      ctx.restore();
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
    const wAlpha = getNpcAlpha("wizard");
    if (wAlpha <= 0.01) return;
    const sx = w.x - camX;
    if (sx < -160 || sx > CANVAS_W + 160) return;

    ctx.save();
    ctx.globalAlpha *= wAlpha;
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

    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";
    const tag = state.bratvaOwned && state.teleportOwned
      ? "ДЕД ИГНАТ • МАГ ✓"
      : "ДЕД ИГНАТ • МАГ (E)";
    ctx.fillStyle = "rgba(24, 10, 42, 0.9)";
    ctx.fillRect(sx - 68, w.y - drawH - 22 + bob, 136, 20);
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 68, w.y - drawH - 22 + bob, 136, 20);
    ctx.fillStyle = "#f3e8ff";
    ctx.fillText(tag, sx, w.y - drawH - 8 + bob);
    ctx.restore();
  }

  function getChupapAnimState(ch) {
    const sh = state.wbShift;
    let cx = ch.x;
    let cy = ch.y;
    let bob = Math.sin(performance.now() * 0.004) * 1.5;
    let carryBox = false;
    let facing = 1;
    let scale = 1.0;

    if (sh.active && sh.fetching) {
      const dur = Math.max(0.25, sh.fetchDur || 2.0);
      const prog = Math.max(0, Math.min(1, 1 - sh.fetchTimer / dur));
      if (prog < 0.38) {
        const t = prog / 0.38;
        cx = ch.x + (785 - ch.x) * t;
        cy = ch.y + (442 - ch.y) * t;
        scale = 1.0 - 0.10 * t;
        facing = 1;
        bob = Math.abs(Math.sin(prog * Math.PI * 12)) * 5;
      } else if (prog < 0.56) {
        cx = 785;
        cy = 412; // Inside warehouse behind the purple curtain!
        scale = 0.88;
        carryBox = true;
      } else {
        const t = (prog - 0.56) / 0.44;
        cx = 785 + (548 - 785) * t; // Walks out of warehouse carrying WB box to Mellstroy behind counter!
        cy = 442 + (ch.y - 442) * t;
        scale = 0.90 + 0.10 * t;
        facing = -1;
        carryBox = true;
        bob = Math.abs(Math.sin(prog * Math.PI * 12)) * 5;
      }
    }
    return { cx, cy, bob, carryBox, facing, scale };
  }

  function drawChupapNpc(ch, camX) {
    const cAlpha = state.wbShift.active ? 1 : getNpcAlpha("chupap");
    if (cAlpha <= 0.01) return;
    const anim = getChupapAnimState(ch);
    const sx = anim.cx - camX;
    if (sx < -140 || sx > CANVAS_W + 140) return;

    ctx.save();
    ctx.globalAlpha *= cAlpha;
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(sx, anim.cy + 4, 28 * anim.scale, 8 * anim.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = sprites.wbChupap;
    const drawH = 154 * anim.scale;
    const drawW = img && img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 48 * anim.scale;

    ctx.save();
    ctx.translate(sx, anim.cy - anim.bob);
    if (anim.facing < 0) ctx.scale(-1, 1);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -drawW / 2, -drawH + 6, drawW, drawH);
    }
    ctx.restore();

    if (anim.carryBox) {
      ctx.save();
      const bx = sx + (anim.facing >= 0 ? 12 : -44) * anim.scale;
      const by = anim.cy - (86 * anim.scale) - anim.bob;
      const bw = 34 * anim.scale;
      const bh = 25 * anim.scale;
      ctx.fillStyle = "#b45309";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = "#a21caf";
      ctx.fillRect(bx, by + bh * 0.38, bw, Math.max(4, bh * 0.24));
      ctx.fillStyle = "#fdf4ff";
      ctx.font = "bold 9px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("WB", bx + bw / 2, by + bh * 0.34);
      ctx.restore();
    }

    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(24, 8, 38, 0.9)";
    ctx.fillRect(sx - 86, anim.cy - drawH - 18 - anim.bob, 172, 20);
    ctx.strokeStyle = "#e879f9";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 86, anim.cy - drawH - 18 - anim.bob, 172, 20);
    ctx.fillStyle = "#f5d0fe";
    ctx.fillText("ЧЮПЕП БОГДАНОВИЧ", sx, anim.cy - drawH - 4 - anim.bob);
    ctx.restore();
  }

  function drawWbClient(cl, camX) {
    const sx = cl.x - camX;
    if (sx < -160 || sx > CANVAS_W + 160) return;

    let img = sprites.babkas[cl.idx] || sprites.babkas[0];
    let drawH = 128;
    if (cl.kind === "guy") {
      img = sprites.guys[cl.idx] || sprites.guys[0];
      drawH = 142;
    } else if (cl.kind === "tajik") {
      img = sprites.tajikIdle;
      drawH = 152;
    } else if (cl.kind === "wizard") {
      img = sprites.dedWizard;
      drawH = 148;
    }

    const walking = cl.state === "entering" || cl.state === "leaving";
    const bob = walking ? Math.abs(Math.sin(performance.now() * 0.014)) * 9 : 0;
    const drawW = img && img.complete && img.naturalWidth ? (img.naturalWidth / img.naturalHeight) * drawH : 80;

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.ellipse(sx, cl.y + 4, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(sx, cl.y - drawH / 2 - bob);
    if (cl.state === "ko") {
      ctx.rotate(cl.koAngle);
      ctx.globalAlpha = Math.max(0, cl.koTimer / 0.85);
    } else if (cl.facingX > 0) {
      ctx.scale(-1, 1);
    }
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();

    if (cl.state !== "ko") {
      ctx.save();
      ctx.font = "bold 11px Courier New";
      ctx.textAlign = "center";
      ctx.fillStyle = state.wbShift.isDumb && cl.state === "waiting" ? "rgba(127, 29, 29, 0.9)" : "rgba(15, 23, 42, 0.88)";
      const tw = Math.max(124, cl.name.length * 7.2);
      ctx.fillRect(sx - tw / 2, cl.y - drawH - 22 - bob, tw, 20);
      ctx.strokeStyle = state.wbShift.isDumb && cl.state === "waiting" ? "#ef4444" : "#c084fc";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx - tw / 2, cl.y - drawH - 22 - bob, tw, 20);
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(cl.name, sx, cl.y - drawH - 8 - bob);
      ctx.restore();
    }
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
      } else if (b.kind === "chistolov_orb") {
        ctx.save();
        const og = ctx.createRadialGradient(sx - 4, b.y - 4, 2, sx, b.y, 17);
        og.addColorStop(0, "#ffffff");
        og.addColorStop(0.42, "#7dd3fc");
        og.addColorStop(0.82, "#0284c7");
        og.addColorStop(1, "rgba(14, 165, 233, 0)");
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(sx, b.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sx, b.y, 11.5, 0, Math.PI * 2);
        ctx.stroke();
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
      } else if (b.kind === "seed_shell") {
        ctx.save();
        ctx.translate(sx, b.y);
        ctx.rotate(b.rot || 0);
        if (sprites.projSeedShell && sprites.projSeedShell.complete && sprites.projSeedShell.naturalWidth > 0) {
          ctx.drawImage(sprites.projSeedShell, -10, -10, 20, 20);
        } else {
          ctx.fillStyle = "#cbd5e1";
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (b.kind === "babka_stone") {
        ctx.save();
        ctx.translate(sx, b.y);
        ctx.rotate(b.rot || 0);
        ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
        ctx.shadowBlur = 5;
        if (sprites.projStone && sprites.projStone.complete && sprites.projStone.naturalWidth > 0) {
          ctx.drawImage(sprites.projStone, -13, -13, 26, 26);
        } else {
          ctx.fillStyle = "#64748b";
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
        }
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
    ctx.fillRect(sx - barW / 2 + 1, sy - 156, ((barW - 2) * Math.max(0, rp.hp ?? 100)) / (rp.maxHp || 100), 3);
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
    if (state.inv.helmet === "papakha" && sprites.papakha.complete && sprites.papakha.naturalWidth > 0) {
      const pw = 46;
      const ph = 38;
      ctx.drawImage(sprites.papakha, cx - pw / 2, headY - ph * 0.62, pw, ph);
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
    const rAlpha = getNpcAlpha("rustam");
    const tImg = sprites.tajikIdle;
    if (rAlpha > 0.01 && tImg.complete && tImg.naturalWidth > 0) {
      const th = 172;
      const tw = (tImg.naturalWidth / tImg.naturalHeight) * th;
      ctx.save();
      ctx.globalAlpha *= rAlpha;
      ctx.drawImage(tImg, tx - tw / 2, 196, tw, th);
      ctx.restore();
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
    const inShowerLift = Boolean(
      state.myt.lift && state.myt.lift.active && (state.zoneId === "him_grad" || state.zoneId === "cloud_office")
    );
    const sx = p.x - camX;
    let sy = p.y;
    ctx.save();
    if (state.zoneId === "tram_interior") {
      ctx.translate(sx, sy);
      ctx.scale(1.0, 1.0);
      ctx.translate(-sx, -sy);
    }
    if (inShowerLift) {
      const hoverY =
        window.MurinoEffects && window.MurinoEffects.getShowerLiftHoverY
          ? window.MurinoEffects.getShowerLiftHoverY(state.time, true)
          : -20;
      const liftProg = Math.max(0, Math.min(1, 1 - Math.max(0, state.myt.lift.timer) / 0.68));
      const beamSlide = liftProg > 0.62 ? ((liftProg - 0.62) / 0.38) * (state.myt.lift.goingUp ? -24 : 0) : 0;
      sy = 542 - 38 + hoverY + beamSlide;
      if (liftProg > 0.58) {
        ctx.globalAlpha = Math.max(0, 1 - (liftProg - 0.58) / 0.42);
      }
      const cabTop = 542 - 266 + hoverY;
      ctx.beginPath();
      ctx.rect(sx - 56, cabTop + 14, 112, 266 * 0.865 - 14);
      ctx.clip();
      ctx.fillStyle = "rgba(8, 72, 112, 0.24)";
      ctx.beginPath();
      ctx.ellipse(sx, 542 - 38 + hoverY + 1, 20, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
      ctx.beginPath();
      ctx.ellipse(sx, sy + 2, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.myt.inBasin && sprites.mytBasin.complete && sprites.mytBasin.naturalWidth > 0) {
      const bobB = Math.sin(state.time * 5) * 2.5;
      ctx.drawImage(sprites.mytBasin, sx - 44, sy - 38 + bobB, 88, 44);
    }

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
      ctx.restore();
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
    ctx.restore();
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

    if (zone.exteriorType === "mytishchi_aero" || zone.exteriorType === "him_grad") {
      // Realistic translucent soap bubbles rising from pool, with Myt faces inside (reference 3 style!)
      for (let i = 0; i < state.myt.bubbles.length; i++) {
        const b = state.myt.bubbles[i];
        const bx = ((b.x - camX * 0.85) % CANVAS_W + CANVAS_W) % CANVAS_W;
        ctx.save();
        if (b.hasFace) {
          const headImg = (i % 2 === 0) ? sprites.mytHeadO : sprites.mytHeadLaugh;
          if (headImg && headImg.complete && headImg.naturalWidth > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(bx, b.y, b.r * 0.88, 0, Math.PI * 2);
            ctx.clip();
            ctx.globalAlpha = 0.72;
            const fw = b.r * 1.48;
            const fh = (headImg.naturalHeight / headImg.naturalWidth) * fw;
            ctx.drawImage(headImg, bx - fw / 2, b.y - fh * 0.52, fw, fh);
            ctx.restore();
          }
        }
        const g = ctx.createRadialGradient(bx - b.r * 0.3, b.y - b.r * 0.3, 1, bx, b.y, b.r);
        g.addColorStop(0, "rgba(255, 255, 255, 0.58)");
        g.addColorStop(0.55, "rgba(186, 230, 253, 0.14)");
        g.addColorStop(0.86, "rgba(125, 211, 252, 0.38)");
        g.addColorStop(1, "rgba(255, 255, 255, 0.75)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.82)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
    } else {
      for (const w of fogWisps) {
        const sx = w.x - camX;
        if (sx + w.r < 0 || sx - w.r > CANVAS_W) continue;
        const g = ctx.createRadialGradient(sx, w.y, 12, sx, w.y, w.r);
        g.addColorStop(0, `rgba(148, 163, 184, ${w.alpha * (0.8 + zone.fogDensity)})`);
        g.addColorStop(1, "rgba(148, 163, 184, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx - w.r, w.y - w.r, w.r * 2, w.r * 2);
      }

      if (!zone.interior && zone.exteriorType !== "granitsa" && zone.exteriorType !== "mytishchi_border" && zone.exteriorType !== "tram_depot") {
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

    if (state.nauseaTimer > 0) {
      const pulse = 0.55 + Math.sin(performance.now() * 0.005) * 0.25;
      const nGrad = ctx.createRadialGradient(
        CANVAS_W * 0.5, CANVAS_H * 0.5, CANVAS_W * 0.20,
        CANVAS_W * 0.5, CANVAS_H * 0.5, CANVAS_W * 0.70
      );
      nGrad.addColorStop(0, "rgba(77, 124, 15, 0)");
      nGrad.addColorStop(1, `rgba(101, 163, 13, ${0.42 * pulse})`);
      ctx.fillStyle = nGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.save();
      ctx.fillStyle = "rgba(26, 46, 5, 0.88)";
      ctx.fillRect(CANVAS_W * 0.5 - 95, 58, 190, 24);
      ctx.strokeStyle = "#84cc16";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(CANVAS_W * 0.5 - 95, 58, 190, 24);
      ctx.fillStyle = "#d9f99d";
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(`🤢 ТОШНОТА: ${Math.ceil(state.nauseaTimer)}с`, CANVAS_W * 0.5, 74);
      ctx.restore();
    }

    if (state.transition.active && state.transition.alpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${state.transition.alpha})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  function render() {
    const zone = ZONES[state.zoneId] || ZONES.yard1;
    const camX = state.cameraX;

    ctx.save();
    try {
      if (state.shakeTimer > 0) {
        ctx.translate(
          (Math.random() - 0.5) * state.shakePower * 2,
          (Math.random() - 0.5) * state.shakePower * 2
        );
      }
      if (state.nauseaTimer > 0) {
        const nt = performance.now() * 0.004;
        const nAmp = Math.min(1, state.nauseaTimer / 3) * 5.5;
        ctx.translate(Math.sin(nt * 1.1) * nAmp, Math.cos(nt * 1.6) * (nAmp * 0.8));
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
      if (state.camLookY > 0.4) {
        ctx.translate(0, Math.round(state.camLookY));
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
    if (zone.chupap) {
      const anim = getChupapAnimState(zone.chupap);
      drawList.push({ sortY: anim.cy, fn: () => drawChupapNpc(zone.chupap, camX) });
    }
    if (zone.interior === "wb_pvz" && sprites.wbCurtain.complete && sprites.wbCurtain.naturalWidth > 0) {
      drawList.push({ sortY: 436, fn: () => ctx.drawImage(sprites.wbCurtain, 724 - camX, 181) });
    }
    if (zone.interior === "wb_pvz" && sprites.wbCounter.complete && sprites.wbCounter.naturalWidth > 0) {
      drawList.push({ sortY: 474, fn: () => ctx.drawImage(sprites.wbCounter, 351 - camX, 301) });
    }
    if (state.zoneId === "wb_pvz" && state.wbShift.active && state.wbShift.client) {
      const cl = state.wbShift.client;
      drawList.push({ sortY: cl.y, fn: () => drawWbClient(cl, camX) });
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
    drawMytishchiEntitiesToList(zone, camX, drawList);
    if (window.MurinoMilkQuest) {
      window.MurinoMilkQuest.drawYardEntities(ctx, camX, drawList);
    }
    for (const bench of zone.benches) {
      drawList.push({ sortY: bench.y + 4, fn: () => drawBenchAndBabkas(bench, camX) });
      for (const babka of bench.occupants) {
        if (babka.walkState === "entering" && (babka.hp > 0 || babka.koTimer > 0)) {
          drawList.push({ sortY: babka.walkY, fn: () => drawSingleBabka(babka, babka.walkX - camX, babka.walkY) });
        }
      }
    }
    if (zone.interior === "fog_shop") {
      drawList.push({
        sortY: 516,
        fn: () => {
          const mx = 1135 - camX;
          const my = 516;
          if (mx < -180 || mx > CANVAS_W + 180) return;
          ctx.save();
          ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
          ctx.beginPath();
          ctx.ellipse(mx, my + 4, 68, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sprites.slotSide.complete && sprites.slotSide.naturalWidth > 0) {
            const sh = 208;
            const sw = (sprites.slotSide.naturalWidth / sprites.slotSide.naturalHeight) * sh;
            const dx = mx - sw / 2;
            const dy = my - sh;
            ctx.drawImage(sprites.slotSide, dx, dy, sw, sh);
            // Animated circular/visor bulbs on the side-angle marquee cap
            const bulbYs = [21.5, 48.5, 75.6, 103.2, 130.8];
            const chase = Math.floor(state.time * 7);
            for (let bi = 0; bi < bulbYs.length; bi++) {
              const bx = dx + sw * (131.5 / 483);
              const by = dy + sh * (bulbYs[bi] / 743);
              const lit = (bi + chase) % 2 === 0 || (bi % 5 === chase % 5);
              if (lit) {
                const g = ctx.createRadialGradient(bx, by, 1, bx, by, 12);
                g.addColorStop(0, "rgba(255, 250, 210, 0.95)");
                g.addColorStop(0.5, "rgba(251, 191, 36, 0.65)");
                g.addColorStop(1, "rgba(245, 158, 11, 0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(bx, by, 12, 0, Math.PI * 2);
                ctx.fill();
              } else {
                ctx.fillStyle = "rgba(90, 62, 24, 0.45)";
                ctx.beginPath();
                ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
          // Overhead interactive casino prompt
          const pulse = 0.78 + 0.22 * Math.sin(state.time * 5);
          ctx.fillStyle = "rgba(14, 8, 12, 0.92)";
          ctx.fillRect(mx - 86, my - 238, 172, 22);
          ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(mx - 86, my - 238, 172, 22);
          ctx.fillStyle = "#fde68a";
          ctx.font = "bold 11px Courier New";
          ctx.textAlign = "center";
          ctx.fillText("🎰 СЛОТ-АВТОМАТ (E)", mx, my - 223);
          ctx.restore();
        },
      });
    }
    if (zone.interior === "anteiku_cafe") {
      // Two separate shopkeepers matching 148px Mellstroy scale, clearly visible ABOVE low counters
      drawList.push({
        sortY: 488,
        fn: () => {
          const tAlpha = getNpcAlpha("tom");
          if (tAlpha > 0.01 && sprites.tomPearl.complete && sprites.tomPearl.naturalWidth > 0) {
            const tx = 440 - camX;
            const ty = 472;
            const th = 104;
            const tw = (sprites.tomPearl.naturalWidth / sprites.tomPearl.naturalHeight) * th;
            ctx.save();
            ctx.globalAlpha *= tAlpha;
            ctx.drawImage(sprites.tomPearl, tx - tw / 2, ty - th, tw, th);
            ctx.fillStyle = "rgba(28, 18, 14, 0.9)";
            ctx.fillRect(tx - 92, ty - th - 26, 184, 19);
            ctx.strokeStyle = "#d97706";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(tx - 92, ty - th - 26, 184, 19);
            ctx.fillStyle = "#fde68a";
            ctx.font = "bold 11px Courier New";
            ctx.textAlign = "center";
            ctx.fillText("ТОМ ПЁРЛ • ШОКОЛАД", tx, ty - th - 13);
            ctx.restore();
          }
          const fAlpha = getNpcAlpha("flug");
          if (fAlpha > 0.01 && sprites.flugIdle.complete && sprites.flugIdle.naturalWidth > 0) {
            const fx = 1065 - camX;
            const fy = 472;
            const fh = 140;
            const fw = (sprites.flugIdle.naturalWidth / sprites.flugIdle.naturalHeight) * fh;
            ctx.save();
            ctx.globalAlpha *= fAlpha;
            ctx.drawImage(sprites.flugIdle, fx - fw / 2, fy - fh, fw, fh);
            ctx.fillStyle = "rgba(18, 12, 16, 0.92)";
            ctx.fillRect(fx - 76, fy - fh - 26, 152, 19);
            ctx.strokeStyle = "#dc2626";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(fx - 76, fy - fh - 26, 152, 19);
            ctx.fillStyle = "#fecaca";
            ctx.font = "bold 11px Courier New";
            ctx.textAlign = "center";
            ctx.fillText("MR. FLUG • ANTEIKU", fx, fy - fh - 13);
            ctx.restore();
          }
        },
      });
      drawList.push({
        sortY: 506,
        fn: () => {
          if (sprites.anteikuCounters.complete && sprites.anteikuCounters.naturalWidth > 0) {
            ctx.drawImage(sprites.anteikuCounters, -camX, 0, zone.width, CANVAS_H);
          }
        },
      });
    }
    if (zone.wizard) {
      drawList.push({ sortY: zone.wizard.y, fn: () => drawWizardNpc(zone.wizard, camX) });
    }
    if (zone.interior === "gunsmith_basement") {
      drawList.push({
        sortY: 545,
        fn: () => {
          const aAlpha = getNpcAlpha("adam");
          if (aAlpha > 0.01 && sprites.adam.complete && sprites.adam.naturalWidth > 0) {
            const ax = 520 - camX;
            const ay = 545;
            const ah = 152;
            const aw = (sprites.adam.naturalWidth / sprites.adam.naturalHeight) * ah;
            ctx.save();
            ctx.globalAlpha *= aAlpha;
            ctx.fillStyle = "rgba(0,0,0,0.54)";
            ctx.beginPath();
            ctx.ellipse(ax, ay + 2, 28, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(sprites.adam, ax - aw / 2, ay - ah, aw, ah);
            ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
            ctx.fillRect(ax - 74, ay - ah - 26, 148, 19);
            ctx.strokeStyle = "#34d399";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(ax - 74, ay - ah - 26, 148, 19);
            ctx.fillStyle = "#d1fae5";
            ctx.font = "bold 11px Courier New";
            ctx.textAlign = "center";
            ctx.fillText("АДАМ КАДЫРОВ • МЕДАЛИ", ax, ay - ah - 13);
            ctx.restore();
          }
        },
      });
      drawList.push({
        sortY: 545,
        fn: () => {
          const gAlpha = getNpcAlpha("gunsmith");
          if (gAlpha > 0.01 && sprites.gunsmith.complete && sprites.gunsmith.naturalWidth > 0) {
            const gx = 880 - camX;
            const gy = 545;
            const gh = 156;
            const gw = (sprites.gunsmith.naturalWidth / sprites.gunsmith.naturalHeight) * gh;
            ctx.save();
            ctx.globalAlpha *= gAlpha;
            ctx.fillStyle = "rgba(0,0,0,0.54)";
            ctx.beginPath();
            ctx.ellipse(gx, gy + 2, 28, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(sprites.gunsmith, gx - gw / 2, gy - gh, gw, gh);
            ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
            ctx.fillRect(gx - 116, gy - gh - 26, 232, 19);
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(gx - 116, gy - gh - 26, 232, 19);
            ctx.fillStyle = "#fef3c7";
            ctx.font = "bold 11px Courier New";
            ctx.textAlign = "center";
            ctx.fillText("РАМЗАН КАДЫРОВ-ДОН ОРУЖЕЙНИК", gx, gy - gh - 13);
            ctx.restore();
          }
        },
      });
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
    if (!coop.spectating) drawList.push({ sortY: state.player.y, fn: () => drawPlayer(camX) });
    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.fn();

      drawDropsAndBullets(camX);
      if (window.MurinoEffects) window.MurinoEffects.drawWorld(ctx, camX);
      ctx.restore();
      drawScaryFogAndVignette(zone, camX);
    } finally {
      ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
    }
    if (coop.spectating?.inputType === "mouse" && Number.isFinite(coop.spectating.pointerX) && Number.isFinite(coop.spectating.pointerY)) {
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(coop.spectating.pointerX, coop.spectating.pointerY, 8, 0, Math.PI * 2);
      ctx.moveTo(coop.spectating.pointerX - 13, coop.spectating.pointerY);
      ctx.lineTo(coop.spectating.pointerX + 13, coop.spectating.pointerY);
      ctx.moveTo(coop.spectating.pointerX, coop.spectating.pointerY - 13);
      ctx.lineTo(coop.spectating.pointerX, coop.spectating.pointerY + 13);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ===== KADYROV UNDERGROUND SHOOTING RANGE (3 CHAINS, REALISM, 20-LEVEL BALANCED WEAPON XP) =====
  const RANGE_RAILS = [
    { idx: 0, railY: 128, clipX0: 242, clipX1: 1086, dir: 1, scale: 0.56, speed: 232, xpMul: 1.0 },
    { idx: 1, railY: 184, clipX0: 274, clipX1: 1040, dir: -1, scale: 0.42, speed: 188, xpMul: 1.15 },
    { idx: 2, railY: 228, clipX0: 332, clipX1: 986, dir: 1, scale: 0.31, speed: 148, xpMul: 1.30 },
  ];

  function syncRangeHud() {
    const r = state.range;
    const sk = state.weaponSkill;
    const ws = getWeaponBonuses(sk.level);
    const need = getWeaponXpRequired(ws.level);
    if (rangeLvlBadge) rangeLvlBadge.textContent = `🎯 УР. ${ws.level} / ${MAX_WEAPON_LEVEL}`;
    if (rangeXpLabel) rangeXpLabel.textContent = ws.level >= MAX_WEAPON_LEVEL ? "МАКСИМУМ" : `${sk.xp} / ${need} XP`;
    if (rangeXpFill) rangeXpFill.style.width = ws.level >= MAX_WEAPON_LEVEL ? "100%" : `${Math.min(100, Math.round((sk.xp / Math.max(1, need)) * 100))}%`;
    if (rangeBonusesLabel) rangeBonusesLabel.textContent = `Урон: +${ws.dmgPct}% • Крит: ${ws.critChance}% (x${ws.critMul.toFixed(2)})`;
    if (rangeMissDots) {
      const m = Math.min(r.maxMisses, r.misses);
      const dots = [];
      for (let i = 0; i < r.maxMisses; i++) {
        dots.push(i < m ? `<span style="color:#ef4444">✕</span>` : `<span style="color:#52525b">●</span>`);
      }
      rangeMissDots.innerHTML = dots.join(" ");
    }
    if (rangeMissCnt) rangeMissCnt.textContent = `${r.misses} / ${r.maxMisses}`;
    if (rangeScoreLabel) rangeScoreLabel.textContent = `СБИТО: ${r.hits} • ГОЛОВА: ${r.headshots} • +${r.sessionXp} XP`;
    if (rangeAmmoLabel) {
      rangeAmmoLabel.textContent = r.reloading ? "ПЕРЕЗАРЯДКА..." : `АК-47 • ${r.ammo} / ${r.maxAmmo} [R]`;
      rangeAmmoLabel.style.color = r.ammo <= 5 || r.reloading ? "#f87171" : "#fef08a";
    }
  }

  function resetRangeArenaState() {
    const r = state.range;
    r.recoilX = 0;
    r.recoilY = 0;
    r.recoilKick = 0;
    r.muzzleFlash = 0;
    r.roomLight = 0;
    r.hitMarkerTimer = 0;
    r.missFlash = 0;
    r.ammo = r.maxAmmo;
    r.reloading = false;
    r.reloadTimer = 0;
    r.fireCd = 0;
    r.mouseDown = false;
    r.spawnTimer = 0.22 + Math.random() * 0.25;
    r.nextRailIdx = 0;
    r.misses = 0;
    r.hits = 0;
    r.headshots = 0;
    r.sessionXp = 0;
    r.targets = [];
    r.shells = [];
    r.particles = [];
    r.smoke = [];
    r.popups = [];
    r.levelUpBanner = 0;
  }

  function startRangeSession() {
    const r = state.range;
    resetRangeArenaState();
    r.phase = "playing";
    if (rangeBriefBox) rangeBriefBox.classList.add("hidden");
    if (rangeEndBox) rangeEndBox.classList.add("hidden");
    syncRangeHud();
  }

  function finishRangeSession(failedByMisses) {
    const r = state.range;
    if (r.phase !== "playing") return;
    r.phase = "ended";
    r.mouseDown = false;
    if (r.hits > state.weaponSkill.bestScore) {
      state.weaponSkill.bestScore = r.hits;
      saveWeaponSkill();
    }
    if (failedByMisses && window.MurinoAudio) {
      window.MurinoAudio.playRangeFail(audioCtx, settings.sfxVol);
    }
    const ws = getWeaponBonuses();
    if (rangeEndTag) {
      rangeEndTag.textContent = failedByMisses ? "ПРОПУЩЕНО БОЛЕЕ 3 МИШЕНЕЙ!" : "ТРЕНИРОВКА ЗАВЕРШЕНА";
    }
    if (rangeEndSpeech) {
      rangeEndSpeech.textContent = failedByMisses
        ? "«На войне тебя бы застрелили сразу, как ты вышел из окопа, дон!»"
        : "«Нормально поработал по мишеням, брат! Опыт твоего оружия сохранён.»";
    }
    if (rangeEndStats) {
      rangeEndStats.innerHTML =
        `🎯 Сбито мишеней: <b>${r.hits}</b> (в голову: <b>${r.headshots}</b>)<br/>` +
        `✨ Опыта за заход: <b>+${r.sessionXp} XP</b><br/>` +
        `🏅 Текущий уровень стрельбы: <b>Ур. ${ws.level} / ${MAX_WEAPON_LEVEL}</b> ` +
        `(Урон <b>+${ws.dmgPct}%</b> • Крит <b>${ws.critChance}%</b> × <b>${ws.critMul.toFixed(2)}</b>)`;
    }
    if (rangeRetryBtn) {
      rangeRetryBtn.disabled = state.follars < RANGE_ENTRY_COST;
      rangeRetryBtn.textContent = state.follars < RANGE_ENTRY_COST
        ? `МАЛО ФОЛЛАРОВ (НУЖНО ${RANGE_ENTRY_COST} $F)`
        : `🎯 ЕЩЁ ЗАХОД (${RANGE_ENTRY_COST} $F)`;
    }
    if (rangeEndBox) rangeEndBox.classList.remove("hidden");
    syncRangeHud();
  }

  function openShootingRange() {
    if (!rangeOverlay) return;
    const r = state.range;
    r.open = true;
    r.aimX = 640;
    r.aimY = 280;
    resetRangeArenaState();
    keys.clear();
    rangeOverlay.classList.remove("hidden");
    if (!state.weaponSkill.tutorialSeen) {
      r.phase = "briefing";
      if (rangeBriefBox) rangeBriefBox.classList.remove("hidden");
      if (rangeEndBox) rangeEndBox.classList.add("hidden");
    } else {
      startRangeSession();
    }
    syncRangeHud();
  }

  function closeShootingRange() {
    const r = state.range;
    r.open = false;
    r.phase = "idle";
    r.mouseDown = false;
    if (rangeOverlay) rangeOverlay.classList.add("hidden");
    if (rangeBriefBox) rangeBriefBox.classList.add("hidden");
    if (rangeEndBox) rangeEndBox.classList.add("hidden");
  }

  function tryEnterShootingRange(fromRetry = false) {
    if (state.follars < RANGE_ENTRY_COST) {
      if (!fromRetry) {
        setTajikSpeech(`«Брат, вход в тир стоит ${RANGE_ENTRY_COST} фолларов, дон! Набери денег и заходи!»`);
      }
      return;
    }
    state.follars -= RANGE_ENTRY_COST;
    try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
    updateFollarsHUD(false);
    if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
    if (!fromRetry && state.tajikOpen) closeTajikDialog();
    openShootingRange();
  }

  function startRangeReload() {
    const r = state.range;
    if (!r.open || r.phase !== "playing" || r.reloading || r.ammo >= r.maxAmmo) return;
    r.reloading = true;
    r.reloadTimer = 0.85;
    if (window.MurinoAudio) window.MurinoAudio.playRangeReload(audioCtx, settings.sfxVol);
    syncRangeHud();
  }

  function spawnRangeTarget() {
    const r = state.range;
    const activeCount = r.targets.filter((t) => !t.falling).length;
    if (activeCount >= 7) return;

    // Shuffle rail indices randomly each spawn (Fisher-Yates) and randomize entry direction
    const railOrder = [0, 1, 2];
    for (let i = railOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = railOrder[i];
      railOrder[i] = railOrder[j];
      railOrder[j] = tmp;
    }

    let pickedRail = null;
    let pickedDir = 1;
    for (const idx of railOrder) {
      const rail = RANGE_RAILS[idx];
      const halfW = (300 * rail.scale) / 2;
      const dirs = Math.random() < 0.5 ? [1, -1] : [-1, 1];
      for (const dir of dirs) {
        const entryX = dir > 0 ? rail.clipX0 - halfW * 0.72 : rail.clipX1 + halfW * 0.72;
        const crowded = r.targets.some((t) => !t.falling && t.railIdx === idx && Math.abs(t.x - entryX) < 175 * rail.scale + 55);
        if (!crowded) {
          pickedRail = rail;
          pickedDir = dir;
          break;
        }
      }
      if (pickedRail) break;
    }
    if (!pickedRail) return;

    const halfW = (300 * pickedRail.scale) / 2;
    const startX = pickedDir > 0 ? pickedRail.clipX0 - halfW * 0.85 : pickedRail.clipX1 + halfW * 0.85;
    const endX = pickedDir > 0 ? pickedRail.clipX1 + halfW * 0.92 : pickedRail.clipX0 - halfW * 0.92;
    r.targets.push({
      railIdx: pickedRail.idx,
      railY: pickedRail.railY,
      clipX0: pickedRail.clipX0,
      clipX1: pickedRail.clipX1,
      dir: pickedDir,
      scale: pickedRail.scale,
      speed: pickedRail.speed * (0.82 + Math.random() * 0.36),
      xpMul: pickedRail.xpMul,
      x: startX,
      endX,
      swayPhase: Math.random() * Math.PI * 2,
      falling: false,
      fallT: 0,
      holes: [],
    });
  }

  function evaluateRangeTargetHit(tgt, shotX, shotY) {
    const drawW = 300 * tgt.scale;
    const drawH = 490 * tgt.scale;
    const u = (shotX - tgt.x) / drawW;
    const v = (shotY - tgt.railY) / drawH;
    // Exact Fog target hitboxes from top hook down to bottom cardboard base:
    if (v >= 0.11 && v <= 0.25 && Math.abs(u) <= 0.12) {
      return { zone: "bullseye", baseXp: 4, text: "💀 В ЛОБ", color: "#fde047", isHead: true, u, v };
    }
    if (v >= 0.085 && v <= 0.35 && Math.abs(u) <= 0.22) {
      return { zone: "head", baseXp: 3, text: "🎯 ГОЛОВА", color: "#fb7185", isHead: true, u, v };
    }
    if (v >= 0.47 && v <= 0.65 && Math.abs(u) <= 0.115) {
      return { zone: "heart", baseXp: 2, text: "❤️ В СЕРДЦЕ", color: "#f97316", isHead: false, u, v };
    }
    if (v >= 0.35 && v <= 0.88 && Math.abs(u) <= 0.35) {
      return { zone: "body", baseXp: 1, text: "🎯 ТЕЛО", color: "#e4e4e7", isHead: false, u, v };
    }
    if (v >= 0.38 && v <= 0.97 && Math.abs(u) <= 0.44) {
      return { zone: "edge", baseXp: 1, text: "▫️ КРАЙ", color: "#a1a1aa", isHead: false, u, v };
    }
    return null;
  }

  function shootRangeWeapon() {
    const r = state.range;
    if (!r.open || r.phase !== "playing" || r.reloading || r.fireCd > 0) return;
    if (r.ammo <= 0) {
      startRangeReload();
      return;
    }

    r.ammo -= 1;
    r.fireCd = 0.125;
    r.muzzleFlash = 0.055;
    r.roomLight = 0.065;
    r.recoilKick = 1.0;

    // Slight ballistic aim point with accumulated recoil offset
    const shotX = r.aimX + r.recoilX + (Math.random() - 0.5) * 3.5;
    const shotY = r.aimY + r.recoilY + (Math.random() - 0.5) * 3.5;

    // Realistic muzzle & ejection coordinates tied to AK sprite transform
    const swayX = Math.sin(performance.now() * 0.0022) * 3;
    const akW = 540;
    const akH = 274;
    const akDrawX = 920 + (r.aimX - 640) * 0.33 + r.recoilX * 1.1 + swayX - akW * 0.52;
    const akDrawY = 474 + (r.aimY - 360) * 0.22 + r.recoilKick * 24;
    const tipX = akDrawX + akW * 0.375;
    const tipY = akDrawY + akH * 0.055;
    const ejectX = akDrawX + akW * 0.56;
    const ejectY = akDrawY + akH * 0.35;

    // Spawn spinning brass casing & gunpowder smoke
    r.shells.push({
      x: ejectX,
      y: ejectY,
      vx: 145 + Math.random() * 110,
      vy: -260 - Math.random() * 90,
      rot: Math.random() * Math.PI * 2,
      vrot: 18 + Math.random() * 14,
      age: 0,
      bounced: false,
    });
    for (let s = 0; s < 4; s++) {
      r.smoke.push({
        x: tipX + (Math.random() - 0.5) * 10,
        y: tipY + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 28,
        vy: -28 - Math.random() * 24,
        rad: 7 + Math.random() * 9,
        age: 0,
        maxAge: 0.45 + Math.random() * 0.25,
      });
    }

    if (window.MurinoAudio) window.MurinoAudio.playRangeAkShot(audioCtx, settings.sfxVol);

    // Check front-most rail first (railIdx 0 -> 1 -> 2) so nearer silhouettes occlude farther ones cleanly
    let hitTarget = null;
    let hitRes = null;
    const ordered = r.targets.filter((t) => !t.falling).sort((a, b) => a.railIdx - b.railIdx);
    for (const tgt of ordered) {
      if (shotX < tgt.clipX0 || shotX > tgt.clipX1) continue;
      const res = evaluateRangeTargetHit(tgt, shotX, shotY);
      if (res) {
        hitTarget = tgt;
        hitRes = res;
        break;
      }
    }

    if (hitTarget && hitRes) {
      hitTarget.holes.push({ u: hitRes.u, v: hitRes.v });
      hitTarget.falling = true;
      hitTarget.fallT = 0;
      r.hits += 1;
      state.weaponSkill.totalHits += 1;
      if (hitRes.isHead) r.headshots += 1;
      const xpGain = Math.max(1, Math.round(hitRes.baseXp * hitTarget.xpMul));
      r.sessionXp += xpGain;
      const leveledUp = grantWeaponXp(xpGain);

      r.hitMarkerTimer = 0.14;
      r.hitMarkerCrit = hitRes.isHead || hitRes.zone === "heart";
      if (window.MurinoAudio) window.MurinoAudio.playRangeTargetHit(audioCtx, settings.sfxVol, hitRes.zone);

      for (let k = 0; k < 11; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 145;
        r.particles.push({
          x: shotX,
          y: shotY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          col: k < 4 ? "#fbbf24" : "#a89778",
          size: 2 + Math.random() * 2.5,
          age: 0,
          maxAge: 0.35 + Math.random() * 0.2,
        });
      }
      r.popups.push({
        x: shotX,
        y: shotY - 14,
        text: `${hitRes.text} +${xpGain} XP`,
        color: hitRes.color,
        age: 0,
        maxAge: 0.78,
      });
      if (leveledUp) {
        r.levelUpBanner = 2.4;
        r.levelUpText = `⭐ УРОВЕНЬ ОРУЖИЯ ${state.weaponSkill.level} / ${MAX_WEAPON_LEVEL}!`;
        if (window.MurinoAudio) window.MurinoAudio.playFullHpChime(audioCtx, settings.sfxVol);
      }
      // Make sure another target rolls in smoothly after hit
      const rem = r.targets.filter((t) => !t.falling).length;
      if (rem === 0 && r.spawnTimer > 0.35) r.spawnTimer = 0.35;
    } else {
      // Bullet hit concrete backstop / dusty spark on range wall
      for (let k = 0; k < 6; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 85;
        r.particles.push({
          x: shotX,
          y: shotY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          col: k < 2 ? "#fde047" : "#71717a",
          size: 1.8 + Math.random() * 1.8,
          age: 0,
          maxAge: 0.25 + Math.random() * 0.15,
        });
      }
    }

    // Apply sharp AK vertical kick & subtle horizontal shake
    r.recoilY = Math.max(-34, r.recoilY - (6.5 + Math.random() * 4.5));
    r.recoilX = Math.max(-16, Math.min(16, r.recoilX + (Math.random() - 0.5) * 6));

    if (r.ammo <= 0) startRangeReload();
    syncRangeHud();
  }

  function updateShootingRange(dt) {
    const r = state.range;
    if (!r.open) return;

    r.recoilKick = Math.max(0, r.recoilKick - dt * 9.5);
    r.muzzleFlash = Math.max(0, r.muzzleFlash - dt);
    r.roomLight = Math.max(0, r.roomLight - dt);
    r.hitMarkerTimer = Math.max(0, r.hitMarkerTimer - dt);
    r.missFlash = Math.max(0, r.missFlash - dt);
    r.levelUpBanner = Math.max(0, r.levelUpBanner - dt);
    r.recoilX *= Math.max(0, 1 - dt * 11);
    r.recoilY *= Math.max(0, 1 - dt * 9);

    if (r.fireCd > 0) r.fireCd = Math.max(0, r.fireCd - dt);
    if (r.reloading) {
      r.reloadTimer -= dt;
      if (r.reloadTimer <= 0) {
        r.reloading = false;
        r.ammo = r.maxAmmo;
        syncRangeHud();
      }
    }

    if (r.phase === "playing") {
      if (r.mouseDown && r.fireCd <= 0 && !r.reloading) {
        shootRangeWeapon();
      }

      r.spawnTimer -= dt;
      if (r.spawnTimer <= 0) {
        r.spawnTimer = 0.32 + Math.random() * 0.48;
        spawnRangeTarget();
      }

      for (let i = r.targets.length - 1; i >= 0; i--) {
        const t = r.targets[i];
        if (t.falling) {
          t.fallT += dt * 3.8;
          if (t.fallT >= 1.0) {
            r.targets.splice(i, 1);
          }
          continue;
        }
        t.x += t.dir * t.speed * dt;
        t.swayPhase += dt * 4.5;
        const missed = t.dir > 0 ? t.x > t.endX : t.x < t.endX;
        if (missed) {
          r.targets.splice(i, 1);
          r.misses += 1;
          r.missFlash = 0.35;
          if (window.MurinoAudio) window.MurinoAudio.playRangeMiss(audioCtx, settings.sfxVol);
          syncRangeHud();
          if (r.misses > r.maxMisses) {
            finishRangeSession(true);
            break;
          }
        }
      }
    }

    // Update brass shells physics
    for (let i = r.shells.length - 1; i >= 0; i--) {
      const sh = r.shells[i];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += 1250 * dt;
      sh.rot += sh.vrot * dt;
      sh.age += dt;
      if (!sh.bounced && sh.y >= 648) {
        sh.y = 648;
        sh.vy = -Math.abs(sh.vy) * 0.38;
        sh.vx *= 0.6;
        sh.bounced = true;
      }
      if (sh.age > 1.3 || sh.x > 1310 || sh.y > 740) r.shells.splice(i, 1);
    }

    for (let i = r.particles.length - 1; i >= 0; i--) {
      const pt = r.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.age += dt;
      if (pt.age >= pt.maxAge) r.particles.splice(i, 1);
    }

    for (let i = r.smoke.length - 1; i >= 0; i--) {
      const sm = r.smoke[i];
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.rad += dt * 22;
      sm.age += dt;
      if (sm.age >= sm.maxAge) r.smoke.splice(i, 1);
    }

    for (let i = r.popups.length - 1; i >= 0; i--) {
      const pp = r.popups[i];
      pp.y -= 36 * dt;
      pp.age += dt;
      if (pp.age >= pp.maxAge) r.popups.splice(i, 1);
    }
  }

  function drawShootingRange() {
    const r = state.range;
    if (!r.open || !rangeCtx) return;
    const c = rangeCtx;
    c.clearRect(0, 0, 1280, 720);

    // 1. Concrete Shooting Range Photo Backdrop
    if (sprites.rangeBg.complete && sprites.rangeBg.naturalWidth > 0) {
      c.drawImage(sprites.rangeBg, 0, 0, 1280, 720);
    } else {
      c.fillStyle = "#18181b";
      c.fillRect(0, 0, 1280, 720);
    }

    // Muzzle flash warm ambient illumination bouncing off concrete walls & floor
    if (r.roomLight > 0) {
      const lumA = (r.roomLight / 0.065) * 0.24;
      const gRoom = c.createRadialGradient(780, 480, 40, 640, 360, 620);
      gRoom.addColorStop(0, `rgba(255, 196, 110, ${lumA})`);
      gRoom.addColorStop(1, "rgba(255, 140, 50, 0)");
      c.fillStyle = gRoom;
      c.fillRect(0, 0, 1280, 720);
    }

    // 2. Render Targets back-to-front by chain depth (Rail 2 -> 1 -> 0), clipped to each chain corridor
    for (let railIdx = 2; railIdx >= 0; railIdx--) {
      const rail = RANGE_RAILS[railIdx];
      const railTargets = r.targets.filter((t) => t.railIdx === railIdx);
      if (railTargets.length === 0) continue;

      c.save();
      c.beginPath();
      c.rect(rail.clipX0, rail.railY - 16, rail.clipX1 - rail.clipX0, 520);
      c.clip();

      for (const tgt of railTargets) {
        const drawW = 300 * tgt.scale;
        const drawH = 490 * tgt.scale;
        const foldCos = tgt.falling ? Math.max(0.10, Math.cos(tgt.fallT * 1.48)) : 1.0;
        const swayAng = tgt.falling ? 0 : Math.sin(tgt.swayPhase) * 0.025 * tgt.dir;
        const visH = drawH * foldCos;

        // Ground shadow on concrete floor below target
        c.fillStyle = `rgba(0, 0, 0, ${0.34 * foldCos})`;
        c.beginPath();
        c.ellipse(tgt.x, tgt.railY + drawH + 10 * tgt.scale, drawW * 0.38, 9 * tgt.scale, 0, 0, Math.PI * 2);
        c.fill();

        // Steel trolley roller riding along the overhead steel chain
        c.fillStyle = "#52525b";
        c.fillRect(tgt.x - 10 * tgt.scale, tgt.railY - 7 * tgt.scale, 20 * tgt.scale, 9 * tgt.scale);
        c.fillStyle = "#18181b";
        c.beginPath();
        c.arc(tgt.x - 5 * tgt.scale, tgt.railY - 3 * tgt.scale, 3.2 * tgt.scale, 0, Math.PI * 2);
        c.arc(tgt.x + 5 * tgt.scale, tgt.railY - 3 * tgt.scale, 3.2 * tgt.scale, 0, Math.PI * 2);
        c.fill();

        c.save();
        c.translate(tgt.x, tgt.railY);
        c.rotate(swayAng);
        if (railIdx === 2) c.globalAlpha = 0.88; // slight distance haze
        if (railIdx === 1) c.globalAlpha = 0.94;
        if (sprites.fogTarget.complete && sprites.fogTarget.naturalWidth > 0) {
          c.drawImage(sprites.fogTarget, -drawW / 2, 0, drawW, visH);
        }
        // Subtle distance dim + bullet holes pinned on target surface
        for (const hole of tgt.holes) {
          const hx = hole.u * drawW;
          const hy = hole.v * visH;
          c.fillStyle = "#09090b";
          c.beginPath();
          c.arc(hx, hy, Math.max(2.2, 4.8 * tgt.scale), 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = "#78716c";
          c.lineWidth = 1.2;
          c.stroke();
        }
        c.restore();
      }
      c.restore();
    }

    // 3. Re-paint foreground acoustic foam pillars & shooting bench from rangeBg OVER corridor edges
    //    so targets physically slide out from behind walls and drop behind the bench!
    if (sprites.rangeBg.complete && sprites.rangeBg.naturalWidth > 0) {
      c.drawImage(sprites.rangeBg, 0, 0, 244, 720, 0, 0, 244, 720);
      c.drawImage(sprites.rangeBg, 1084, 0, 196, 720, 1084, 0, 196, 720);
      c.drawImage(sprites.rangeBg, 220, 626, 880, 94, 220, 626, 880, 94);
    }

    // 4. Particles & Gunpowder Smoke & Popups
    for (const pt of r.particles) {
      c.globalAlpha = Math.max(0, 1 - pt.age / pt.maxAge);
      c.fillStyle = pt.col;
      c.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    c.globalAlpha = 1;

    for (const sm of r.smoke) {
      const al = Math.max(0, (1 - sm.age / sm.maxAge) * 0.24);
      c.fillStyle = `rgba(212, 212, 216, ${al})`;
      c.beginPath();
      c.arc(sm.x, sm.y, sm.rad, 0, Math.PI * 2);
      c.fill();
    }

    for (const pp of r.popups) {
      c.save();
      c.globalAlpha = Math.max(0, 1 - pp.age / pp.maxAge);
      c.font = "bold 16px Courier New";
      c.textAlign = "center";
      c.fillStyle = "#000000";
      c.fillText(pp.text, pp.x + 1, pp.y + 1);
      c.fillStyle = pp.color;
      c.fillText(pp.text, pp.x, pp.y);
      c.restore();
    }

    // 5. Ejected Spinning Brass 7.62 Casings
    for (const sh of r.shells) {
      c.save();
      c.translate(sh.x, sh.y);
      c.rotate(sh.rot);
      c.fillStyle = "#eab308";
      c.fillRect(-5, -2, 10, 4);
      c.fillStyle = "#a16207";
      c.fillRect(2, -2, 3, 4);
      c.restore();
    }

    // 6. FPS AK-47 Viewmodel + Realistic Multi-Point Muzzle Flash
    const swayX = Math.sin(performance.now() * 0.0022) * 3;
    const akW = 540;
    const akH = 274;
    const akDrawX = 920 + (r.aimX - 640) * 0.33 + r.recoilX * 1.1 + swayX - akW * 0.52;
    const akDrawY = 474 + (r.aimY - 360) * 0.22 + r.recoilKick * 24 + (r.reloading ? Math.sin(r.reloadTimer * 7.5) * 44 : 0);
    const tipX = akDrawX + akW * 0.375;
    const tipY = akDrawY + akH * 0.055;

    if (r.muzzleFlash > 0) {
      const fSc = (r.muzzleFlash / 0.055) * (0.85 + Math.random() * 0.35);
      c.save();
      c.translate(tipX, tipY);
      const flG = c.createRadialGradient(0, 0, 2, 0, 0, 52 * fSc);
      flG.addColorStop(0, "rgba(255, 255, 230, 0.96)");
      flG.addColorStop(0.35, "rgba(251, 191, 36, 0.78)");
      flG.addColorStop(1, "rgba(239, 68, 68, 0)");
      c.fillStyle = flG;
      c.beginPath();
      c.arc(0, 0, 52 * fSc, 0, Math.PI * 2);
      c.fill();
      for (let ray = 0; ray < 5; ray++) {
        c.rotate(Math.PI / 2.5 + ray * 0.35);
        c.fillStyle = "rgba(254, 240, 138, 0.8)";
        c.beginPath();
        c.moveTo(0, -4 * fSc);
        c.lineTo(38 * fSc, 0);
        c.lineTo(0, 4 * fSc);
        c.fill();
      }
      c.restore();
    }

    if (sprites.rangeAk.complete && sprites.rangeAk.naturalWidth > 0) {
      c.save();
      const pivotX = akDrawX + akW * 0.78;
      const pivotY = akDrawY + akH * 0.85;
      c.translate(pivotX, pivotY);
      c.rotate((r.aimX - 640) * 0.00022 - r.recoilKick * 0.045);
      c.drawImage(sprites.rangeAk, -akW * 0.78, -akH * 0.85, akW, akH);
      c.restore();
    }

    // 7. Tactical Crosshair + Recoil Bloom + Hitmarker + Red Miss Edge Flash
    const cx = r.aimX + r.recoilX;
    const cy = r.aimY + r.recoilY;
    const spread = 6 + r.recoilKick * 12;

    if (r.phase === "playing") {
      c.save();
      c.strokeStyle = "rgba(254, 240, 138, 0.92)";
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(cx - spread - 10, cy); c.lineTo(cx - spread, cy);
      c.moveTo(cx + spread, cy); c.lineTo(cx + spread + 10, cy);
      c.moveTo(cx, cy - spread - 10); c.lineTo(cx, cy - spread);
      c.moveTo(cx, cy + spread); c.lineTo(cx, cy + spread + 10);
      c.stroke();
      c.fillStyle = "#ef4444";
      c.beginPath();
      c.arc(cx, cy, 2.2, 0, Math.PI * 2);
      c.fill();

      if (r.hitMarkerTimer > 0) {
        c.strokeStyle = r.hitMarkerCrit ? "#ef4444" : "#f4f4f5";
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(cx - 11, cy - 11); c.lineTo(cx - 4, cy - 4);
        c.moveTo(cx + 11, cy - 11); c.lineTo(cx + 4, cy - 4);
        c.moveTo(cx - 11, cy + 11); c.lineTo(cx - 4, cy + 4);
        c.moveTo(cx + 11, cy + 11); c.lineTo(cx + 4, cy + 4);
        c.stroke();
      }
      c.restore();
    }

    if (r.missFlash > 0) {
      c.fillStyle = `rgba(220, 38, 38, ${(r.missFlash / 0.35) * 0.28})`;
      c.fillRect(0, 0, 1280, 720);
    }

    if (r.levelUpBanner > 0) {
      c.save();
      c.globalAlpha = Math.min(1, r.levelUpBanner);
      c.fillStyle = "rgba(18, 12, 8, 0.92)";
      c.fillRect(360, 88, 560, 38);
      c.strokeStyle = "#f59e0b";
      c.lineWidth = 2;
      c.strokeRect(360, 88, 560, 38);
      c.fillStyle = "#fde047";
      c.font = "bold 18px Courier New";
      c.textAlign = "center";
      c.fillText(r.levelUpText, 640, 113);
      c.restore();
    }
  }

  if (openRangeBtn) {
    openRangeBtn.addEventListener("click", () => {
      unlockAudio();
      tryEnterShootingRange(false);
    });
  }
  if (rangeStartBtn) {
    rangeStartBtn.addEventListener("click", () => {
      unlockAudio();
      state.weaponSkill.tutorialSeen = true;
      saveWeaponSkill();
      startRangeSession();
    });
  }
  if (rangeRetryBtn) {
    rangeRetryBtn.addEventListener("click", () => {
      unlockAudio();
      tryEnterShootingRange(true);
    });
  }
  if (rangeCloseBtn) rangeCloseBtn.addEventListener("click", closeShootingRange);
  if (rangeExitBtn) rangeExitBtn.addEventListener("click", closeShootingRange);

  if (rangeCanvas) {
    const updateRangeAimFromEvent = (ev) => {
      const rect = rangeCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.range.aimX = Math.max(0, Math.min(1280, ((ev.clientX - rect.left) / rect.width) * 1280));
      state.range.aimY = Math.max(0, Math.min(720, ((ev.clientY - rect.top) / rect.height) * 720));
    };
    rangeCanvas.addEventListener("mousemove", updateRangeAimFromEvent);
    rangeCanvas.addEventListener("mousedown", (ev) => {
      if (ev.button !== 0) return;
      unlockAudio();
      updateRangeAimFromEvent(ev);
      state.range.mouseDown = true;
      shootRangeWeapon();
    });
    window.addEventListener("mouseup", () => {
      state.range.mouseDown = false;
    });
    rangeCanvas.addEventListener("touchstart", (ev) => {
      if (ev.touches && ev.touches[0]) {
        unlockAudio();
        updateRangeAimFromEvent(ev.touches[0]);
        shootRangeWeapon();
      }
    }, { passive: true });
  }

  // ===== FOG CASINO SLOT MACHINE SYSTEM =====
  const SLOT_STRIP_ORDER = ["banana", "plum", "grape", "seven", "fog"];
  // Exact clockwise ring of 32 marquee bulbs around "FOG CASINO" on slot_front.png (544x752)
  const SLOT_FRONT_BULBS = [
    [39, 32], [73, 26], [107, 26], [141, 26], [175, 26], [210, 26], [244, 26], [281, 26],
    [317, 26], [353, 26], [390, 26], [422, 26], [449, 32],
    [458, 58], [458, 82], [458, 106], [449, 131],
    [422, 137], [390, 137], [353, 137], [317, 137], [281, 137], [244, 137], [208, 137],
    [171, 137], [136, 137], [100, 137], [66, 137], [39, 131],
    [32, 106], [32, 82], [32, 57],
  ];

  function getSlotSprite(sym) {
    if (sym === "banana") return sprites.symBanana;
    if (sym === "plum") return sprites.symPlum;
    if (sym === "grape") return sprites.symGrape;
    if (sym === "seven") return sprites.sym777;
    return sprites.symFog;
  }

  function syncCasinoHud() {
    const c = state.casino;
    if (casinoBalanceEl) casinoBalanceEl.textContent = String(state.follars);
    if (casinoBetValEl) casinoBetValEl.textContent = String(c.bet);
    if (casinoStatsMiniEl) casinoStatsMiniEl.textContent = `Спинов: ${c.spinsCount} • Выиграно: ${c.totalWon} $F`;
    if (casinoBetPresets) {
      const btns = casinoBetPresets.querySelectorAll(".casino-bet-btn");
      btns.forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.bet) === c.bet);
        b.disabled = c.spinning || c.jackpotActive || c.jackpotDialogOpen;
      });
    }
    if (casinoBetMinus) casinoBetMinus.disabled = c.spinning || c.bet <= 50;
    if (casinoBetPlus) casinoBetPlus.disabled = c.spinning || c.bet >= 300;
    if (casinoLeverHint) {
      casinoLeverHint.classList.toggle("hidden", c.spinning || c.jackpotActive || c.jackpotDialogOpen);
    }
  }

  function setCasinoBet(val) {
    const c = state.casino;
    if (c.spinning || c.jackpotActive || c.jackpotDialogOpen) return;
    c.bet = Math.max(50, Math.min(300, Math.round(val / 10) * 10));
    syncCasinoHud();
  }

  function setCasinoStatus(text, kind = "idle") {
    if (!casinoStatusEl) return;
    casinoStatusEl.textContent = text;
    casinoStatusEl.className = "casino-status" + (kind && kind !== "idle" ? ` ${kind}` : "");
  }

  function stopCasinoMellReaction() {
    const c = state.casino;
    if (c.mellHideTimer) {
      clearTimeout(c.mellHideTimer);
      c.mellHideTimer = null;
    }
    if (casinoMellVideo) {
      try {
        casinoMellVideo.pause();
        casinoMellVideo.currentTime = 0;
      } catch (_) {}
      casinoMellVideo.classList.add("hidden");
    }
  }

  function playCasinoMellReaction(kind) {
    if (!casinoMellVideo) return;
    const srcMap = {
      banana: "assets/casino_mell_banana.webm",
      plum: "assets/casino_mell_plum.webm",
      grape: "assets/casino_mell_grape.webm",
      gandon: "assets/casino_mell_gandon.webm",
    };
    const src = srcMap[kind];
    if (!src) return;
    stopCasinoMellReaction();
    casinoMellVideo.src = src;
    casinoMellVideo.muted = false;
    casinoMellVideo.volume = Math.min(1, Math.max(0.55, settings.voiceVol || settings.sfxVol || 0.9));
    casinoMellVideo.classList.remove("hidden");
    const hideSelf = () => {
      stopCasinoMellReaction();
    };
    casinoMellVideo.onended = hideSelf;
    casinoMellVideo.play().catch(() => {});
    state.casino.mellHideTimer = setTimeout(hideSelf, kind === "gandon" ? 2100 : 1750);
  }

  function openCasinoSlot() {
    if (!casinoOverlay) return;
    const c = state.casino;
    c.open = true;
    c.spinning = false;
    c.leverPull = 0;
    c.leverAnimTimer = 0;
    c.reelStopped = [true, true, true];
    c.reelSpeeds = [0, 0, 0];
    c.flashWinTimer = 0;
    c.jackpotActive = false;
    c.jackpotDialogOpen = false;
    keys.clear();
    stopCasinoMellReaction();
    setCasinoStatus("Выбери ставку 50–300 $F и потяни рычаг справа!", "idle");
    syncCasinoHud();
    casinoOverlay.classList.remove("hidden");
  }

  function closeCasinoSlot() {
    const c = state.casino;
    if (c.jackpotActive || c.jackpotDialogOpen) return;
    c.open = false;
    c.spinning = false;
    c.leverPull = 0;
    stopCasinoMellReaction();
    if (casinoCabinetWrap) casinoCabinetWrap.classList.remove("shaking");
    if (casinoOverlay) casinoOverlay.classList.add("hidden");
  }

  // Mathematically balanced odds: player gets regular small wins, cannot bankrupt Fog in 2 spins!
  function rollCasinoOutcome() {
    const r = Math.random();
    const fruits = ["banana", "plum", "grape"];
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    // 0.10% -> 3x 777 (x100 Jackpot)
    if (r < 0.0010) {
      return { kind: "jackpot", symbols: ["seven", "seven", "seven"], mult: 100 };
    }
    // 4.50% -> 3x Grape (x3)
    if (r < 0.0460) {
      return { kind: "grape", symbols: ["grape", "grape", "grape"], mult: 3 };
    }
    // 10.50% -> 3x Plum (x2)
    if (r < 0.1510) {
      return { kind: "plum", symbols: ["plum", "plum", "plum"], mult: 2 };
    }
    // 22.00% -> 3x Banana (x1.5)
    if (r < 0.3710) {
      return { kind: "banana", symbols: ["banana", "banana", "banana"], mult: 1.5 };
    }
    // 6.50% -> 3x Fog (-100 $F penalty + "блядь гандон")
    if (r < 0.4360) {
      return { kind: "fog_triple", symbols: ["fog", "fog", "fog"], penalty: 100 };
    }
    // 29.00% -> 1x Fog + 2x fruits ("блядь гандон")
    if (r < 0.7260) {
      const f1 = pick(fruits);
      // 45% teaser: matching pair of fruits spoiled by Fog on reel 3!
      const f2 = Math.random() < 0.45 ? f1 : pick(fruits);
      const syms = Math.random() < 0.45 ? [f1, f2, "fog"] : [f1, "fog", f2];
      // Shuffle occasionally so Fog can hit reel 1, 2 or 3
      if (Math.random() < 0.3) {
        const tmp = syms[0]; syms[0] = syms[syms.length - 1]; syms[syms.length - 1] = tmp;
      }
      return { kind: "fog_one", symbols: syms, mult: 0 };
    }
    // 27.40% -> Mixed fruits / non-winning combination (plus rare 2x 777 tease!)
    if (Math.random() < 0.06) {
      return { kind: "miss", symbols: ["seven", "seven", pick(fruits)], mult: 0 };
    }
    const a = pick(fruits);
    const b = pick(fruits);
    let d = pick(fruits);
    if (a === b && b === d) {
      d = fruits[(fruits.indexOf(a) + 1) % fruits.length];
    }
    return { kind: "miss", symbols: [a, b, d], mult: 0 };
  }

  function triggerCasinoSpin() {
    const c = state.casino;
    if (!c.open || c.spinning || c.jackpotActive || c.jackpotDialogOpen) return;
    if (state.follars < c.bet) {
      setCasinoStatus(`Мало фолларов! Нужно минимум ${c.bet} $F.`, "loss");
      if (window.MurinoAudio) window.MurinoAudio.playSlotFogPenalty(audioCtx, settings.sfxVol);
      return;
    }
    unlockAudio();
    stopCasinoMellReaction();
    if (casinoCabinetWrap) casinoCabinetWrap.classList.remove("shaking");

    state.follars -= c.bet;
    try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
    updateFollarsHUD(false);

    c.spinning = true;
    c.spinsCount += 1;
    c.leverAnimTimer = 0.46;
    c.leverPull = 1;
    c.spinElapsed = 0;
    c.flashWinTimer = 0;
    c.targetOutcome = c.spinsCount === 5
      ? { kind: "jackpot", symbols: ["seven", "seven", "seven"], mult: 100 }
      : rollCasinoOutcome();
    c.reelStopped = [false, false, false];
    c.reelSpeeds = [17.5, 19.2, 21.0];
    c.tickAcc = [0, 0, 0];
    const hasTwoSevens = c.targetOutcome.symbols[0] === "seven" && c.targetOutcome.symbols[1] === "seven";
    c.reelStopTimes = hasTwoSevens ? [1.0, 1.75, 2.95] : [0.95, 1.55, 2.25];

    if (window.MurinoAudio) window.MurinoAudio.playSlotLeverPull(audioCtx, settings.sfxVol);
    setCasinoStatus(`Ставка ${c.bet} $F принята! Барабаны крутятся…`, "idle");
    syncCasinoHud();
  }

  function resolveCasinoSpinOutcome() {
    const c = state.casino;
    const out = c.targetOutcome;
    c.spinning = false;
    c.reelSymbols = [...out.symbols];
    c.lastResultKind = out.kind;

    if (out.kind === "jackpot") {
      const winAmt = Math.round(c.bet * 100);
      state.follars += winAmt;
      c.totalWon += winAmt;
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(true);
      c.flashWinTimer = 4.0;
      setCasinoStatus(`🚨 ДЖЕКПОТ 777 x100!! +${winAmt} $F!!`, "jackpot");
      syncCasinoHud();
      triggerCasinoJackpot(winAmt);
      return;
    }

    if (out.kind === "banana" || out.kind === "plum" || out.kind === "grape") {
      const winAmt = Math.round(c.bet * out.mult);
      state.follars += winAmt;
      c.totalWon += winAmt;
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(true);
      c.flashWinTimer = 1.8;
      const tier = out.kind === "grape" ? 3 : out.kind === "plum" ? 2 : 1;
      const nameRu = out.kind === "grape" ? "ВИНОГРАД x3" : out.kind === "plum" ? "СЛИВЫ x2" : "БАНАНЫ x1.5";
      setCasinoStatus(`🔥 ${nameRu}! Выигрыш +${winAmt} $F!`, "win");
      if (window.MurinoAudio) window.MurinoAudio.playSlotWin(audioCtx, settings.sfxVol, tier);
      if (casinoCabinetWrap) {
        casinoCabinetWrap.classList.add("shaking");
        setTimeout(() => { if (casinoCabinetWrap) casinoCabinetWrap.classList.remove("shaking"); }, 520);
      }
      playCasinoMellReaction(out.kind);
    } else if (out.kind === "fog_triple") {
      const lost = Math.min(state.follars, 100);
      state.follars = Math.max(0, state.follars - 100);
      try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
      updateFollarsHUD(false);
      c.flashWinTimer = 1.6;
      setCasinoStatus(`👁️ ТРИ ФОГА!! НЕВЕЗЕНИЕ: списано -${lost} $F!`, "loss");
      if (window.MurinoAudio) window.MurinoAudio.playSlotFogPenalty(audioCtx, settings.sfxVol);
      if (casinoCabinetWrap) {
        casinoCabinetWrap.classList.add("shaking");
        setTimeout(() => { if (casinoCabinetWrap) casinoCabinetWrap.classList.remove("shaking"); }, 650);
      }
      playCasinoMellReaction("gandon");
    } else if (out.kind === "fog_one") {
      setCasinoStatus(`👁️ Выпал ФОГ с фруктами! Проигрыш!`, "loss");
      if (window.MurinoAudio) window.MurinoAudio.playSlotFogPenalty(audioCtx, settings.sfxVol);
      playCasinoMellReaction("gandon");
    } else {
      setCasinoStatus(`Мимо! Попробуй потянуть рычаг ещё раз.`, "loss");
    }
    syncCasinoHud();
  }

  function triggerCasinoJackpot(winAmt) {
    const c = state.casino;
    c.jackpotActive = true;
    c.jackpotWinAmt = winAmt;
    c.jackpotTime = 0;
    c.jackpotParticles = [];
    for (let i = 0; i < 160; i++) {
      c.jackpotParticles.push({
        x: Math.random(),
        y: Math.random() - 1,
        vx: (Math.random() - 0.5) * 0.42,
        vy: 0.32 + Math.random() * 0.72,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 14,
        size: 10 + Math.random() * 18,
        kind: i % 3 === 0 ? "777" : i % 2 === 0 ? "coin" : "spark",
        hue: (i * 29) % 360,
      });
    }
    if (casinoJackpotPayoutEl) casinoJackpotPayoutEl.textContent = `+${winAmt} $F!!`;
    if (casinoJackpotOverlay) casinoJackpotOverlay.classList.remove("hidden");
    if (casinoJackpotSkipBtn) casinoJackpotSkipBtn.classList.add("hidden");
    setTimeout(() => {
      if (state.casino.jackpotActive && casinoJackpotSkipBtn) {
        casinoJackpotSkipBtn.classList.remove("hidden");
      }
    }, 2200);
    if (window.MurinoAudio) window.MurinoAudio.playSlotJackpotAlarm(audioCtx, settings.sfxVol);
    if (casinoJackpotVideo) {
      casinoJackpotVideo.muted = false;
      casinoJackpotVideo.volume = 1.0;
      casinoJackpotVideo.currentTime = 0;
      casinoJackpotVideo.onended = () => finishCasinoJackpotVideo();
      casinoJackpotVideo.play().catch(() => {
        setTimeout(() => finishCasinoJackpotVideo(), 3500);
      });
    }
  }

  function finishCasinoJackpotVideo() {
    const c = state.casino;
    if (!c.jackpotActive) return;
    c.jackpotActive = false;
    c.jackpotDialogOpen = true;
    if (casinoJackpotVideo) {
      try { casinoJackpotVideo.pause(); casinoJackpotVideo.currentTime = 0; } catch (_) {}
    }
    if (casinoJackpotOverlay) casinoJackpotOverlay.classList.add("hidden");
    if (casinoFogWinAmtEl) casinoFogWinAmtEl.textContent = `+${c.jackpotWinAmt} $F`;
    if (casinoJackpotDialog) casinoJackpotDialog.classList.remove("hidden");
  }

  function drawJackpotChaosFx(dt) {
    const c = state.casino;
    if (!c.jackpotActive || !casinoJackpotFxCtx || !casinoJackpotFxCanvas) return;
    const cw = (casinoJackpotFxCanvas.width = window.innerWidth);
    const ch = (casinoJackpotFxCanvas.height = window.innerHeight);
    const fx = casinoJackpotFxCtx;
    c.jackpotTime += dt;
    fx.clearRect(0, 0, cw, ch);

    // Screaming rainbow strobe edge vignette + shockwaves
    const pulse = 0.5 + 0.5 * Math.sin(c.jackpotTime * 28);
    const ringR = ((c.jackpotTime * 950) % Math.max(cw, ch)) + 40;
    fx.save();
    fx.strokeStyle = `hsla(${Math.floor(c.jackpotTime * 360) % 360}, 100%, 60%, ${0.75 * pulse})`;
    fx.lineWidth = 14;
    fx.beginPath();
    fx.arc(cw / 2, ch / 2, ringR, 0, Math.PI * 2);
    fx.stroke();

    // Neon lightning bolts snapping across corners
    for (let b = 0; b < 4; b++) {
      if (Math.random() < 0.65) {
        fx.strokeStyle = b % 2 === 0 ? "rgba(250, 204, 21, 0.85)" : "rgba(239, 68, 68, 0.85)";
        fx.lineWidth = 3 + Math.random() * 4;
        fx.beginPath();
        let lx = b % 2 === 0 ? 0 : cw;
        let ly = Math.random() * ch;
        fx.moveTo(lx, ly);
        for (let seg = 1; seg <= 6; seg++) {
          lx += (b % 2 === 0 ? 1 : -1) * (cw / 6);
          ly += (Math.random() - 0.5) * 140;
          fx.lineTo(lx, ly);
        }
        fx.stroke();
      }
    }

    // Coin rain & "777" confetti chaos
    for (const pt of c.jackpotParticles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vr * dt;
      if (pt.y > 1.08) {
        pt.y = -0.06;
        pt.x = Math.random();
      }
      const px = pt.x * cw;
      const py = pt.y * ch;
      fx.save();
      fx.translate(px, py);
      fx.rotate(pt.rot);
      if (pt.kind === "coin") {
        fx.fillStyle = "#facc15";
        fx.strokeStyle = "#b45309";
        fx.lineWidth = 2;
        fx.beginPath();
        fx.arc(0, 0, pt.size * 0.55, 0, Math.PI * 2);
        fx.fill();
        fx.stroke();
        fx.fillStyle = "#78350f";
        fx.font = `bold ${Math.round(pt.size * 0.6)}px Arial`;
        fx.textAlign = "center";
        fx.textBaseline = "middle";
        fx.fillText("$F", 0, 1);
      } else if (pt.kind === "777") {
        fx.fillStyle = "#fef08a";
        fx.strokeStyle = "#dc2626";
        fx.lineWidth = 4;
        fx.font = `900 ${Math.round(pt.size * 1.15)}px Arial`;
        fx.textAlign = "center";
        fx.strokeText("777", 0, 0);
        fx.fillText("777", 0, 0);
      } else {
        fx.fillStyle = `hsl(${(pt.hue + c.jackpotTime * 320) % 360}, 100%, 60%)`;
        fx.fillRect(-pt.size * 0.5, -pt.size * 0.25, pt.size, pt.size * 0.5);
      }
      fx.restore();
    }
    fx.restore();
  }

  function updateCasino(dt) {
    const c = state.casino;
    c.lightPhase += dt * (c.spinning ? 18 : c.flashWinTimer > 0 ? 22 : 7.5);
    if (c.flashWinTimer > 0) c.flashWinTimer = Math.max(0, c.flashWinTimer - dt);

    if (c.leverAnimTimer > 0) {
      c.leverAnimTimer = Math.max(0, c.leverAnimTimer - dt);
      // Down fast, hold briefly, spring back up
      const p = 1 - c.leverAnimTimer / 0.46;
      c.leverPull = p < 0.35 ? p / 0.35 : Math.max(0, 1 - (p - 0.35) / 0.65);
    } else if (!c.spinning) {
      c.leverPull *= Math.max(0, 1 - dt * 12);
    }

    if (c.spinning) {
      c.spinElapsed += dt;
      let allStopped = true;
      for (let i = 0; i < 3; i++) {
        if (c.reelStopped[i]) continue;
        allStopped = false;
        const stopAt = c.reelStopTimes[i];
        const rem = stopAt - c.spinElapsed;
        if (rem <= 0) {
          c.reelStopped[i] = true;
          const targetIdx = SLOT_STRIP_ORDER.indexOf(c.targetOutcome.symbols[i]);
          c.reelOffsets[i] = targetIdx;
          c.reelSpeeds[i] = 0;
          const twoSevensLock =
            i === 1 && c.targetOutcome.symbols[0] === "seven" && c.targetOutcome.symbols[1] === "seven";
          if (window.MurinoAudio) window.MurinoAudio.playSlotReelStop(audioCtx, settings.sfxVol, i, twoSevensLock);
        } else {
          const brake = rem < 0.36 ? 0.35 + 0.65 * (rem / 0.36) : 1;
          c.reelOffsets[i] = (c.reelOffsets[i] + c.reelSpeeds[i] * brake * dt) % SLOT_STRIP_ORDER.length;
          c.tickAcc[i] += c.reelSpeeds[i] * brake * dt;
          if (c.tickAcc[i] >= 1) {
            c.tickAcc[i] -= 1;
            if (window.MurinoAudio) window.MurinoAudio.playSlotReelTick(audioCtx, settings.sfxVol, 0.92 + i * 0.14);
          }
        }
      }
      if (allStopped) {
        resolveCasinoSpinOutcome();
      }
    }

    if (c.jackpotActive) {
      drawJackpotChaosFx(dt);
    }
  }

  function drawCasino() {
    if (!casinoCtx || !casinoCanvas) return;
    const c = state.casino;
    const ctxC = casinoCtx;
    const W = casinoCanvas.width;  // 560
    const H = casinoCanvas.height; // 752
    ctxC.clearRect(0, 0, W, H);

    // 1. Draw recessed cream/ivory spinning 3 reels behind slot_front.png glass bounds [72..416, 184..394]
    const winX = 74, winY = 186, winW = 340, winH = 206;
    ctxC.save();
    ctxC.beginPath();
    ctxC.rect(winX, winY, winW, winH);
    ctxC.clip();

    // Classic slot drum gradient
    const bgDrum = ctxC.createLinearGradient(0, winY, 0, winY + winH);
    bgDrum.addColorStop(0, "#3b352e");
    bgDrum.addColorStop(0.15, "#dcd2c0");
    bgDrum.addColorStop(0.5, "#faf4e6");
    bgDrum.addColorStop(0.85, "#dcd2c0");
    bgDrum.addColorStop(1, "#2f2a24");
    ctxC.fillStyle = bgDrum;
    ctxC.fillRect(winX, winY, winW, winH);

    const colW = winW / 3;
    const rowH = 128;
    const nSyms = SLOT_STRIP_ORDER.length;
    for (let i = 0; i < 3; i++) {
      const rx = winX + i * colW;
      const offset = c.reelOffsets[i];
      const baseIdx = Math.floor(offset);
      const frac = offset - baseIdx;
      // Draw 3 adjacent drum cells around center
      for (let k = -1; k <= 1; k++) {
        const symIdx = ((baseIdx + k) % nSyms + nSyms) % nSyms;
        const symName = SLOT_STRIP_ORDER[symIdx];
        const img = getSlotSprite(symName);
        const cy = winY + winH * 0.5 + (k - frac) * rowH;
        const distNorm = Math.min(1, Math.abs(cy - (winY + winH * 0.5)) / (winH * 0.65));
        const scaleY = 1 - distNorm * 0.25;
        ctxC.save();
        ctxC.globalAlpha = Math.max(0.25, 1 - distNorm * 0.65);
        if (img && img.complete && img.naturalWidth > 0) {
          const iconSz = 92;
          ctxC.translate(rx + colW / 2, cy);
          ctxC.scale(1, scaleY);
          ctxC.drawImage(img, -iconSz / 2, -iconSz / 2, iconSz, iconSz);
        }
        ctxC.restore();
      }
      // Subtle vertical reel separator groove
      if (i > 0) {
        ctxC.fillStyle = "rgba(40, 32, 24, 0.35)";
        ctxC.fillRect(rx - 1.5, winY, 3, winH);
      }
    }

    // Win/penalty highlight bar & recessed glass shadow
    if (c.flashWinTimer > 0) {
      ctxC.strokeStyle = c.lastResultKind === "fog_triple" ? "rgba(239, 68, 68, 0.92)" : "rgba(250, 204, 21, 0.92)";
      ctxC.lineWidth = 4;
      ctxC.strokeRect(winX + 4, winY + winH / 2 - 54, winW - 8, 108);
    }

    // Left/right inner shadow inside window recess
    const sideShadeL = ctxC.createLinearGradient(winX, 0, winX + 16, 0);
    sideShadeL.addColorStop(0, "rgba(0,0,0,0.52)");
    sideShadeL.addColorStop(1, "rgba(0,0,0,0)");
    ctxC.fillStyle = sideShadeL;
    ctxC.fillRect(winX, winY, 16, winH);
    const sideShadeR = ctxC.createLinearGradient(winX + winW - 16, 0, winX + winW, 0);
    sideShadeR.addColorStop(0, "rgba(0,0,0,0)");
    sideShadeR.addColorStop(1, "rgba(0,0,0,0.52)");
    ctxC.fillStyle = sideShadeR;
    ctxC.fillRect(winX + winW - 16, winY, 16, winH);

    const glassShade = ctxC.createLinearGradient(0, winY, 0, winY + winH);
    glassShade.addColorStop(0, "rgba(0,0,0,0.48)");
    glassShade.addColorStop(0.22, "rgba(0,0,0,0)");
    glassShade.addColorStop(0.78, "rgba(0,0,0,0)");
    glassShade.addColorStop(1, "rgba(0,0,0,0.52)");
    ctxC.fillStyle = glassShade;
    ctxC.fillRect(winX, winY, winW, winH);
    ctxC.restore();

    // 2. Draw mechanical front slot cabinet body
    if (sprites.slotFront.complete && sprites.slotFront.naturalWidth > 0) {
      ctxC.drawImage(sprites.slotFront, 0, 0, 544, 752);
    }

    // 3. Animate circular chasing & twinkling marquee bulbs around "FOG CASINO"
    const head = Math.floor(c.lightPhase) % SLOT_FRONT_BULBS.length;
    for (let i = 0; i < SLOT_FRONT_BULBS.length; i++) {
      const [bx, by] = SLOT_FRONT_BULBS[i];
      const distFw = (head - i + SLOT_FRONT_BULBS.length) % SLOT_FRONT_BULBS.length;
      const inChase = distFw < 5 || ((distFw + 16) % SLOT_FRONT_BULBS.length) < 5;
      const winStrobe = c.flashWinTimer > 0 && (Math.floor(c.lightPhase * 1.5) + i) % 2 === 0;
      const bright = winStrobe || inChase || ((Math.floor(c.lightPhase * 0.5) + i) % 4 === 0);
      ctxC.save();
      if (bright) {
        const isHot = c.flashWinTimer > 0 && c.lastResultKind === "fog_triple";
        const g = ctxC.createRadialGradient(bx, by, 1, bx, by, 15);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.35, isHot ? "rgba(248, 113, 113, 0.95)" : "rgba(253, 224, 71, 0.95)");
        g.addColorStop(1, isHot ? "rgba(220, 38, 38, 0)" : "rgba(245, 158, 11, 0)");
        ctxC.fillStyle = g;
        ctxC.beginPath();
        ctxC.arc(bx, by, 15, 0, Math.PI * 2);
        ctxC.fill();
      } else {
        ctxC.fillStyle = "rgba(40, 36, 30, 0.52)";
        ctxC.beginPath();
        ctxC.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctxC.fill();
      }
      ctxC.restore();
    }

    // 4. Draw articulated right-side lever (pivot at 485, 456)
    if (sprites.slotLever.complete && sprites.slotLever.naturalWidth > 0) {
      ctxC.save();
      const pivX = 485, pivY = 456;
      const pull = c.leverPull; // 0 = up, 1 = pulled down forward!
      ctxC.translate(pivX, pivY);
      // Perspective pull: shorten Y + tilt outward smoothly
      ctxC.rotate(pull * 0.24);
      ctxC.scale(1 + pull * 0.08, 1 - pull * 0.72);
      ctxC.translate(-pivX, -pivY);
      ctxC.drawImage(sprites.slotLever, 0, 0, 544, 752);
      ctxC.restore();
    }
  }

  // Bind Slot Machine & Jackpot DOM handlers
  if (casinoExitBtn) casinoExitBtn.addEventListener("click", closeCasinoSlot);
  if (casinoBetPresets) {
    casinoBetPresets.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".casino-bet-btn");
      if (btn) setCasinoBet(Number(btn.dataset.bet) || 50);
    });
  }
  if (casinoBetMinus) casinoBetMinus.addEventListener("click", () => setCasinoBet(state.casino.bet - 10));
  if (casinoBetPlus) casinoBetPlus.addEventListener("click", () => setCasinoBet(state.casino.bet + 10));
  if (casinoJackpotSkipBtn) casinoJackpotSkipBtn.addEventListener("click", finishCasinoJackpotVideo);
  if (casinoFogOkBtn) {
    casinoFogOkBtn.addEventListener("click", () => {
      state.casino.jackpotDialogOpen = false;
      if (casinoJackpotDialog) casinoJackpotDialog.classList.add("hidden");
      syncCasinoHud();
    });
  }

  if (casinoCanvas) {
    let leverDragStartY = null;
    let leverTriggered = false;
    const toCanvasPos = (ev) => {
      const rect = casinoCanvas.getBoundingClientRect();
      const clientX = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * casinoCanvas.width,
        y: ((clientY - rect.top) / rect.height) * casinoCanvas.height,
      };
    };
    const isLeverHit = (pt) => pt.x >= 435 && pt.y >= 170 && pt.y <= 510;
    casinoCanvas.addEventListener("pointerdown", (ev) => {
      unlockAudio();
      const pt = toCanvasPos(ev);
      if (isLeverHit(pt)) {
        leverDragStartY = pt.y;
        leverTriggered = false;
      }
    });
    window.addEventListener("pointermove", (ev) => {
      if (leverDragStartY === null || !state.casino.open || state.casino.spinning || leverTriggered) return;
      const pt = toCanvasPos(ev);
      const dy = pt.y - leverDragStartY;
      if (dy > 12) {
        state.casino.leverPull = Math.min(1, dy / 95);
        if (dy >= 42) {
          leverTriggered = true;
          leverDragStartY = null;
          triggerCasinoSpin();
        }
      }
    });
    window.addEventListener("pointerup", (ev) => {
      if (leverDragStartY !== null) {
        const pt = toCanvasPos(ev);
        const dy = pt.y - leverDragStartY;
        leverDragStartY = null;
        // Quick click on lever ball/shaft also pulls lever smoothly!
        if (!leverTriggered && (dy >= 42 || isLeverHit(pt))) {
          triggerCasinoSpin();
        } else if (!state.casino.spinning) {
          state.casino.leverPull = 0;
        }
      }
    });
  }

  // ===== MYTISHCHI FRUTIGER AERO & BACKROOMS LOGIC =====
  function hasBasinItem() {
    return state.inv.items.some((it) => it.id === "myt_basin");
  }

  function giveBasinItem() {
    if (hasBasinItem()) return false;
    const ok = addInvItem({
      id: "myt_basin",
      name: "Защитный тазик",
      img: "assets/mytishchi_basin.png",
      stackable: false,
      qty: 1,
      desc: "Защищает от Гидролитовой чумы в Мёртвой зоне! Клавиша [B] — сесть/слезть.",
    });
    if (ok) {
      if (!state.inv.hotbar[1]) state.inv.hotbar[1] = "myt_basin";
      else if (!state.inv.hotbar[2]) state.inv.hotbar[2] = "myt_basin";
      saveInv();
      syncQuickHotbarHUD();
    }
    return ok;
  }

  function hasChistolovItem() {
    return state.inv.items.some((it) => it.id === "weapon_chistolov");
  }

  function giveChistolovItem(autoEquip = true) {
    if (!hasChistolovItem()) {
      const ok = addInvItem({
        id: "weapon_chistolov",
        name: "Чистолов",
        img: "assets/chistolov.png",
        weaponType: "chistolov",
        stackable: false,
        qty: 1,
        desc: "Вакуумный пузыре-ловушечник Мойдодыра! Ловит до 6 грязней на Границе и переносит их в ванны Прачечной.",
      });
      if (!ok) return false;
      if (!state.inv.hotbar[0]) state.inv.hotbar[0] = "weapon_chistolov";
      else if (!state.inv.hotbar[1]) state.inv.hotbar[1] = "weapon_chistolov";
      else if (!state.inv.hotbar[2]) state.inv.hotbar[2] = "weapon_chistolov";
      saveInv();
    }
    if (autoEquip) {
      state.player.weapon = "chistolov";
      state.player.ammo = 1;
    }
    updateWeaponHUD();
    syncQuickHotbarHUD();
    syncChistolovHUD();
    if (state.invOpen) renderInventory();
    return true;
  }

  function syncChistolovHUD() {
    const hasGun = hasChistolovItem() || state.player.weapon === "chistolov";
    const count = state.myt.capturedGryazny ? state.myt.capturedGryazny.length : 0;
    if (chistolovPillEl) {
      chistolovPillEl.classList.toggle("hidden", !hasGun && count === 0);
    }
    if (chistolovCountEl) {
      chistolovCountEl.textContent = `${count}/${MAX_CHISTOLOV_CAP}`;
    }
  }

  function stopPomylsyaVideo() {
    state.myt.pomylsyaAnimTimer = 0;
    if (pomylsyaVideoOverlay) pomylsyaVideoOverlay.classList.add("hidden");
  }

  function drawPomylsyaVideoFrame() {
    if (!pomylsyaVideoCtx || !pomylsyaVideoCanvas) return;
    const c = pomylsyaVideoCtx;
    const cw = pomylsyaVideoCanvas.width || 280;
    const ch = pomylsyaVideoCanvas.height || 320;
    const t = state.time || 0;
    const prog = Math.max(0, 1 - state.myt.pomylsyaAnimTimer / 2.6);

    c.clearRect(0, 0, cw, ch);
    const sky = c.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, "#0284c7");
    sky.addColorStop(0.54, "#38bdf8");
    sky.addColorStop(0.62, "#bae6fd");
    sky.addColorStop(1, "#0ea5e9");
    c.fillStyle = sky;
    c.fillRect(0, 0, cw, ch);

    // Glossy water ripples near bottom
    c.strokeStyle = "rgba(255, 255, 255, 0.55)";
    c.lineWidth = 2;
    for (let r = 0; r < 2; r++) {
      c.beginPath();
      c.ellipse(cw / 2, ch - 26, 78 + r * 22 + Math.sin(t * 7 + r) * 5, 13 + r * 4, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // Floating soap bubbles
    for (let i = 0; i < 12; i++) {
      const bx = ((i * 41 + Math.sin(t * 2.2 + i) * 16) % cw + cw) % cw;
      const by = ((ch - ((t * 62 + i * 33) % (ch + 30))) + ch) % ch;
      const r = 6 + (i % 4) * 3;
      c.fillStyle = "rgba(255, 255, 255, 0.34)";
      c.beginPath();
      c.arc(bx, by, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "rgba(255, 255, 255, 0.8)";
      c.lineWidth = 1.2;
      c.stroke();
    }

    // Clean smiling guy in wash-basin ("Я помылся!")
    const talkOpen = Math.floor(t * 9) % 2 === 0;
    const frameImg = sprites.mytSwimmerBlue;
    if (frameImg && frameImg.complete && frameImg.naturalWidth > 0) {
      const fh = 195;
      const fw = (frameImg.naturalWidth / frameImg.naturalHeight) * fh;
      const bounceY = Math.abs(Math.sin(t * 10)) * 10;
      const tilt = Math.sin(t * 7) * 0.055;
      const sx = talkOpen ? 1.04 : 0.97;
      const sy = talkOpen ? 0.97 : 1.04;
      c.save();
      c.translate(cw / 2, ch - 22 - bounceY);
      c.rotate(tilt);
      c.scale(sx, sy);
      c.drawImage(frameImg, -fw / 2, -fh, fw, fh);
      c.restore();
    }

    c.save();
    c.font = "900 22px Tahoma, Arial";
    c.textAlign = "center";
    c.strokeStyle = "#0369a1";
    c.lineWidth = 5;
    const bannerY = 38 + Math.sin(t * 11) * 3;
    c.strokeText("✨ Я ПОМЫЛСЯ!", cw / 2, bannerY);
    c.fillStyle = "#ffffff";
    c.fillText("✨ Я ПОМЫЛСЯ!", cw / 2, bannerY);

    c.font = "900 18px Tahoma, Arial";
    c.strokeStyle = "#065f46";
    c.lineWidth = 4;
    c.strokeText(`+${state.myt.pomylsyaReward || 20} $F`, cw / 2, bannerY + 28);
    c.fillStyle = "#6ee7b7";
    c.fillText(`+${state.myt.pomylsyaReward || 20} $F`, cw / 2, bannerY + 28);

    c.fillStyle = "rgba(255, 255, 255, 0.35)";
    c.fillRect(14, ch - 10, cw - 28, 4);
    c.fillStyle = "#ffffff";
    c.fillRect(14, ch - 10, (cw - 28) * Math.min(1, prog), 4);
    c.restore();
  }

  function playPomylsyaVideo(reward = 20) {
    state.myt.pomylsyaReward = reward;
    state.myt.pomylsyaAnimTimer = 2.6;
    if (pomylsyaVideoCaption) {
      pomylsyaVideoCaption.textContent = `«Я ПОМЫЛСЯ!» • Мойдодыр начислил +${reward} $F`;
    }
    if (pomylsyaVideoOverlay) pomylsyaVideoOverlay.classList.remove("hidden");
    playMytPomylsyaSound();
    if (window.MurinoAudio) window.MurinoAudio.playMytSplash(audioCtx, settings.sfxVol);
    drawPomylsyaVideoFrame();
  }

  function updatePomylsyaVideo(dt) {
    if (state.myt.pomylsyaAnimTimer <= 0) return;
    state.myt.pomylsyaAnimTimer = Math.max(0, state.myt.pomylsyaAnimTimer - dt);
    drawPomylsyaVideoFrame();
    if (state.myt.pomylsyaAnimTimer <= 0) {
      stopPomylsyaVideo();
    }
  }

  function spawnBorderGryazen(count = 1) {
    if (!state.myt.gryazny) state.myt.gryazny = [];
    for (let i = 0; i < count; i++) {
      if (state.myt.gryazny.length >= 6) break;
      const isBig = Math.random() < 0.24;
      const gx = 540 + Math.random() * 2040;
      const gy = 435 + Math.random() * 215;
      state.myt.gryazny.push({
        id: Math.random().toString(36).slice(2),
        kind: isBig ? "big" : "normal",
        big: isBig,
        variant: isBig ? 0 : Math.floor(Math.random() * 4),
        reward: isBig ? 40 : 20,
        hp: isBig ? 2 : 1,
        maxHp: isBig ? 2 : 1,
        x: gx,
        y: gy,
        vx: (Math.random() < 0.5 ? -1 : 1) * (isBig ? 46 : 74),
        vy: (Math.random() - 0.5) * 34,
        dir: Math.random() < 0.5 ? -1 : 1,
        phase: Math.random() * Math.PI * 2,
        retargetTimer: 1.4 + Math.random() * 2.2,
        hitFlash: 0,
        captured: false,
      });
    }
  }

  function hitGryazenWithChistolov(gr, vx = 0) {
    if (!gr || gr.captured) return;
    if (state.myt.capturedGryazny.length >= MAX_CHISTOLOV_CAP) {
      state.popups.push({
        x: gr.x,
        y: gr.y - 95,
        text: `ЧИСТОЛОВ ПОЛОН (${MAX_CHISTOLOV_CAP}/${MAX_CHISTOLOV_CAP})!`,
        color: "#fbbf24",
        age: 0,
        maxAge: 1.2,
      });
      return;
    }
    gr.hp -= 1;
    gr.hitFlash = 0.28;
    if (vx !== 0) gr.x = Math.max(460, Math.min(2660, gr.x + Math.sign(vx) * 14));
    if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
    if (gr.hp > 0) {
      state.popups.push({
        x: gr.x,
        y: gr.y - 108,
        text: "🫧 ЕЩЁ РАЗ В ЧИСТОЛОВ!",
        color: "#7dd3fc",
        age: 0,
        maxAge: 0.9,
      });
      return;
    }
    gr.captured = true;
    state.myt.capturedGryazny.push({
      kind: gr.kind,
      variant: gr.variant,
      reward: gr.reward,
    });
    state.myt.gryazny = state.myt.gryazny.filter((item) => !item.captured);
    syncChistolovHUD();
    updateWeaponHUD();
    syncQuickHotbarHUD();
    if (state.invOpen) renderInventory();
    if (window.MurinoEffects) window.MurinoEffects.spawnHitSparks(gr.x, gr.y - 45, "#38bdf8", 18);
    state.popups.push({
      x: gr.x,
      y: gr.y - 105,
      text: gr.big
        ? `🫧 БОЛЬШОЙ ГРЯЗНЯ ПОЙМАН! (+40 $F) [${state.myt.capturedGryazny.length}/${MAX_CHISTOLOV_CAP}]`
        : `🫧 ГРЯЗНЯ ПОЙМАН! (+20 $F) [${state.myt.capturedGryazny.length}/${MAX_CHISTOLOV_CAP}]`,
      color: gr.big ? "#6ee7b7" : "#7dd3fc",
      age: 0,
      maxAge: 1.7,
    });
  }

  function completeTubWash(tub) {
    if (!tub || !tub.occupant) return;
    const reward = tub.occupant.reward || (tub.occupant.kind === "big" ? 40 : 20);
    const wasBig = tub.occupant.kind === "big";
    const tx = tub.x;
    const ty = tub.y;
    tub.occupant = null;
    tub.done = false;
    tub.washing = false;
    tub.timer = 0;

    state.follars += reward;
    state.myt.washedCount = (state.myt.washedCount || 0) + 1;
    try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
    try { localStorage.setItem("mellstroy_myt_washed_v1", String(state.myt.washedCount)); } catch (_) {}
    updateFollarsHUD(true);
    if (window.MurinoAudio) window.MurinoAudio.playCashRegister(audioCtx, settings.sfxVol);
    if (window.MurinoEffects) window.MurinoEffects.spawnHitSparks(tx, ty - 50, "#6ee7b7", 18);
    state.popups.push({
      x: tx,
      y: ty - 110,
      text: wasBig ? `✨ БОЛЬШОЙ ГРЯЗНЯ ОТМЫТ! +${reward} $F` : `✨ ГРЯЗНЯ ОТМЫТ! +${reward} $F`,
      color: "#6ee7b7",
      age: 0,
      maxAge: 2.0,
    });
    playPomylsyaVideo(reward);
  }

  function useLaundryTub(tubIdx) {
    const tub = state.myt.tubs[tubIdx];
    if (!tub) return;
    if (tub.done && tub.occupant) {
      completeTubWash(tub);
      return;
    }
    if (tub.occupant && !tub.done) {
      state.popups.push({
        x: tub.x,
        y: tub.y - 105,
        text: `🫧 МОЕТСЯ... ОСТАЛОСЬ ${Math.ceil(tub.timer)}с`,
        color: "#7dd3fc",
        age: 0,
        maxAge: 1.1,
      });
      return;
    }
    if (!state.myt.capturedGryazny || state.myt.capturedGryazny.length === 0) {
      state.popups.push({
        x: tub.x,
        y: tub.y - 105,
        text: hasChistolovItem()
          ? "🫧 ЧИСТОЛОВ ПУСТ! СХОДИ НА «ГРАНИЦУ» (СПРАВА)!"
          : "🧼 СНАЧАЛА ВОЗЬМИ «ЧИСТОЛОВ» У МОЙДОДЫРА!",
        color: "#fbbf24",
        age: 0,
        maxAge: 1.7,
      });
      return;
    }
    const nextGryazen = state.myt.capturedGryazny.shift();
    tub.occupant = nextGryazen;
    tub.washing = true;
    tub.done = false;
    tub.timer = 15;
    tub.dur = 15;
    syncChistolovHUD();
    updateWeaponHUD();
    syncQuickHotbarHUD();
    if (state.invOpen) renderInventory();
    if (window.MurinoAudio) window.MurinoAudio.playMytSplash(audioCtx, settings.sfxVol);
    if (window.MurinoEffects) window.MurinoEffects.spawnHitSparks(tub.x, tub.y - 45, "#bae6fd", 14);
    state.popups.push({
      x: tub.x,
      y: tub.y - 108,
      text: nextGryazen.kind === "big"
        ? "🛁 БОЛЬШОЙ ГРЯЗНЯ В ВАННЕ! МОЙКА 15с (+40 $F)"
        : "🛁 ГРЯЗНЯ В ВАННЕ! МОЙКА 15с (+20 $F)",
      color: "#7dd3fc",
      age: 0,
      maxAge: 1.8,
    });
  }

  function setMytSpeech(html, spring = true) {
    if (window.MurinoDialog && window.MurinoDialog.setLine("myt", html, { spring })) {
      return;
    }
    if (mytDialogSpeech) mytDialogSpeech.innerHTML = html;
  }

  function openMoyDodyrDialog() {
    const hasTool = hasChistolovItem();
    const doneTubIdx = state.myt.tubs.findIndex((tb) => tb.done && tb.occupant);
    const actions = [];
    if (!hasTool) {
      actions.push({
        label: "🫧 ВЗЯТЬ «ЧИСТОЛОВ» (БЕСПЛАТНО)",
        green: true,
        onClick: () => {
          const ok = giveChistolovItem(true);
          if (!ok) {
            setMytSpeech("«Инвентарь полон! Освободи 1 слот под Чистолов!»");
            return;
          }
          if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
          closeMytDialog();
          state.popups.push({
            x: state.player.x,
            y: state.player.y - 132,
            text: "🫧 «ЧИСТОЛОВ» ПОЛУЧЕН! ЛОВИ ГРЯЗНЕЙ НА ГРАНИЦЕ!",
            color: "#38bdf8",
            age: 0,
            maxAge: 2.2,
          });
        },
      });
    } else {
      actions.push({
        label: state.player.weapon === "chistolov" ? "🫧 ЧИСТОЛОВ В РУКАХ" : "🫧 ВЗЯТЬ ЧИСТОЛОВ В РУКИ",
        green: true,
        onClick: () => {
          state.player.weapon = "chistolov";
          state.player.ammo = 1;
          updateWeaponHUD();
          syncQuickHotbarHUD();
          syncChistolovHUD();
          closeMytDialog();
        },
      });
    }
    if (doneTubIdx !== -1) {
      const rew = state.myt.tubs[doneTubIdx].occupant.reward || 20;
      actions.push({
        label: `💰 ЗАБРАТЬ НАГРАДУ ИЗ ВАННЫ №${doneTubIdx + 1} (+${rew} $F)`,
        green: true,
        onClick: () => {
          closeMytDialog();
          useLaundryTub(doneTubIdx);
        },
      });
    }
    showMytDialog({
      tag: "ХИМ ГРАД • ПРАЧЕЧНАЯ МОЙДОДЫРА",
      portrait: "assets/moydodyr_portrait.jpg",
      title: "МОЙДОДЫР • НАЧАЛЬНИК ПРАЧЕЧНОЙ",
      npcId: "moydodyr",
      lines: [
        "«Здравствуй, чистюля! Здесь моя прачечная база <b>Frutiger Aero</b> — 3 ванны и 2 стиральные машины.»",
        `«Бери мой <b>Чистолов</b>, лови грязней на <b>«Границе»</b> и клади в ванну на <b>15 секунд</b> (+20 или +40 $F).<br />📦 В Чистолове: <b>${state.myt.capturedGryazny.length}/${MAX_CHISTOLOV_CAP}</b> • Отмыто всего: <b>${state.myt.washedCount || 0}</b>»`,
      ],
      actions,
    });
  }

  function openBorderMytyaDialog() {
    const hasTool = hasChistolovItem();
    showMytDialog({
      tag: "ПОСТ №1 • ВЫХОД НА ГРАНИЦУ",
      portrait: "assets/border_mytya_portrait.jpg",
      title: "МЫТЯ-ПОГРАНИЧНИК",
      npcId: "border_mytya",
      lines: [
        "«Стой, путник! Впереди начинается <b>«Граница»</b> — пограничная полоса между чистыми Мытищами и <b>очень грязной общагой</b>.»",
        hasTool
          ? "«Из-за стены лезут дикие <b>Грязни</b>! Вижу, <b>Чистолов</b> у тебя уже с собой — лови их в пузырь и неси отмываться в ванны Мойдодыра!»"
          : "«Из-за стены лезут дикие <b>Грязни</b>! Сначала загляни в прачечную левее и возьми <b>Чистолов</b> у <b>Мойдодыра</b>!»",
      ],
      actions: [
        {
          label: hasTool ? "⚠️ ПОНЯЛ, ИДУ НА ГРАНИЦУ!" : "🧼 ПОНЯЛ, СНАЧАЛА К МОЙДОДЫРУ!",
          green: true,
          onClick: () => closeMytDialog(),
        },
      ],
    });
  }

  function giveTidePod(count = 1) {
    const ok = addInvItem({
      id: "tide_pod",
      name: "Капсула для стирки",
      img: "assets/mytishchi_capsule.png",
      stackable: true,
      qty: count,
      heal: 45,
      clearsNausea: true,
      kind: "food",
      desc: "Еда мытей! +45 HP, снимает тошноту и освежает.",
    });
    if (ok) {
      syncQuickHotbarHUD();
    }
    return ok;
  }

  function togglePlayerBasin() {
    if (!hasBasinItem()) {
      state.popups.push({
        x: state.player.x,
        y: state.player.y - 125,
        text: "🛁 НУЖЕН ЗАЩИТНЫЙ ТАЗИК (ВОЗЬМИ У МОЙДОДЫРА)!",
        color: "#38bdf8",
        age: 0,
        maxAge: 1.6,
      });
      return;
    }
    state.myt.inBasin = !state.myt.inBasin;
    if (window.MurinoAudio) window.MurinoAudio.playMytSplash(audioCtx, settings.sfxVol);
    state.popups.push({
      x: state.player.x,
      y: state.player.y - 125,
      text: state.myt.inBasin ? "🛁 Я ПОМЫЛСЯ! (ТАЗИК НАДЕТ)" : "ВЫЛЕЗ ИЗ ТАЗИКА",
      color: "#7dd3fc",
      age: 0,
      maxAge: 1.3,
    });
  }

  function collectMytCapsule(pk) {
    if (!pk || pk.collected) return;
    pk.collected = true;
    giveTidePod(1);
    if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
    state.popups.push({
      x: pk.x,
      y: pk.y - 45,
      text: "🫧 +1 КАПСУЛА ДЛЯ СТИРКИ!",
      color: "#6ee7b7",
      age: 0,
      maxAge: 1.5,
    });
  }

  function closeMytDialog(immediate = false) {
    if (window.MurinoMilkQuest && window.MurinoMilkQuest.stopCameraPan) {
      window.MurinoMilkQuest.stopCameraPan();
    }
    if (immediate) {
      state.myt.dialogOpen = false;
      state.myt.activeDialogNpc = null;
      if (window.MurinoDialog) window.MurinoDialog.forceReset("myt");
      if (mytDialogOverlay) mytDialogOverlay.classList.add("hidden");
      return;
    }
    if (window.MurinoDialog && window.MurinoDialog.close("myt")) {
      return;
    }
    state.myt.dialogOpen = false;
    state.myt.activeDialogNpc = null;
    if (mytDialogOverlay) mytDialogOverlay.classList.add("hidden");
  }

  function showMytDialog({ tag, portrait, title, speech, lines, npcId, actions }) {
    if (!mytDialogOverlay) return;
    if (mytDialogCloseBtn) mytDialogCloseBtn.style.display = "";
    if (window.MurinoDialog && window.MurinoDialog.isSessionClosing("myt")) {
      window.MurinoDialog.forceReset("myt");
    }
    state.myt.dialogOpen = true;
    state.myt.activeDialogNpc = npcId || null;
    keys.clear();
    if (mytDialogTag) mytDialogTag.textContent = tag || "МЫТИЩИ • FRUTIGER AERO";
    if (mytDialogPortrait) mytDialogPortrait.src = portrait || "assets/mytishchi_cloud_portrait.jpg";
    if (mytDialogTitle) mytDialogTitle.textContent = title || "СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ";
    if (mytDialogActions) {
      mytDialogActions.innerHTML = "";
      for (const act of actions || []) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "myt-action-btn" + (act.green ? " green" : "");
        b.textContent = act.label;
        b.addEventListener("click", act.onClick);
        mytDialogActions.appendChild(b);
      }
    }
    const dlgLines = Array.isArray(lines) && lines.length > 0 ? lines : [speech || ""];
    if (window.MurinoDialog && mytDialogSpeech) {
      window.MurinoDialog.startSession({
        id: "myt",
        overlayEl: mytDialogOverlay,
        cardEl: mytDialogCard,
        speechEl: mytDialogSpeech,
        nextBtn: mytDialogNextBtn,
        closeBtn: mytDialogCloseBtn,
        actionsEl: mytDialogActions,
        progressEl: mytDialogProgress,
        npcId: npcId || null,
        lines: dlgLines,
        charMs: 28,
        fadeOutMs: 420,
        alwaysShowNext: true,
        revealActionsOnLastLine: true,
        nextLabel: "ДАЛЕЕ →",
        finishLabel: "ЗАВЕРШИТЬ ✓",
        onNpcFade: setNpcAlphaFade,
        onUnlockControls: () => {
          state.myt.dialogOpen = false;
          if (window.MurinoMilkQuest && window.MurinoMilkQuest.stopCameraPan) {
            window.MurinoMilkQuest.stopCameraPan();
          }
        },
        onComplete: (doneNpcId) => {
          state.myt.dialogOpen = false;
          state.myt.activeDialogNpc = null;
          if (window.MurinoMilkQuest && window.MurinoMilkQuest.stopCameraPan) {
            window.MurinoMilkQuest.stopCameraPan();
          }
          if (doneNpcId) onNpcDialogClosed(doneNpcId);
        },
      });
      return;
    }
    if (mytDialogSpeech) mytDialogSpeech.innerHTML = dlgLines[0] || "";
    mytDialogOverlay.classList.remove("hidden");
  }

  function openLifeguardDialog() {
    showMytDialog({
      tag: "ВЫШКА СПАСАТЕЛЯ • FRUTIGER AERO",
      portrait: "assets/lifeguard_myt_portrait.jpg",
      title: "СПАСАТЕЛЬ БАССЕЙНА №1",
      npcId: "lifeguard_myt",
      lines: [
        "«Свисток наготове! Я дежурю на мыльной вышке-дозаторе у главного бассейна Мытищ.»",
        "«Из помпы наверху в воду льётся стерильная белая пена <b>Frutiger Aero</b> — вода кристальная и сияет на солнце.»",
        "«Если выдохся после дороги из Мурино — присаживайся у вышки, я поделюсь зарядом свежести!»",
      ],
      actions: [
        {
          label: "🚨 ПОЛУЧИТЬ СВЕЖЕСТЬ СПАСАТЕЛЯ (+15 HP)",
          green: true,
          onClick: () => {
            state.player.hp = Math.min(state.player.maxHp, state.player.hp + 15);
            state.nauseaTimer = 0;
            updateHpHUD();
            if (window.MurinoAudio) window.MurinoAudio.playMytSplash(audioCtx, settings.sfxVol);
            closeMytDialog();
            state.popups.push({
              x: state.player.x,
              y: state.player.y - 125,
              text: "🚨 СПАСАТЕЛЬ ОСВЕЖИЛ! +15 HP",
              color: "#38bdf8",
              age: 0,
              maxAge: 1.6,
            });
          },
        },
      ],
    });
  }

  function activateFoamStation() {
    if (state.myt.foamBurstTimer > 0.8) {
      if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
      state.popups.push({
        x: 2500,
        y: 350,
        text: "✨ ПУЗЫРЕГЕНЕРАТОР УЖЕ НА ПОЛНОЙ МОЩНОСТИ!",
        color: "#67e8f9",
        age: 0,
        maxAge: 1.4,
      });
      return;
    }
    state.myt.foamBurstTimer = 9.0;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 25);
    state.nauseaTimer = 0;
    state.puddleSlowTimer = 0;
    updateHpHUD();
    if (window.MurinoAudio) {
      window.MurinoAudio.playFoamBurst(audioCtx, settings.sfxVol);
    }
    state.popups.push({
      x: 2500,
      y: 335,
      text: "✨ ПУЗЫРЕГЕНЕРАТОР: РАДУЖНАЯ ТУРБО-ВОЛНА! +25 HP",
      color: "#67e8f9",
      age: 0,
      maxAge: 2.0,
    });
  }

  function useHumanCarwash() {
    if (state.myt.carwashTimer > 0) {
      state.popups.push({
        x: 3150,
        y: 370,
        text: "🚿 МОЧАЛКИ КРУТЯТ! ПРОХОДИ ПОД СТРУЯМИ!",
        color: "#7dd3fc",
        age: 0,
        maxAge: 1.4,
      });
      return;
    }
    if (state.myt.carwashCd > 0) {
      if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
      state.popups.push({
        x: 3150,
        y: 370,
        text: `🚿 АВТОМОЙКА ПЕРЕЗАРЯЖАЕТСЯ (${Math.ceil(state.myt.carwashCd)}с)`,
        color: "#bae6fd",
        age: 0,
        maxAge: 1.4,
      });
      return;
    }
    state.myt.carwashTimer = 4.2;
    state.myt.carwashCd = 8.0;
    state.player.hp = state.player.maxHp;
    state.nauseaTimer = 0;
    state.puddleSlowTimer = 0;
    updateHpHUD();
    state.follars += 5;
    try {
      localStorage.setItem(STORAGE_KEY, String(state.follars));
    } catch (_) {}
    updateFollarsHUD(true);
    if (window.MurinoAudio) {
      window.MurinoAudio.playCarwashCycle(audioCtx, settings.sfxVol);
    }
    state.popups.push({
      x: 3150,
      y: 238,
      text: "🚿 АВТОМОЙКА ДЛЯ ЛЮДЕЙ: СТЕРИЛЬНАЯ ЧИСТОТА! +100 HP +5 $F",
      color: "#34d399",
      age: 0,
      maxAge: 2.3,
    });
  }

  function startShowerLift(targetZone, spawnX, spawnY, goingUp = true) {
    if (state.transition.active || state.myt.lift.active) return;
    closeMytDialog(true);
    state.myt.dialogOpen = false;
    state.myt.activeDialogNpc = null;
    if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    if (window.MurinoMilkQuest) {
      if (window.MurinoMilkQuest.stopCameraPan) window.MurinoMilkQuest.stopCameraPan();
      if (window.MurinoMilkQuest.closeJournalOverlay) window.MurinoMilkQuest.closeJournalOverlay();
      if (window.MurinoMilkQuest.closePhoneApp) window.MurinoMilkQuest.closePhoneApp();
    }
    state.player.y = 514;
    state.myt.lift = {
      active: true,
      timer: 0.68,
      transitionStarted: false,
      targetZone,
      spawnX,
      spawnY,
      goingUp,
    };
    if (window.MurinoAudio && window.MurinoAudio.playShowerLift) {
      window.MurinoAudio.playShowerLift(audioCtx, settings.sfxVol, goingUp);
    }
    state.popups.push({
      x: goingUp ? 2475 : 220,
      y: 210,
      text: goingUp ? "🚿 ПОДЪЁМ В КАБИНЕТ ОБЛАЧНОЙ СУЩНОСТИ..." : "🚿 СПУСК К МОЙДОДЫРУ...",
      color: "#67e8f9",
      age: 0,
      maxAge: 1.4,
    });
  }

  function openBigMytDialog() {
    showMytDialog({
      tag: "ЖИТЕЛЬ БАССЕЙНА • БОЛЬШОЙ МЫТЯ",
      portrait: "assets/mytishchi_big_myt_portrait.jpg",
      title: "БОЛЬШОЙ МЫТЯ",
      npcId: "big_myt",
      lines: [
        "«Буль-буль… <b>Я помылся!</b> Плаваю тут в пузыре и любуюсь новой <b>Вышкой спасателя</b> с белой пеной!»",
        "«Правее по кромке бассейна гудит <b>Пузырегенератор</b> и вплотную пристроена <b>Автомойка для людей</b> — наши мыти обожают там отмываться под мочалками!»",
      ],
      actions: [
        {
          label: "🫧 СКАЗАТЬ: «Я ПОМЫЛСЯ!» (+10 HP)",
          green: true,
          onClick: () => {
            state.player.hp = Math.min(state.player.maxHp, state.player.hp + 10);
            updateHpHUD();
            playMytPomylsyaSound();
            closeMytDialog();
            state.popups.push({ x: state.player.x, y: state.player.y - 125, text: "✨ Я ПОМЫЛСЯ! +10 HP", color: "#7dd3fc", age: 0, maxAge: 1.4 });
          },
        },
      ],
    });
  }

  function openCloudEntityDialog() {
    if (window.MurinoMilkQuest) {
      window.MurinoMilkQuest.openCloudEntityDialog();
      return;
    }
    showMytDialog({
      tag: "НЕБЕСНЫЙ КАБИНЕТ • СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
      portrait: "assets/mytishchi_cloud_portrait.jpg",
      title: "СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
      npcId: "cloud_entity",
      lines: [
        "«Добро пожаловать в мой <b>Небесный Кабинет</b>! Прямо сейчас я подписываю важные дела по управлению Мытищами.»",
        "«Под моим присмотром работает <b>Вышка спасателя</b> с пенным дозатором, <b>Пузырегенератор</b> и <b>Автомойка у бассейна</b> — туда сами приходят мыться все мыти!»",
        "«Охранять чистый порядок я назначил <b>Гига Мытю</b> в <b>Хим Град</b>. Нужна фирменная небесная капсула для стирки?»",
      ],
      actions: [
        {
          label: "☁️ ВЗЯТЬ КАПСУЛУ ДЛЯ СТИРКИ (40 $F)",
          green: true,
          onClick: () => {
            if (state.follars < 40) {
              setMytSpeech("«Для небесной капсулы нужно 40 фолларов!»");
              return;
            }
            state.follars -= 40;
            try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
            updateFollarsHUD(false);
            giveTidePod(1);
            if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
            setMytSpeech("«Капсула для стирки выдана! Восстанавливает +45 HP и снимает тошноту.»");
          },
        },
      ],
    });
  }

  function openGigaMytDialog() {
    const gotBasin = hasBasinItem();
    showMytDialog({
      tag: "ХИМ ГРАД • ОХРАННИК ЧИСТОЙ ЗОНЫ",
      portrait: "assets/mytishchi_giga_portrait.jpg",
      title: "ГИГА МЫТЯ • ОХРАННИК ХИМ ГРАДА",
      npcId: "giga_myt",
      lines: [
        "«Стой! Я — <b>Гига Мытя</b>. Сверх Облачная Сущность перевела меня из центра охранять порядок именно здесь, в <b>Хим Граде</b>!»",
        "«Слева шумит наш чистый канал, справа у Мойдодыра работает душевой лифт в Кабинет, а впереди пост Граница. Бери мой <b>Защитный тазик</b>!»",
      ],
      actions: [
        {
          label: gotBasin ? "🛁 СЕСТЬ / СЛЕЗТЬ С ТАЗИКА [B]" : "🛁 ПОЛУЧИТЬ ЗАЩИТНЫЙ ТАЗИК (БЕСПЛАТНО)",
          green: true,
          onClick: () => {
            if (!hasBasinItem()) {
              giveBasinItem();
              state.myt.inBasin = true;
              if (window.MurinoAudio) window.MurinoAudio.playMytSplash(audioCtx, settings.sfxVol);
              closeMytDialog();
              state.popups.push({
                x: state.player.x,
                y: state.player.y - 132,
                text: "🛁 ЗАЩИТНЫЙ ТАЗИК ПОЛУЧЕН! ([B])",
                color: "#7dd3fc",
                age: 0,
                maxAge: 2.0,
              });
            } else {
              togglePlayerBasin();
              closeMytDialog();
            }
          },
        },
      ],
    });
  }

  function openArturDialog() {
    if (state.myt.arturPending) {
      replyToArtur();
      return;
    }
    const arturActions = [];
    if (window.MurinoMilkQuest && window.MurinoMilkQuest.isQuestActive() && !window.MurinoMilkQuest.getState().parts.motor) {
      arturActions.push({
        label: "⚙️ СПРОСИТЬ ПРО ЭЛЕКТРОДВИГАТЕЛЬ",
        gold: true,
        onClick: () => {
          if (window.MurinoMilkQuest) {
            window.MurinoMilkQuest.openArturQuestDialog();
          }
        },
      });
    }
    arturActions.push({
      label: "👋 ПРИВЕТ, АРТУР!",
      green: true,
      onClick: () => {
        if (!state.myt.arturGreeted) {
          state.myt.arturGreeted = true;
          giveTidePod(1);
        }
        if (window.MurinoAudio) window.MurinoAudio.playArturHi(audioCtx, settings.sfxVol);
        closeMytDialog();
        state.popups.push({
          x: state.myt.artur.x, y: state.myt.artur.y - 140,
          text: "👋 «ПРИВЕТ, АРТУР!» • ДЕРЖИ КАПСУЛУ!",
          color: "#6ee7b7", age: 0, maxAge: 1.8,
        });
      },
    });
    showMytDialog({
      tag: "КЕПКА С ПРОПЕЛЛЕРОМ • РЮКЗАК БЕСКОНЕЧНОСТИ",
      portrait: "assets/mytishchi_artur_portrait.jpg",
      title: "АРТУР",
      npcId: "artur",
      lines: [
        "«<b>Hi!</b> Главное правило Мытищ: когда я говорю <i>„Hi!“</i>, ты обязан ответить <b>„Привет, Артур“</b>…»",
        "«…иначе мой синий рюкзак бесконечности просто сотрёт тебя с лица земли! Ну что, поздороваешься по-человечески?»",
      ],
      actions: arturActions,
    });
  }

  function replyToArtur() {
    if (!state.myt.arturPending) return;
    state.myt.arturPending = false;
    state.myt.arturGreeted = true;
    state.myt.arturTimer = 0;
    if (mytArturBar) mytArturBar.classList.add("hidden");
    giveTidePod(1);
    if (window.MurinoAudio) window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
    state.popups.push({
      x: state.myt.artur.x,
      y: state.myt.artur.y - 160,
      text: "👋 «ПРИВЕТ, АРТУР!» • СПАСИБО, ДЕРЖИ КАПСУЛУ!",
      color: "#34d399",
      age: 0,
      maxAge: 2.2,
    });
  }

  function triggerArturKill() {
    state.myt.arturPending = false;
    state.myt.arturVoidAnim = 1.1;
    if (mytArturBar) mytArturBar.classList.add("hidden");
    if (window.MurinoAudio) window.MurinoAudio.playArturVoid(audioCtx, settings.sfxVol);
    state.popups.push({
      x: state.myt.artur.x,
      y: state.myt.artur.y - 160,
      text: "🎒 РЮКЗАК БЕСКОНЕЧНОСТИ! ТЫ НЕ ПОЗДОРОВАЛСЯ!",
      color: "#f43f5e",
      age: 0,
      maxAge: 1.8,
    });
    damagePlayer(9999, "АРТУР УНИЧТОЖИЛ РЮКЗАКОМ", "burn");
  }

  function ensureMytBubbles() {
    if (state.myt.bubbles.length >= 16) return;
    for (let i = state.myt.bubbles.length; i < 16; i++) {
      const hasFace = i % 2 === 0;
      state.myt.bubbles.push({
        x: Math.random() * 4300,
        y: 80 + Math.random() * 440,
        r: hasFace ? (28 + Math.random() * 14) : (12 + Math.random() * 12),
        vy: 14 + Math.random() * 14,
        wobble: Math.random() * Math.PI * 2,
        hasFace,
      });
    }
  }

  function updateMytishchiWorld(dt) {
    const zone = ZONES[state.zoneId];
    const m = state.myt;
    const p = state.player;
    updatePomylsyaVideo(dt);
    if (m.arturVoidAnim > 0) m.arturVoidAnim = Math.max(0, m.arturVoidAnim - dt);
    if (m.kppBarrierHintCd > 0) m.kppBarrierHintCd = Math.max(0, m.kppBarrierHintCd - dt);
    const borderDone = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isBorderDone && window.MurinoMilkQuest.isBorderDone());
    const targetBarrier = borderDone ? 1 : 0;
    m.kppBarrierOpen += (targetBarrier - m.kppBarrierOpen) * Math.min(1, dt * 3.8);
    if (m.voiceCd > 0) m.voiceCd = Math.max(0, m.voiceCd - dt);
    if (m.foamBurstTimer > 0) m.foamBurstTimer = Math.max(0, m.foamBurstTimer - dt);
    if (m.carwashTimer > 0) m.carwashTimer = Math.max(0, m.carwashTimer - dt);
    if (m.carwashCd > 0) m.carwashCd = Math.max(0, m.carwashCd - dt);

    // Tick all 3 laundry bathtubs in Chim Grad (15s wash cycle -> 20 $F normal / 40 $F big + "Я помылся!")
    if (m.tubs) {
      for (const tub of m.tubs) {
        if (tub.washing && !tub.done && tub.occupant) {
          tub.timer = Math.max(0, tub.timer - dt);
          if (tub.timer <= 0) {
            tub.washing = false;
            if (state.zoneId === "him_grad" && !m.dialogOpen && !state.invOpen && !state.tajikOpen) {
              completeTubWash(tub);
            } else {
              tub.done = true;
            }
          }
        }
      }
    }

    // Periodic Gryazny spawning & wandering on Granitsa ("Граница")
    if (state.zoneId === "granitsa") {
      m.gryazenSpawnTimer -= dt;
      if (m.gryazenSpawnTimer <= 0) {
        m.gryazenSpawnTimer = 4.2 + Math.random() * 2.6;
        if (m.gryazny.length < 5) spawnBorderGryazen(1);
      }
      for (const gr of m.gryazny) {
        if (gr.captured) continue;
        gr.phase += dt * (gr.big ? 4.2 : 6.4);
        if (gr.hitFlash > 0) gr.hitFlash = Math.max(0, gr.hitFlash - dt);
        gr.retargetTimer -= dt;
        const distPlayer = Math.hypot(gr.x - p.x, gr.y - p.y);
        if (distPlayer < 200) {
          const fleeDir = gr.x >= p.x ? 1 : -1;
          gr.vx = fleeDir * (gr.big ? 62 : 98);
        } else if (gr.retargetTimer <= 0) {
          gr.retargetTimer = 1.6 + Math.random() * 2.4;
          gr.vx = (Math.random() < 0.5 ? -1 : 1) * (gr.big ? 40 : 72);
          gr.vy = (Math.random() - 0.5) * 42;
        }
        gr.x += gr.vx * dt;
        gr.y += gr.vy * dt;
        if (gr.x < 480) { gr.x = 480; gr.vx = Math.abs(gr.vx); }
        if (gr.x > 2660) { gr.x = 2660; gr.vx = -Math.abs(gr.vx); }
        if (gr.y < 420) { gr.y = 420; gr.vy = Math.abs(gr.vy); }
        if (gr.y > 655) { gr.y = 655; gr.vy = -Math.abs(gr.vy); }
        gr.dir = gr.vx >= 0 ? 1 : -1;
      }
    }

    // Move floating bubbles with Myt faces over pool/sky
    if (zone.exteriorType === "mytishchi_aero" || zone.exteriorType === "him_grad") {
      ensureMytBubbles();
      for (const b of m.bubbles) {
        b.y -= b.vy * dt;
        b.x += Math.sin(state.time * 1.4 + b.wobble) * 14 * dt;
        if (b.y < -50) {
          b.y = 535;
          b.x = Math.random() * Math.max(2600, (zone.width || 3800) - 80);
        }
      }
    }

    // Swimming Myts in wash basins shouting "Я помылся!"
    for (const sw of m.poolSwimmers) {
      if (sw.zone !== state.zoneId) continue;
      sw.x += sw.dir * sw.speed * dt;
      if (sw.x >= sw.maxX) { sw.x = sw.maxX; sw.dir = -1; }
      if (sw.x <= sw.minX) { sw.x = sw.minX; sw.dir = 1; }
      if (sw.zone === "him_grad" && window.MurinoEffects && window.MurinoEffects.getHimGradCanalY) {
        sw.y = window.MurinoEffects.getHimGradCanalY(sw.x) + 18;
      }
      sw.shoutTimer -= dt;
      if (sw.shoutTimer <= 0) {
        sw.shoutTimer = 4.6 + Math.random() * 3.8;
        if (m.voiceCd <= 0 && !m.dialogOpen && Math.abs(sw.x - p.x) < 340) {
          m.voiceCd = 18;
          playMytPomylsyaSound();
        }
        state.popups.push({
          x: sw.x,
          y: sw.y - 105,
          text: "✨ Я ПОМЫЛСЯ!",
          color: "#e0f2fe",
          age: 0,
          maxAge: 1.5,
        });
      }
    }

    // Walking Artur & Giga Myt in Chim Grad!
    if (state.zoneId === "him_grad") {
      const a = m.artur;
      const g = m.giga;
      const distArtur = Math.hypot(p.x - a.x, p.y - a.y);
      const arturActive = isNpcInteractive("artur");

      if (arturActive && !m.dialogOpen && !m.arturPending && m.arturVoidAnim <= 0 && distArtur > 115) {
        a.x += a.dir * a.speed * dt;
        a.walkPhase += dt * 7.5;
        if (a.x >= a.maxX) { a.x = a.maxX; a.dir = -1; }
        if (a.x <= a.minX) { a.x = a.minX; a.dir = 1; }
      } else if (arturActive) {
        a.dir = p.x >= a.x ? 1 : -1;
      }

      if (arturActive && !m.arturGreeted && !m.arturPending && distArtur < 235) {
        m.arturPending = true;
        m.arturTimer = 5.5;
        if (window.MurinoAudio) window.MurinoAudio.playArturHi(audioCtx, settings.sfxVol);
        state.popups.push({
          x: a.x,
          y: a.y - 165,
          text: "👋 «Hi!» — ОТВЕТЬ [R] «ПРИВЕТ, АРТУР!»",
          color: "#38bdf8",
          age: 0,
          maxAge: 2.2,
        });
        if (mytArturBar) mytArturBar.classList.remove("hidden");
      }
      if (m.arturPending) {
        m.arturTimer -= dt;
        if (mytArturTimerEl) mytArturTimerEl.textContent = `${Math.max(0, m.arturTimer).toFixed(1)}с`;
        if (m.arturTimer <= 0 || distArtur > 480) {
          triggerArturKill();
        }
      }

      const distGiga = Math.hypot(p.x - g.x, p.y - g.y);
      const gigaActive = isNpcInteractive("giga_myt");
      if (gigaActive && !m.dialogOpen && distGiga > 120) {
        g.x += g.dir * g.speed * dt;
        g.walkPhase += dt * 5.8;
        if (g.x >= g.maxX) { g.x = g.maxX; g.dir = -1; }
        if (g.x <= g.minX) { g.x = g.minX; g.dir = 1; }
      } else if (gigaActive) {
        g.dir = p.x >= g.x ? 1 : -1;
      }
    } else if (m.arturPending) {
      m.arturPending = false;
      if (mytArturBar) mytArturBar.classList.add("hidden");
    }

    updateMytRoamers(dt);
  }

  function updateMytRoamers(dt) {
    const m = state.myt;
    if (!m.roamers || !m.roamers.length) return;
    let anyoneWashing = false;

    for (const r of m.roamers) {
      if (r.cleanTimer > 0) r.cleanTimer = Math.max(0, r.cleanTimer - dt);

      // Keep Mytishchi roamers outside the pool water while walking past it (x < 2740 -> y >= 578)
      if (r.zone === "mytishchi" && r.mode !== "washing" && r.x < 2735 && r.y < 576) {
        r.y = Math.min(586, r.y + 70 * dt);
      }
      // Keep Chim Grad roamers from walking straight through the solid Shower Cabin Lift or ЖК «Отбеленный» facade
      if (r.zone === "him_grad" && r.x >= 2365 && r.x <= 2585 && r.y < 558) {
        r.y = Math.min(562, r.y + 70 * dt);
      }
      if (r.zone === "him_grad" && r.x >= 1445 && r.x <= 2275 && r.y < 456) {
        r.y = Math.min(460, r.y + 70 * dt);
      }

      if (r.zone === "mytishchi" && r.mode === "goto_wash") {
        // Approach right beside the pool-side carwash entrance (x=2830..3470, y=508)
        const entryX = r.x <= 3150 ? 2834 : 3466;
        const needEntryFirst = r.y > 542 && (r.x < 2822 || r.x > 3478);
        const targetX = needEntryFirst ? entryX : r.washSpotX;
        const targetY = needEntryFirst ? 572 : 508;
        const dx = targetX - r.x;
        const dy = targetY - r.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          if (needEntryFirst) {
            r.x = entryX;
          } else {
            r.mode = "washing";
            r.timer = 3.6 + Math.random() * 1.4;
            r.dir = Math.random() < 0.5 ? 1 : -1;
            if (state.zoneId === "mytishchi" && window.MurinoAudio && Math.abs(r.x - state.player.x) < 420) {
              window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol * 0.8);
            }
          }
        } else {
          r.x += (dx / dist) * r.speed * dt;
          r.y += (dy / dist) * (r.speed * 0.85) * dt;
          r.dir = dx >= 0 ? 1 : -1;
          r.phase += dt * 7.2;
        }
        continue;
      }

      if (r.zone === "mytishchi" && r.mode === "washing") {
        anyoneWashing = true;
        r.phase += dt * 11.5;
        r.timer -= dt;
        // Gently rock left/right under the spinning carwash brushes!
        r.x = r.washSpotX + Math.sin(r.phase * 0.45) * 18;
        r.y = 508;
        if (r.timer <= 0) {
          r.cleanTimer = 26;
          r.mode = "leaving_wash";
          r.timer = 2.0;
          r.dir = 1;
          if (state.zoneId === "mytishchi") {
            const shouts = ["✨ Я ПОМЫЛСЯ!", "✨ МОЧАЛКИ — КАЙФ!", "🚿 ЧИСТОТА 100%!"];
            state.popups.push({
              x: r.x,
              y: r.y - 110,
              text: shouts[Math.floor(Math.random() * shouts.length)],
              color: "#67e8f9",
              age: 0,
              maxAge: 1.8,
            });
            if (window.MurinoAudio && Math.abs(r.x - state.player.x) < 420) {
              window.MurinoAudio.playMytPomylsyaSound ? window.MurinoAudio.playMytPomylsyaSound() : window.MurinoAudio.playBubblePop(audioCtx, settings.sfxVol);
            }
          }
        }
        continue;
      }

      if (r.zone === "mytishchi" && r.mode === "leaving_wash") {
        const exitDoorX = 3512;
        const dx = exitDoorX - r.x;
        const dy = 568 - r.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 14) {
          r.mode = "walk";
          r.timer = 5 + Math.random() * 6;
          r.dir = Math.random() < 0.55 ? 1 : -1;
        } else {
          r.x += (dx / dist) * r.speed * dt;
          r.y += (dy / dist) * (r.speed * 0.85) * dt;
          r.dir = dx >= 0 ? 1 : -1;
          r.phase += dt * 7.4;
        }
        continue;
      }

      // Standard wandering across multiple locations!
      r.x += r.dir * r.speed * dt;
      r.phase += dt * 6.8;
      r.timer -= dt;
      if (r.timer <= 0) {
        r.timer = 4.0 + Math.random() * 5.0;
        if (r.zone === "mytishchi" && r.cleanTimer <= 2 && Math.random() < 0.62) {
          r.mode = "goto_wash";
          continue;
        }
        if (Math.random() < 0.35) r.dir *= -1;
      }

      // Cross-zone travel strictly across Mytishchi locations (mytishchi <-> him_grad only; NEVER cloud_office or granitsa!)
      if (r.zone === "mytishchi") {
        if (r.x < 110) {
          r.x = 110;
          r.dir = 1;
        } else if (r.x > 3660) {
          r.zone = "him_grad";
          r.x = 140;
          r.y = 576;
          r.dir = 1;
        }
      } else if (r.zone === "him_grad") {
        if (r.x < 55) {
          r.zone = "mytishchi";
          r.x = 3610;
          r.y = 578;
          r.dir = -1;
          if (r.cleanTimer <= 4) r.mode = "goto_wash";
        } else if (r.x > 4160) {
          r.x = 4160;
          r.dir = -1;
        }
      } else {
        r.zone = "mytishchi";
        r.x = 1400;
        r.y = 582;
        r.dir = 1;
      }
    }

    m.carwashRoamerActive = anyoneWashing;
  }

  function drawMytishchiEntitiesToList(zone, camX, drawList) {
    // Roaming Myts walking across different zones and entering the pool-side Human Car Wash!
    if (state.myt.roamers) {
      for (const r of state.myt.roamers) {
        if (r.zone !== zone.id) continue;
        drawList.push({
          sortY: r.y,
          fn: () => {
            const sx = r.x - camX;
            if (sx < -130 || sx > CANVAS_W + 130) return;
            const hop = r.mode === "washing"
              ? Math.abs(Math.sin(r.phase)) * 6.5
              : Math.abs(Math.sin(r.phase)) * 4.5;
            const tilt = Math.sin(r.phase * 0.5) * 0.055;
            const img =
              r.variant === "swim_purple"
                ? sprites.mytSwimmerPurple
                : r.variant === "swim_white"
                ? sprites.mytSwimmerWhite
                : r.variant === "mini_big"
                ? sprites.mytBigMyt
                : sprites.mytSwimmerBlue;
            if (!img || !img.complete || img.naturalWidth <= 0) return;
            const h = r.variant === "mini_big" ? 104 : 96;
            const w = (img.naturalWidth / img.naturalHeight) * h;

            ctx.save();
            // Ground shadow
            ctx.fillStyle = "rgba(12, 36, 18, 0.30)";
            ctx.beginPath();
            ctx.ellipse(sx, r.y + 3, w * 0.36, 8.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // Freshness aqua aura if recently washed in Human Car Wash
            if (r.cleanTimer > 0) {
              const fg = ctx.createRadialGradient(sx, r.y - h * 0.45, 6, sx, r.y - h * 0.45, h * 0.72);
              fg.addColorStop(0, "rgba(103, 232, 249, 0.32)");
              fg.addColorStop(1, "rgba(56, 189, 248, 0)");
              ctx.fillStyle = fg;
              ctx.beginPath();
              ctx.arc(sx, r.y - h * 0.45, h * 0.72, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.save();
            ctx.translate(sx, r.y - hop);
            ctx.rotate(tilt);
            if (r.dir < 0) ctx.scale(-1, 1);
            ctx.drawImage(img, -w / 2, -h + 8, w, h);
            ctx.restore();

            if (r.mode === "washing") {
              for (let k = 0; k < 4; k++) {
                const fx = sx + Math.sin(state.time * 8 + k * 1.7) * 26;
                const fy = r.y - 24 - k * 16 + Math.cos(state.time * 6 + k) * 5;
                ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
                ctx.beginPath();
                ctx.arc(fx, fy, 7 + (k % 2) * 3, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (r.cleanTimer > 14) {
              ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
              ctx.font = "900 10px Tahoma, Arial";
              ctx.textAlign = "center";
              ctx.strokeStyle = "rgba(3, 105, 161, 0.8)";
              ctx.lineWidth = 2.5;
              ctx.strokeText("✨ СВЕЖИЙ МЫТЬ", sx, r.y - h - 4 - hop);
              ctx.fillText("✨ СВЕЖИЙ МЫТЬ", sx, r.y - h - 4 - hop);
            }
            ctx.restore();
          },
        });
      }
    }
    // Swimming Myts from 2мыти.mp4 inside real basins + Myt-bubbles floating on pool!
    for (const sw of state.myt.poolSwimmers) {
      if (sw.zone !== zone.id) continue;
      drawList.push({
        sortY: sw.y,
        fn: () => {
          const sx = sw.x - camX;
          if (sx < -140 || sx > CANVAS_W + 140) return;
          const bob = Math.sin(state.time * 3.4 + sw.x * 0.02) * 3.5;
          ctx.save();
          // Subtle water ripple ring on turquoise pool water
          ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(sx, sw.y + 3, 48 + Math.sin(state.time * 4 + sw.x) * 4, 11, 0, 0, Math.PI * 2);
          ctx.stroke();
          const swImg =
            sw.variant === "purple"
              ? sprites.mytSwimmerPurple
              : sw.variant === "blue"
              ? sprites.mytSwimmerBlue
              : sprites.mytSwimmerWhite;
          if (swImg && swImg.complete && swImg.naturalWidth > 0) {
            const mh = 104;
            const mw = (swImg.naturalWidth / swImg.naturalHeight) * mh;
            ctx.translate(sx, sw.y + bob);
            if (sw.dir < 0) ctx.scale(-1, 1);
            ctx.drawImage(swImg, -mw / 2, -mh + 10, mw, mh);
          }
          ctx.restore();
        },
      });
    }

    // Floating soap bubbles with Myt faces right inside the pool / winding canal!
    if (zone.id === "mytishchi" || zone.id === "him_grad") {
      const poolBubbles =
        zone.id === "him_grad"
          ? [
              { x: 360, y: 486, r: 32, seed: 0 },
              { x: 820, y: 492, r: 35, seed: 1 },
              { x: 1280, y: 486, r: 34, seed: 2 },
              { x: 1740, y: 492, r: 33, seed: 3 },
            ]
          : [
              { x: 430, y: 506, r: 34, seed: 0 },
              { x: 1020, y: 514, r: 36, seed: 1 },
              { x: 1680, y: 504, r: 32, seed: 2 },
              { x: 2380, y: 512, r: 35, seed: 3 },
            ];
      for (const pb of poolBubbles) {
        const baseCanalY =
          zone.id === "him_grad" && window.MurinoEffects && window.MurinoEffects.getHimGradCanalY
            ? window.MurinoEffects.getHimGradCanalY(pb.x) + 12
            : pb.y;
        drawList.push({
          sortY: baseCanalY,
          fn: () => {
            const sx = pb.x - camX + Math.sin(state.time * 1.3 + pb.seed) * 10;
            if (sx < -80 || sx > CANVAS_W + 80) return;
            const by = baseCanalY - 26 + Math.cos(state.time * 2.1 + pb.seed) * 4;
            ctx.save();
            // Water reflection ring
            ctx.strokeStyle = "rgba(255, 255, 255, 0.52)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(sx, baseCanalY + 4, pb.r * 0.9, 8, 0, 0, Math.PI * 2);
            ctx.stroke();

            const headImg = pb.seed % 2 === 0 ? sprites.mytHeadO : sprites.mytHeadLaugh;
            if (headImg && headImg.complete && headImg.naturalWidth > 0) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(sx, by, pb.r * 0.9, 0, Math.PI * 2);
              ctx.clip();
              ctx.globalAlpha = 0.85;
              const fw = pb.r * 1.5;
              const fh = (headImg.naturalHeight / headImg.naturalWidth) * fw;
              ctx.drawImage(headImg, sx - fw / 2, by - fh * 0.52, fw, fh);
              ctx.restore();
            }
            const g = ctx.createRadialGradient(sx - pb.r * 0.28, by - pb.r * 0.28, 2, sx, by, pb.r);
            g.addColorStop(0, "rgba(255, 255, 255, 0.55)");
            g.addColorStop(0.55, "rgba(186, 230, 253, 0.14)");
            g.addColorStop(0.86, "rgba(125, 211, 252, 0.38)");
            g.addColorStop(1, "rgba(255, 255, 255, 0.78)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(sx, by, pb.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.restore();
          },
        });
      }
    }

    // Collectible laundry pod capsules
    for (const pk of state.myt.pickups) {
      if (pk.collected || pk.zone !== zone.id) continue;
      drawList.push({
        sortY: pk.y,
        fn: () => {
          const sx = pk.x - camX;
          if (sx < -80 || sx > CANVAS_W + 80) return;
          const bob = Math.sin(state.time * 3.6 + pk.x) * 4;
          ctx.save();
          ctx.fillStyle = "rgba(15, 42, 18, 0.28)";
          ctx.beginPath();
          ctx.ellipse(sx, pk.y + 4, 18, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sprites.mytCapsule.complete && sprites.mytCapsule.naturalWidth > 0) {
            ctx.drawImage(sprites.mytCapsule, sx - 20, pk.y - 38 + bob, 40, 40);
          }
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
          ctx.lineWidth = 3;
          ctx.font = "bold 10px Tahoma, Arial";
          ctx.textAlign = "center";
          ctx.strokeText("КАПСУЛА (E)", sx, pk.y - 44 + bob);
          ctx.fillText("КАПСУЛА (E)", sx, pk.y - 44 + bob);
          ctx.restore();
        },
      });
    }

    // Boombox playing Mytishchi music
    if (zone.id === "mytishchi" || zone.id === "him_grad") {
      const bxWorld = zone.id === "him_grad" ? 640 : 760;
      const byWorld = zone.id === "him_grad" ? 605 : 585;
      drawList.push({
        sortY: byWorld,
        fn: () => {
          const sx = bxWorld - camX;
          if (sx < -120 || sx > CANVAS_W + 120) return;
          const beat = !state.myt.boomboxMuted ? Math.abs(Math.sin(state.time * 5.2)) * 3 : 0;
          ctx.save();
          ctx.fillStyle = "rgba(15, 42, 18, 0.36)";
          ctx.beginPath();
          ctx.ellipse(sx, byWorld + 2, 34, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sprites.mytBoombox.complete && sprites.mytBoombox.naturalWidth > 0) {
            ctx.drawImage(sprites.mytBoombox, sx - 38 - beat * 0.5, byWorld - 50 - beat, 76 + beat, 52 + beat);
          }
          if (!state.myt.boomboxMuted) {
            ctx.font = "900 11px Tahoma, Arial";
            ctx.textAlign = "center";
            ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
            ctx.lineWidth = 3;
            ctx.strokeText("🎵 МУЗЫКА МЫТИЩ (E)", sx, byWorld - 58 - Math.sin(state.time * 4) * 3);
            ctx.fillStyle = "#ffffff";
            ctx.fillText("🎵 МУЗЫКА МЫТИЩ (E)", sx, byWorld - 58 - Math.sin(state.time * 4) * 3);
          }
          ctx.restore();
        },
      });
    }

    // Central Mytishchi characters (Big Myt + Pool-side Human Car Wash with spinning brushes!)
    if (zone.id === "mytishchi") {
      // 1) Big Myt interactive greeter at pool edge x=540, y=552
      drawList.push({
        sortY: 552,
        fn: () => {
          const bmAlpha = getNpcAlpha("big_myt");
          if (bmAlpha <= 0.01) return;
          const sx = 540 - camX;
          if (sx < -160 || sx > CANVAS_W + 160) return;
          const bob = Math.sin(state.time * 3.1) * 4;
          ctx.save();
          ctx.globalAlpha *= bmAlpha;
          ctx.fillStyle = "rgba(15, 42, 18, 0.34)";
          ctx.beginPath();
          ctx.ellipse(sx, 554, 56, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sprites.mytBigMyt.complete && sprites.mytBigMyt.naturalWidth > 0) {
            const h = 152;
            const w = (sprites.mytBigMyt.naturalWidth / sprites.mytBigMyt.naturalHeight) * h;
            ctx.drawImage(sprites.mytBigMyt, sx - w / 2, 552 - h + bob, w, h);
          }
          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          ctx.fillRect(sx - 82, 552 - 180, 164, 21);
          ctx.strokeStyle = "#0ea5e9";
          ctx.lineWidth = 1.8;
          ctx.strokeRect(sx - 82, 552 - 180, 164, 21);
          ctx.fillStyle = "#0369a1";
          ctx.font = "900 11px Tahoma, Arial";
          ctx.textAlign = "center";
          ctx.fillText("БОЛЬШОЙ МЫТЯ (E)", sx, 552 - 166);
          ctx.restore();
        },
      });

      // 2) Horizontal Flat Human Car Wash flush against the pool at x=3078 (left=2758, pool right=2750)!
      const effectiveWashTimer = Math.max(state.myt.carwashTimer, state.myt.carwashRoamerActive ? 1.0 : 0);
      if (window.MurinoEffects && window.MurinoEffects.drawHumanCarwash) {
        drawList.push({
          sortY: 454,
          fn: () => window.MurinoEffects.drawHumanCarwash(ctx, camX, CANVAS_W, sprites, state.time, effectiveWashTimer),
        });
      }
      if (window.MurinoEffects && window.MurinoEffects.drawHumanCarwashFront) {
        drawList.push({
          sortY: 548,
          fn: () => window.MurinoEffects.drawHumanCarwashFront(ctx, camX, CANVAS_W, sprites, state.time, effectiveWashTimer),
        });
      }
    }

    // Chim Grad attractions & characters: Shower Cabin Lift (near MoyDodyr) + walking Artur & Giga Myt!
    if (zone.id === "him_grad") {
      const liftUpActive = Boolean(state.myt.lift && state.myt.lift.active && state.myt.lift.goingUp);
      if (window.MurinoEffects && window.MurinoEffects.drawShowerLift) {
        drawList.push({
          sortY: 486,
          fn: () => window.MurinoEffects.drawShowerLift(ctx, 2475, camX, 542, sprites, state.time, liftUpActive),
        });
      }
      if (window.MurinoEffects && window.MurinoEffects.drawShowerLiftFront) {
        drawList.push({
          sortY: 542,
          fn: () =>
            window.MurinoEffects.drawShowerLiftFront(
              ctx,
              2475,
              camX,
              542,
              sprites,
              state.time,
              "🚿 ДУШЕВОЙ ЛИФТ (E)",
              "В Кабинет Облачной Сущности",
              liftUpActive
            ),
        });
      }

      const a = state.myt.artur;
      const g = state.myt.giga;

      // Walking Artur with infinite blue backpack
      drawList.push({
        sortY: a.y,
        fn: () => {
          const artAlpha = getNpcAlpha("artur");
          if (artAlpha <= 0.01) return;
          const sx = a.x - camX;
          if (sx < -150 || sx > CANVAS_W + 150) return;
          const stepBob = Math.abs(Math.sin(a.walkPhase)) * 5;
          const tilt = Math.sin(a.walkPhase) * 0.04;
          ctx.save();
          ctx.globalAlpha *= artAlpha;
          if (state.myt.arturPending || state.myt.arturVoidAnim > 0) {
            const pulseR = 66 + Math.sin(state.time * 16) * 14;
            const vg = ctx.createRadialGradient(sx - 16, a.y - 70, 6, sx - 16, a.y - 70, pulseR);
            vg.addColorStop(0, "rgba(192, 132, 252, 0.85)");
            vg.addColorStop(0.6, "rgba(56, 189, 248, 0.45)");
            vg.addColorStop(1, "rgba(15, 23, 42, 0)");
            ctx.fillStyle = vg;
            ctx.beginPath();
            ctx.arc(sx - 16, a.y - 70, pulseR, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = "rgba(15, 42, 18, 0.36)";
          ctx.beginPath();
          ctx.ellipse(sx, a.y + 3, 52, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sprites.mytArtur.complete && sprites.mytArtur.naturalWidth > 0) {
            const h = 150;
            const w = (sprites.mytArtur.naturalWidth / sprites.mytArtur.naturalHeight) * h;
            ctx.save();
            ctx.translate(sx, a.y - stepBob);
            ctx.rotate(tilt);
            if (a.dir < 0) ctx.scale(-1, 1);
            ctx.drawImage(sprites.mytArtur, -w / 2, -h, w, h);
            ctx.restore();
          }

          ctx.fillStyle = state.myt.arturPending ? "rgba(220, 38, 38, 0.94)" : "rgba(255, 255, 255, 0.92)";
          ctx.fillRect(sx - 80, a.y - 178 - stepBob, 160, 21);
          ctx.strokeStyle = state.myt.arturPending ? "#fef08a" : "#0ea5e9";
          ctx.lineWidth = 1.8;
          ctx.strokeRect(sx - 80, a.y - 178 - stepBob, 160, 21);
          ctx.fillStyle = state.myt.arturPending ? "#ffffff" : "#0369a1";
          ctx.font = "900 11px Tahoma, Arial";
          ctx.textAlign = "center";
          ctx.fillText(state.myt.arturPending ? "АРТУР: «HI!» [R]" : "АРТУР • РЮКЗАК (E)", sx, a.y - 164 - stepBob);
          ctx.restore();
        },
      });

      // Walking Giga Myt - Clean Zone Guardian
      drawList.push({
        sortY: g.y,
        fn: () => {
          const gigaAlpha = getNpcAlpha("giga_myt");
          if (gigaAlpha <= 0.01) return;
          const sx = g.x - camX;
          if (sx < -180 || sx > CANVAS_W + 180) return;
          const stepBob = Math.abs(Math.sin(g.walkPhase)) * 4.5;
          const tilt = Math.sin(g.walkPhase) * 0.03;
          ctx.save();
          ctx.globalAlpha *= gigaAlpha;
          ctx.fillStyle = "rgba(15, 42, 18, 0.36)";
          ctx.beginPath();
          ctx.ellipse(sx, g.y + 3, 72, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sprites.mytGigaMyt.complete && sprites.mytGigaMyt.naturalWidth > 0) {
            const h = 216;
            const w = (sprites.mytGigaMyt.naturalWidth / sprites.mytGigaMyt.naturalHeight) * h;
            ctx.save();
            ctx.translate(sx, g.y - stepBob);
            ctx.rotate(tilt);
            if (g.dir < 0) ctx.scale(-1, 1);
            ctx.drawImage(sprites.mytGigaMyt, -w / 2, -h, w, h);
            ctx.restore();
          }
          ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
          ctx.fillRect(sx - 108, g.y - 244 - stepBob, 216, 22);
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 2;
          ctx.strokeRect(sx - 108, g.y - 244 - stepBob, 216, 22);
          ctx.fillStyle = "#0369a1";
          ctx.font = "900 10.5px Tahoma, Arial";
          ctx.textAlign = "center";
          ctx.fillText("ГИГА МЫТЯ • ОХРАННИК ЧИСТОЙ ЗОНЫ (E)", sx, g.y - 229 - stepBob);
          ctx.restore();
        },
      });

      // Realistic 3D Frutiger Aero Laundry Station (3 glass tubs + 2 spinning washers)
      drawList.push({
        sortY: 516,
        fn: () => {
          if (window.MurinoEffects && window.MurinoEffects.drawLaundryStation) {
            window.MurinoEffects.drawLaundryStation(ctx, camX, 516, state.myt.tubs, sprites, state.time);
          }
        },
      });

      // MoyDodyr (from photo 2) grounded smoothly on glossy laundry terrace at x=2675, y=532
      drawList.push({
        sortY: 532,
        fn: () => {
          const moyAlpha = getNpcAlpha("moydodyr");
          if (moyAlpha <= 0.01) return;
          const sx = 2675 - camX;
          if (sx < -190 || sx > CANVAS_W + 190) return;
          const baseY = 532;
          const breath = Math.sin(state.time * 2.6) * 0.012;
          ctx.save();
          ctx.globalAlpha *= moyAlpha;

          // Soft ambient shadow & individual contact shadows beneath both blue feet
          const ambG = ctx.createRadialGradient(sx, baseY + 2, 12, sx, baseY + 2, 68);
          ambG.addColorStop(0, "rgba(12, 36, 62, 0.34)");
          ambG.addColorStop(0.65, "rgba(12, 36, 62, 0.14)");
          ambG.addColorStop(1, "rgba(12, 36, 62, 0)");
          ctx.fillStyle = ambG;
          ctx.beginPath();
          ctx.ellipse(sx, baseY + 2, 68, 13, 0, 0, Math.PI * 2);
          ctx.fill();

          for (const fxOff of [-34, 34]) {
            ctx.fillStyle = "rgba(8, 28, 52, 0.36)";
            ctx.beginPath();
            ctx.ellipse(sx + fxOff, baseY + 1, 20, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          if (sprites.moydodyr && sprites.moydodyr.complete && sprites.moydodyr.naturalWidth > 0) {
            const mh = 186;
            const mw = (sprites.moydodyr.naturalWidth / sprites.moydodyr.naturalHeight) * mh;
            ctx.save();
            ctx.translate(sx, baseY);
            ctx.scale(1 + breath, 1 - breath);
            ctx.drawImage(sprites.moydodyr, -mw / 2, -mh, mw, mh);
            ctx.restore();
          }

          // Clean sky-light reflection ellipse directly underneath shiny blue tub base on tile floor
          ctx.fillStyle = "rgba(125, 211, 252, 0.18)";
          ctx.beginPath();
          ctx.ellipse(sx, baseY + 5, 42, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
          ctx.beginPath();
          ctx.roundRect(sx - 92, baseY - 210, 184, 22, 8);
          ctx.fill();
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = "#0369a1";
          ctx.font = "900 11px Tahoma, Arial";
          ctx.textAlign = "center";
          ctx.fillText("🧼 МОЙДОДЫР • ПРАЧЕЧНАЯ (E)", sx, baseY - 195);
          ctx.restore();
        },
      });

      // Border Guard Mytya warning before Granitsa (x = 4030, y = 545)
      drawList.push({
        sortY: 545,
        fn: () => {
          const borderAlpha = getNpcAlpha("border_mytya");
          if (borderAlpha <= 0.01) return;
          const sx = 4030 - camX;
          if (sx < -160 || sx > CANVAS_W + 160) return;
          const bob = Math.sin(state.time * 3.0 + 1.2) * 3;
          ctx.save();
          ctx.globalAlpha *= borderAlpha;
          ctx.fillStyle = "rgba(15, 42, 18, 0.34)";
          ctx.beginPath();
          ctx.ellipse(sx, 548, 52, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sprites.borderMytya && sprites.borderMytya.complete && sprites.borderMytya.naturalWidth > 0) {
            const bh = 152;
            const bw = (sprites.borderMytya.naturalWidth / sprites.borderMytya.naturalHeight) * bh;
            ctx.drawImage(sprites.borderMytya, sx - bw / 2, 545 - bh + bob, bw, bh);
          }
          ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
          ctx.fillRect(sx - 96, 545 - 178 + bob, 192, 22);
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2;
          ctx.strokeRect(sx - 96, 545 - 178 + bob, 192, 22);
          ctx.fillStyle = "#b45309";
          ctx.font = "900 11px Tahoma, Arial";
          ctx.textAlign = "center";
          ctx.fillText("🚧 МЫТЯ-ПОГРАНИЧНИК (E)", sx, 545 - 163 + bob);
          ctx.restore();
        },
      });
    }

    // Cloud Entity Sky Office ("Кабинет Сверх Облачной Сущности"): canonical shower lift + chair + Cloud Entity + flat wave desk!
    if (zone.id === "cloud_office") {
      const liftDownActive = Boolean(state.myt.lift && state.myt.lift.active && !state.myt.lift.goingUp);
      if (window.MurinoEffects && window.MurinoEffects.drawShowerLift) {
        drawList.push({
          sortY: 486,
          fn: () => window.MurinoEffects.drawShowerLift(ctx, 220, camX, 542, sprites, state.time, liftDownActive),
        });
      }
      if (window.MurinoEffects && window.MurinoEffects.drawShowerLiftFront) {
        drawList.push({
          sortY: 542,
          fn: () =>
            window.MurinoEffects.drawShowerLiftFront(
              ctx,
              220,
              camX,
              542,
              sprites,
              state.time,
              "🚿 ДУШЕВОЙ ЛИФТ (E)",
              "Обратно в Хим Град (к Мойдодыру)",
              liftDownActive
            ),
        });
      }

      if (window.MurinoEffects && window.MurinoEffects.drawCloudOfficeChair) {
        drawList.push({
          sortY: 502,
          fn: () => window.MurinoEffects.drawCloudOfficeChair(ctx, 1100, camX, 548, sprites),
        });
      }

      // Supreme Cloud Entity seated/hovering behind the Frutiger Aero desk handling Mytishchi matters!
      drawList.push({
        sortY: 522,
        fn: () => {
          const ceAlpha = getNpcAlpha("cloud_entity");
          if (ceAlpha <= 0.01) return;
          const sx = 1100 - camX;
          if (sx < -190 || sx > CANVAS_W + 190) return;
          const hover = Math.sin(state.time * 2.1) * 3.5;
          ctx.save();
          ctx.globalAlpha *= ceAlpha;
          const inCloudDialog = Boolean(state.myt.dialogOpen && state.myt.activeDialogNpc === "cloud_entity");
          const cloudEmo = inCloudDialog && window.MurinoMilkQuest ? window.MurinoMilkQuest.getCloudEmotion() : "calm";
          const cloudSpr = cloudEmo === "laugh" && sprites.cloudLaugh.complete && sprites.cloudLaugh.naturalWidth > 0
            ? sprites.cloudLaugh
            : cloudEmo === "shrug" && sprites.cloudShrug.complete && sprites.cloudShrug.naturalWidth > 0
            ? sprites.cloudShrug
            : sprites.cloudCalm.complete && sprites.cloudCalm.naturalWidth > 0
            ? sprites.cloudCalm
            : sprites.mytCloudEntity;
          if (cloudSpr && cloudSpr.complete && cloudSpr.naturalWidth > 0) {
            const h = 236;
            const w = (cloudSpr.naturalWidth / cloudSpr.naturalHeight) * h;
            ctx.drawImage(cloudSpr, sx - w / 2, 536 - h + hover, w, h);
          }
          ctx.restore();
        },
      });

      if (window.MurinoEffects && window.MurinoEffects.drawCloudOfficeDeskFront) {
        drawList.push({
          sortY: 550,
          fn: () => window.MurinoEffects.drawCloudOfficeDeskFront(ctx, camX, CANVAS_W, state.time, sprites),
        });
      }
    }

    // Active Gryazny enemies roaming Granitsa ("Граница")
    if (zone.id === "granitsa" && state.myt.gryazny) {
      for (const gr of state.myt.gryazny) {
        if (gr.captured) continue;
        drawList.push({
          sortY: gr.y,
          fn: () => {
            const sx = gr.x - camX;
            if (sx < -180 || sx > CANVAS_W + 180) return;
            const hop = Math.abs(Math.sin(gr.phase)) * (gr.big ? 8 : 11);
            const wobble = Math.sin(gr.phase * 0.7) * 0.05;
            const img = gr.big
              ? sprites.gryazenBig
              : (sprites.gryazny && sprites.gryazny[gr.variant % sprites.gryazny.length]);
            ctx.save();
            // Dirty mud shadow under Gryazen
            ctx.fillStyle = "rgba(38, 26, 14, 0.56)";
            ctx.beginPath();
            ctx.ellipse(sx, gr.y + 4, gr.big ? 62 : 42, gr.big ? 14 : 10, 0, 0, Math.PI * 2);
            ctx.fill();

            if (img && img.complete && img.naturalWidth > 0) {
              const gh = gr.big ? 132 : 96;
              const gw = (img.naturalWidth / img.naturalHeight) * gh;
              ctx.save();
              ctx.translate(sx, gr.y - hop);
              ctx.rotate(wobble);
              if (gr.dir < 0) ctx.scale(-1, 1);
              if (gr.hitFlash > 0) ctx.filter = "brightness(1.45) saturate(0.75)";
              ctx.drawImage(img, -gw / 2, -gh, gw, gh);
              ctx.restore();
            }

            const topY = gr.y - (gr.big ? 150 : 114) - hop;
            ctx.fillStyle = gr.big ? "rgba(180, 83, 9, 0.92)" : "rgba(41, 37, 36, 0.90)";
            ctx.fillRect(sx - 74, topY, 148, 20);
            ctx.strokeStyle = gr.big ? "#fde047" : "#a8a29e";
            ctx.lineWidth = 1.6;
            ctx.strokeRect(sx - 74, topY, 148, 20);
            ctx.fillStyle = "#ffffff";
            ctx.font = "900 10px Tahoma, Arial";
            ctx.textAlign = "center";
            const hpMark = gr.big ? ` [${gr.hp}/${gr.maxHp}]` : "";
            ctx.fillText(gr.big ? `БОЛЬШОЙ ГРЯЗНЯ +40 $F${hpMark}` : "ГРЯЗНЯ +20 $F", sx, topY + 13);
            ctx.restore();
          },
        });
      }
    }

    // Final Mytishchi Border (on Granitsa) & Tram Depot: Border-Guard Giga Myt in his tactical uniform!
    if (zone.id === "granitsa") {
      const borderDone = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isBorderDone && window.MurinoMilkQuest.isBorderDone());
      const depotBriefed = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isDepotBriefed && window.MurinoMilkQuest.isDepotBriefed());
      if (!borderDone || depotBriefed) {
        drawList.push({
          sortY: 446,
          fn: () => {
            const gAlpha = getNpcAlpha("giga_kpp_border");
            if (gAlpha <= 0.01) return;
            const sx = 395 - camX;
            if (sx < -160 || sx > CANVAS_W + 160) return;
            const bob = Math.sin(state.time * 2.5) * 2.2;
            ctx.save();
            ctx.globalAlpha *= gAlpha;
            ctx.fillStyle = "rgba(18, 28, 16, 0.44)";
            ctx.beginPath();
            ctx.ellipse(sx, 448, 42, 10, 0, 0, Math.PI * 2);
            ctx.fill();
            if (sprites.gigaKppWorld && sprites.gigaKppWorld.complete && sprites.gigaKppWorld.naturalWidth > 0) {
              const gh = 178;
              const gw = (sprites.gigaKppWorld.naturalWidth / sprites.gigaKppWorld.naturalHeight) * gh;
              ctx.drawImage(sprites.gigaKppWorld, sx - gw / 2, 446 - gh + bob, gw, gh);
            }
            ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
            ctx.beginPath();
            ctx.roundRect(sx - 96, 446 - 204 + bob, 192, 22, 7);
            ctx.fill();
            ctx.strokeStyle = depotBriefed ? "#10b981" : "#0284c7";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = depotBriefed ? "#065f46" : "#0369a1";
            ctx.font = "900 10.5px Tahoma, Arial";
            ctx.textAlign = "center";
            ctx.fillText("🚧 ГИГА МЫТЯ • КПП (E)", sx, 446 - 189 + bob);
            ctx.restore();
          },
        });
      }
    }

    if (zone.id === "tram_depot") {
      const borderDone = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isBorderDone && window.MurinoMilkQuest.isBorderDone());
      const depotBriefed = Boolean(window.MurinoMilkQuest && window.MurinoMilkQuest.isDepotBriefed && window.MurinoMilkQuest.isDepotBriefed());
      if (borderDone && !depotBriefed) {
        drawList.push({
          sortY: 628,
          fn: () => {
            const gAlpha = getNpcAlpha("giga_kpp_depot");
            if (gAlpha <= 0.01) return;
            const sx = 225 - camX;
            if (sx < -160 || sx > CANVAS_W + 160) return;
            const bob = Math.sin(state.time * 2.5) * 2.5;
            const installedCount = window.MurinoMilkQuest && window.MurinoMilkQuest.countInstalled ? window.MurinoMilkQuest.countInstalled() : 0;
            ctx.save();
            ctx.globalAlpha *= gAlpha;
            ctx.fillStyle = "rgba(14, 18, 12, 0.48)";
            ctx.beginPath();
            ctx.ellipse(sx, 630, 48, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            if (sprites.gigaKppWorld && sprites.gigaKppWorld.complete && sprites.gigaKppWorld.naturalWidth > 0) {
              const gh = 204;
              const gw = (sprites.gigaKppWorld.naturalWidth / sprites.gigaKppWorld.naturalHeight) * gh;
              ctx.drawImage(sprites.gigaKppWorld, sx - gw / 2, 628 - gh + bob, gw, gh);
            }
            ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
            ctx.beginPath();
            ctx.roundRect(sx - 96, 628 - 232 + bob, 192, 22, 7);
            ctx.fill();
            ctx.strokeStyle = installedCount >= 6 ? "#10b981" : "#0284c7";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = installedCount >= 6 ? "#065f46" : "#0369a1";
            ctx.font = "900 10.5px Tahoma, Arial";
            ctx.textAlign = "center";
            ctx.fillText(`🚋 ГИГА МЫТЯ (${installedCount}/6) (E)`, sx, 628 - 217 + bob);
            ctx.restore();
          },
        });
      }
      if (window.MurinoTramRoute && window.MurinoTramRoute.isDepotCloudVisible()) {
        drawList.push({
          sortY: 626,
          fn: () => window.MurinoTramRoute.drawDepotCloud(ctx, camX, CANVAS_W),
        });
      }
    }
  }

  if (mytArturReplyBtn) mytArturReplyBtn.addEventListener("click", replyToArtur);
  if (mytDialogNextBtn) {
    mytDialogNextBtn.addEventListener("click", () => {
      if (window.MurinoDialog) window.MurinoDialog.advance("myt");
    });
  }
  if (mytDialogCloseBtn) mytDialogCloseBtn.addEventListener("click", () => closeMytDialog());
  function wireSpeechSkipClick(el, dlgId) {
    if (!el) return;
    el.addEventListener("click", () => {
      if (window.MurinoDialog && window.MurinoDialog.isTyping(dlgId)) {
        window.MurinoDialog.advance(dlgId);
      }
    });
  }
  wireSpeechSkipClick(mytDialogSpeech, "myt");
  wireSpeechSkipClick(bossDialogText, "boss");
  wireSpeechSkipClick(wizardSpeechP, "wizard");
  wireSpeechSkipClick(tajikSpeechEl, "tajik");
  wireSpeechSkipClick(wbChupapSpeech, "wb");

  const startLogoFloat = {
    init: false,
    x: 42,
    y: 26,
    vx: 76,
    vy: 50,
  };

  const startLogoBounds = {
    dirty: true,
    w: 0,
    h: 0,
    lw: 320,
    lh: 60,
    minX: 16,
    maxX: 900,
    minY: 14,
    maxY: 560,
    blockers: [],
  };

  function refreshStartFloatingBounds() {
    if (!startFloatingLogo || !startOverlay || startOverlay.classList.contains("hidden")) return;
    const wrapRect = startOverlay.getBoundingClientRect();
    if (wrapRect.width < 120 || wrapRect.height < 120) return;

    const lw = startFloatingLogo.offsetWidth || 320;
    const lh = startFloatingLogo.offsetHeight || 60;
    const minX = 16;
    const maxX = Math.max(minX, wrapRect.width - lw - 16);
    const minY = 14;
    const creditsTop = startCreditsEl
      ? startCreditsEl.getBoundingClientRect().top - wrapRect.top - 10
      : wrapRect.height - 68;
    const maxY = Math.max(minY + 6, creditsTop - lh);

    const blockers = [];
    if (startCenterCard) {
      const cr = startCenterCard.getBoundingClientRect();
      blockers.push({
        left: cr.left - wrapRect.left - 16,
        right: cr.right - wrapRect.left + 16,
        top: cr.top - wrapRect.top - 14,
        bottom: cr.bottom - wrapRect.top + 14,
      });
    }
    if (startMusicBtn) {
      const mr = startMusicBtn.getBoundingClientRect();
      blockers.push({
        left: mr.left - wrapRect.left - 10,
        right: mr.right - wrapRect.left + 10,
        top: mr.top - wrapRect.top - 8,
        bottom: mr.bottom - wrapRect.top + 10,
      });
    }

    startLogoBounds.w = wrapRect.width;
    startLogoBounds.h = wrapRect.height;
    startLogoBounds.lw = lw;
    startLogoBounds.lh = lh;
    startLogoBounds.minX = minX;
    startLogoBounds.maxX = maxX;
    startLogoBounds.minY = minY;
    startLogoBounds.maxY = maxY;
    startLogoBounds.blockers = blockers;
    startLogoBounds.dirty = false;
  }

  window.addEventListener("resize", () => {
    startLogoBounds.dirty = true;
  });

  function updateStartFloatingLogo(dt) {
    if (!startFloatingLogo || !startOverlay || startOverlay.classList.contains("hidden")) return;
    if (startLogoBounds.dirty) {
      refreshStartFloatingBounds();
      if (startLogoBounds.dirty) return;
    }

    const { lw, lh, minX, maxX, minY, maxY, blockers } = startLogoBounds;
    if (!startLogoFloat.init) {
      startLogoFloat.x = Math.max(minX, Math.min(maxX, (startLogoBounds.w - lw) * 0.5));
      startLogoFloat.y = minY + 8;
      startLogoFloat.init = true;
    }

    let x = startLogoFloat.x + startLogoFloat.vx * dt;
    let y = startLogoFloat.y + startLogoFloat.vy * dt;
    let vx = startLogoFloat.vx;
    let vy = startLogoFloat.vy;

    if (x <= minX) {
      x = minX;
      vx = Math.abs(vx);
    } else if (x >= maxX) {
      x = maxX;
      vx = -Math.abs(vx);
    }
    if (y <= minY) {
      y = minY;
      vy = Math.abs(vy);
    } else if (y >= maxY) {
      y = maxY;
      vy = -Math.abs(vy);
    }

    for (const blk of blockers) {
      if (x < blk.right && x + lw > blk.left && y < blk.bottom && y + lh > blk.top) {
        const pushL = (x + lw) - blk.left;
        const pushR = blk.right - x;
        const pushT = (y + lh) - blk.top;
        const pushB = blk.bottom - y;
        const minPush = Math.min(pushL, pushR, pushT, pushB);

        if (minPush === pushL && blk.left - lw >= minX) {
          x = blk.left - lw;
          vx = -Math.abs(vx);
        } else if (minPush === pushR && blk.right <= maxX) {
          x = blk.right;
          vx = Math.abs(vx);
        } else if (minPush === pushT && blk.top - lh >= minY) {
          y = blk.top - lh;
          vy = -Math.abs(vy);
        } else if (blk.bottom <= maxY) {
          y = blk.bottom;
          vy = Math.abs(vy);
        } else if (blk.left - lw >= minX) {
          x = blk.left - lw;
          vx = -Math.abs(vx);
        } else if (blk.right <= maxX) {
          x = blk.right;
          vx = Math.abs(vx);
        } else {
          y = Math.max(minY, blk.top - lh);
          vy = -Math.abs(vy);
        }
      }
    }

    startLogoFloat.x = Math.max(minX, Math.min(maxX, x));
    startLogoFloat.y = Math.max(minY, Math.min(maxY, y));
    startLogoFloat.vx = vx;
    startLogoFloat.vy = vy;

    const tilt = Math.sin(state.time * 1.15) * 2.8;
    startFloatingLogo.style.transform =
      `translate3d(${startLogoFloat.x.toFixed(1)}px, ${startLogoFloat.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
  }

  // Test controls are local fixtures, never a new privileged wire protocol.
  // The server must explicitly opt in before any URL can enable them.
  if (window.__TEST_MODE === true) {
    const primitiveTest = (obj) => Object.fromEntries(Object.entries(obj || {}).filter(([, v]) => v == null || ["string", "number", "boolean"].includes(typeof v)));
    window.__test = Object.freeze({
      snapshot() {
        const zone = ZONES[state.zoneId];
        // Observing the client must not allocate IDs or advance enemy lives.
        const entities = zone.guys.filter((e) => !e.personal).map((e) => ({ ...primitiveTest(e), kind: "guy" }));
        for (const bench of zone.benches) for (const e of bench.occupants) {
          entities.push({ ...primitiveTest(e), kind: "babka", ...getBabkaPos(e, bench) });
        }
        if (state.dog) entities.push({ ...primitiveTest(state.dog), kind: "dog" });
        if (state.litBoss) entities.push({ ...primitiveTest(state.litBoss), kind: "boss" });
        for (const e of state.bratvaSummons) entities.push({ ...primitiveTest(e), kind: "bratva", hp: 1 });
        const world = { entities };
        return JSON.parse(JSON.stringify({
          self: { ...primitiveTest(state.player), id: coop.id, dead: state.dead },
          players: [...coop.remotes.values()].map(primitiveTest),
          enemies: world.entities.map((e) => ({ ...e, id: e.netId, type: e.kind, life: e.netLife, alive: e.hp > 0 })),
          bullets: state.bullets.map(primitiveTest),
          items: [...state.bills.map((e) => ({ ...primitiveTest(e), type: "bill" })), ...state.weaponDrops.map(primitiveTest)],
          zone: state.zoneId, hostId: zoneNet.net.hostId, epoch: zoneNet.net.epoch,
          ping: coop.ping, authenticated: !!coop.authenticated, connected: coop.connected,
          started: state.started, transition: state.transition.active,
          rewards: zoneNet.net.rewards, zones: Object.keys(ZONES),
          boss: state.litBoss ? primitiveTest(state.litBoss) : null,
          counters: { enemies: world.entities.length, bullets: state.bullets.length, items: state.bills.length + state.weaponDrops.length, effects: state.popups.length + state.punchRings.length },
        }));
      },
      start: startGame,
      move(dx = 0, dy = 0) {
        for (const code of ["KeyA", "KeyD", "KeyW", "KeyS"]) keys.delete(code);
        if (dx < 0) keys.add("KeyA"); else if (dx > 0) keys.add("KeyD");
        if (dy < 0) keys.add("KeyW"); else if (dy > 0) keys.add("KeyS");
      },
      aim(x, y) {
        const p = state.player, angle = Math.atan2(y - (p.y - 68), x - p.x);
        p.facingX = Math.cos(angle); p.facingY = Math.sin(angle); p.aimAngle = angle;
      },
      shoot: triggerAttack,
      punch() { state.player.weapon = null; triggerAttack(); },
      zone(name, x = 200, y = 520) {
        if (!ZONES[name]) throw new Error("Unknown test zone");
        startTransition({ targetZone: name, spawnX: x, spawnY: y });
      },
      eat: useInvItemAt,
      respawn: retryGame,
      chat(text) { chatInput.value = String(text); chatForm.requestSubmit(); },
      disconnect() { coop.ws?.close(); },
      summon: summonBratva,
      advanceBoss: advanceBossDialog,
      weapon(name) {
        if (![null, "pm", "ak", "hammer"].includes(name)) throw new Error("Unknown fixture weapon");
        state.player.weapon = name; state.player.ammo = 500;
        state.inv.ammoAk = 500; state.inv.ammoPm = 500;
        updateWeaponHUD();
      },
      // Fixture setup is explicitly separate from gameplay actions and assertions.
      fixture(data) {
        if (data.self) Object.assign(state.player, data.self);
        if (data.enemy) {
          if (!zoneNet.isHost()) throw new Error("Enemy fixtures require the zone host");
          const world = zoneNet.snapshot();
          const e = world.entities.find((e) => e.netId === data.enemy.id || (!data.enemy.id && e.kind === data.enemy.type));
          if (!e) throw new Error("Missing fixture enemy");
          const { id, type, ...fields } = data.enemy;
          Object.assign(e, fields);
          zoneNet.apply(world, true); zoneNet.transmit();
        }
        if (data.food) addInvItem(data.food);
        if (data.bratvaUnlocked) state.bratvaOwned = true;
        if (data.boss) {
          if (!zoneNet.isHost() || !state.litBoss) throw new Error("Missing host boss");
          Object.assign(state.litBoss, data.boss); zoneNet.transmit();
        }
        sendCoopState();
      },
    });
    const botParams = new URLSearchParams(location.search);
    if (botParams.get("bot") === "1") {
      if (botParams.get("nick")) playerNameInput.value = botParams.get("nick").slice(0, 16);
      serverUrlInput.value = `${location.protocol === "https:" ? "wss:" : "ws:"}//${location.host}`;
      startGame();
    }
  }

  let lastTime = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    state.time = (state.time || 0) + dt;
    try {
      updateRemotePlayers(dt);
      simulateZoneEnemies(dt);
      updateZoneProjectiles(dt);
      zoneNet.animate(dt);
      updateStartFloatingLogo(dt);
    } catch (err) {
      console.error("Net/Sim error:", err);
    }
    const menuCovering =
      !state.started &&
      startOverlay &&
      !startOverlay.classList.contains("hidden") &&
      !startOverlay.classList.contains("start-leaving");
    if (!menuCovering) {
      if (state.casino.open) {
        try { updateCasino(dt); } catch (err) { console.error("Update casino error:", err); }
        try { drawCasino(); } catch (err) { console.error("Draw casino error:", err); }
      } else if (state.range.open) {
        try { updateShootingRange(dt); } catch (err) { console.error("Update range error:", err); }
        try { drawShootingRange(); } catch (err) { console.error("Draw range error:", err); }
      } else if (window.MurinoTramRoute && window.MurinoTramRoute.isActive()) {
        try { window.MurinoTramRoute.update(dt); } catch (err) { console.error("TramRoute update error:", err); }
        try { window.MurinoTramRoute.draw(ctx, CANVAS_W, CANVAS_H); } catch (err) { console.error("TramRoute render error:", err); }
      } else {
        try { update(dt); } catch (err) { console.error("Update error:", err); }
        try { render(); } catch (err) { console.error("Render error:", err); }
      }
    }
  }

  if (window.MurinoMilkQuest) {
    window.MurinoMilkQuest.init({
      state,
      sprites,
      settings,
      keys,
      BABKA_NAMES,
      get audioCtx() {
        return audioCtx;
      },
      spendFollars(amount) {
        if (state.follars < amount) return false;
        state.follars -= amount;
        try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
        updateFollarsHUD();
        return true;
      },
      grantFollars(amount) {
        state.follars += amount;
        try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
        updateFollarsHUD();
      },
      pushPopup(x, y, text, color, maxAge) {
        state.popups.push({
          x,
          y,
          text,
          color: color || "#fde047",
          age: 0,
          maxAge: maxAge || 1.35,
        });
      },
      addInvItem,
      removeInvItem,
      getInvQty,
      getPlayerNick() {
        return (coop.nick || (playerNameInput && playerNameInput.value) || localStorage.getItem(NICK_KEY) || "МЕЛЛСТРОЙ").trim() || "МЕЛЛСТРОЙ";
      },
      giveTidePod,
      spawnFollarBills,
      damagePlayer,
      showMytDialog,
      setMytSpeech,
      closeMytDialog,
      setTajikSpeech,
      closeTajikDialog,
      setNpcAlphaFade,
      onNpcDialogClosed,
    });
  }

  if (window.MurinoTramRoute) {
    window.MurinoTramRoute.init({
      state,
      sprites,
      settings,
      keys,
      get audioCtx() {
        return audioCtx;
      },
      spendFollars(amount) {
        if (state.follars < amount) return false;
        state.follars -= amount;
        try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
        updateFollarsHUD();
        return true;
      },
      grantFollars(amount) {
        state.follars += amount;
        try { localStorage.setItem(STORAGE_KEY, String(state.follars)); } catch (_) {}
        updateFollarsHUD();
      },
      pushPopup(x, y, text, color, maxAge) {
        state.popups.push({
          x,
          y,
          text,
          color: color || "#fde047",
          age: 0,
          maxAge: maxAge || 1.35,
        });
      },
      getPlayerNick() {
        return (coop.nick || (playerNameInput && playerNameInput.value) || localStorage.getItem(NICK_KEY) || "МЕЛЛСТРОЙ").trim() || "МЕЛЛСТРОЙ";
      },
      showMytDialog,
      closeMytDialog,
      enterDepotImmediate() {
        keys.clear();
        state.transition.active = false;
        state.transition.alpha = 0;
        completeZoneSwap({ targetZone: "tram_depot", spawnX: 648, spawnY: 612 });
        state.transition.active = false;
        state.cameraX = 80;
      },
    });
  }

  requestAnimationFrame(frame);
})();
