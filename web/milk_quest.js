(() => {
  "use strict";

  const STORAGE_KEY = "mellstroy_milk_quest_v1";

  const PARTS_META = [
    {
      id: "pantograph",
      title: "1. Пантограф (токоприёмник)",
      img: "assets/quest_pantograph.png",
      place: "📱 Телефон • Приложение «Аукционы» Фога",
      hint: "Открой «Аукционы» в телефоне и выиграй торги у всей карты.",
    },
    {
      id: "controller",
      title: "2. Рукоятка контроллера",
      img: "assets/quest_controller_handle.png",
      place: "Воинская часть • Казарма (дверь у Прапора)",
      hint: "Осмотри дверь с рукояткой, купи АК-47 у Кадырова и огурец у Руслана.",
    },
    {
      id: "sandbox",
      title: "3. Песочница (подача песка)",
      img: "assets/quest_sandbox.png",
      place: "Мурино • Двор у Подъезда №2",
      hint: "Найди зелёный ящик с песком у 2-го подъезда в Мурино. Возьми хилки и Братву!",
    },
    {
      id: "fuse",
      title: "4. Высоковольтный предохранитель",
      img: "assets/quest_fuse_relay.png",
      place: "Телефон (заказ) → ПВЗ Wildberries Чюпеп",
      hint: "Закажи блок реле в телефоне за 1200 $F и забери у Чюпепа.",
    },
    {
      id: "motor",
      title: "5. Тяговый электродвигатель",
      img: "assets/quest_traction_motor.png",
      place: "Хим Град / Мытищи • Артур",
      hint: "Договорись с Артуром: помой 30 грязней и принеси 15 капсул для стирки.",
    },
    {
      id: "battery",
      title: "6. Аккумуляторная батарея (АКБ)",
      img: "assets/quest_tram_battery.png",
      place: "Подвал оружейника • Рамзан Кадыров",
      hint: "Поздоровайся с Кадыровым и обгони его Теслу на Приоре (500 $F).",
    },
  ];

  const AUCTION_CROWD = [
    { name: "Баба Клава", img: "assets/babka_1.png" },
    { name: "Дед Игнат", img: "assets/ded_wizard.png" },
    { name: "Рустам", img: "assets/tajik_idle.png" },
    { name: "Чюпеп", img: "assets/wb_chupap_portrait.jpg" },
    { name: "Адам Кадыров", img: "assets/adam_portrait.jpg" },
    { name: "Рамзан Оружейник", img: "assets/gunsmith_portrait.jpg" },
    { name: "Том Пёрл", img: "assets/tom_portrait.jpg" },
    { name: "Mr. Flug", img: "assets/flug_idle.png" },
    { name: "Прапор Шматко", img: "assets/guy_2.png" },
    { name: "Литвин", img: "assets/litvin_p1.png" },
    { name: "Мойдодыр", img: "assets/moydodyr_portrait.jpg" },
    { name: "Большой Мытя", img: "assets/mytishchi_big_myt_portrait.jpg" },
    { name: "Гига Мытя", img: "assets/mytishchi_giga_portrait.jpg" },
    { name: "Артур", img: "assets/mytishchi_artur_portrait.jpg" },
    { name: "Спасатель", img: "assets/lifeguard_myt_portrait.jpg" },
    { name: "Мытя-Пограничник", img: "assets/border_mytya_portrait.jpg" },
    { name: "Дед Семён", img: "assets/janitor_1_portrait.jpg" },
    { name: "Дядя Рашид", img: "assets/janitor_5_portrait.jpg" },
  ];

  const JANITOR_NAMES = [
    "Дед Семён (Танкист)",
    "Дворник Петрович",
    "Дед Михалыч",
    "Дед Валера",
    "Дядя Рашид",
  ];

  const JANITOR_SHOUTS = [
    "КУДА ПОПЁР, ВОРЮГА?!",
    "ЩА ЛОПАТОЙ ОГРЕЮ!",
    "НЕ ТРОЖЬ КАЗЁННЫЙ ПЕСОК!",
    "МЕТОЛКОЙ ВЫМЕТУ С ДВОРА!",
    "ПЕСОК ДЛЯ ГОЛОЛЁДА!",
  ];

  const BABKA_WAVE_SHOUTS = [
    "АХ ТЫ ЖУЛИК! КЛЮШКОЙ НА!",
    "ПОДЪЕЗД №2 НЕ СДАДИМ!",
    "МИЛИЦИЯ!! ПЕСОК ВОРУЮТ!",
    "ВОТ ТЕБЕ ПО ХРЕБТУ!",
    "НАРКОМАН ТРАМВАЙНЫЙ!",
  ];

  const WAVE_CONFIGS = [
    { babkas: 2, janitors: 1, bHp: 12, jHp: 18, dmg: 8, spd: 145 },
    { babkas: 3, janitors: 2, bHp: 16, jHp: 24, dmg: 11, spd: 162 },
    { babkas: 4, janitors: 3, bHp: 20, jHp: 30, dmg: 14, spd: 178 },
    { babkas: 5, janitors: 4, bHp: 25, jHp: 36, dmg: 17, spd: 192 },
    { babkas: 6, janitors: 5, bHp: 32, jHp: 46, dmg: 21, spd: 208 },
  ];

  const SANDBOX_X = 1615;
  const SANDBOX_Y = 434;

  let api = null;

  let mq = {
    stage: "none", // none | declined | active | completed
    cloudEmotion: "calm", // calm | shrug | laugh
    parts: {
      pantograph: false,
      controller: false,
      sandbox: false,
      fuse: false,
      motor: false,
      battery: false,
    },
    praporStarted: false,
    wbOrdered: false,
    wbReadyAt: 0,
    arturStarted: false,
    kadyrovGreeted: false,
    raceAttempts: 0,
    gigaBorderDone: false,
    gigaDepotBriefed: false,
    installed: {
      pantograph: false,
      controller: false,
      sandbox: false,
      fuse: false,
      motor: false,
      battery: false,
    },
  };

  const INV_ITEM_BY_PART = {
    pantograph: "quest_pantograph",
    controller: "quest_controller_handle",
    sandbox: "quest_sandbox",
    fuse: "quest_fuse_relay",
    motor: "quest_traction_motor",
    battery: "quest_tram_battery",
  };

  // Exact pixel-measured slot boxes in tram_depot (world coords) and tram_interior (1280x720 world coords)
  const TRAM_SLOTS = [
    {
      id: "pantograph",
      zone: "tram_depot",
      shortName: "Пантографы (2 шт.)",
      x: 695,
      y: 274,
      w: 540,
      h: 72,
      interactX: 695,
      interactY: 586,
      badgeOffsetY: -12,
    },
    {
      id: "motor",
      zone: "tram_depot",
      shortName: "Тяговый электродвигатель",
      x: 865,
      y: 554,
      w: 185,
      h: 56,
      interactX: 865,
      interactY: 586,
      badgeOffsetY: -6,
    },
    {
      id: "battery",
      zone: "tram_interior",
      shortName: "Аккумуляторная батарея",
      x: 776,
      y: 368,
      w: 116,
      h: 72,
      interactX: 776,
      interactY: 368,
      badgeOffsetY: 0,
    },
    {
      id: "sandbox",
      zone: "tram_interior",
      shortName: "Песочница",
      x: 907,
      y: 420,
      w: 112,
      h: 68,
      interactX: 907,
      interactY: 374,
      badgeOffsetY: 0,
    },
    {
      id: "fuse",
      zone: "tram_interior",
      shortName: "Высоковольтный предохранитель",
      x: 1068,
      y: 166,
      w: 92,
      h: 76,
      interactX: 1055,
      interactY: 356,
      badgeOffsetY: 0,
    },
    {
      id: "controller",
      zone: "tram_interior",
      shortName: "Рукоятка контроллера",
      x: 1116,
      y: 318,
      w: 68,
      h: 74,
      interactX: 1075,
      interactY: 356,
      badgeOffsetY: 0,
    },
  ];

  // Live transient scene state (camera pan, sandbox waves, flying Priora, overlays)
  const runtime = {
    camSeq: null, // { active, phase: 'player'|'npc'|'hold', timer, playerFocus, npcFocus, speakerMode }
    waves: {
      active: false,
      waveIdx: 0, // 0..4
      bannerTimer: 0,
      enemies: [], // { kind:'babka'|'janitor', name, idx, weaponIdx, x, y, hp, maxHp, dmg, speed, dir, cd, swingTimer, angryTimer, hitFlash, shake, koTimer, koVx, koVy, koAng, shout, shoutTimer }
    },
    prioraYeet: {
      active: false,
      carX: 0,
      carY: 0,
      vx: 0,
      vy: 0,
      ang: 0,
      babkaX: 0,
      babkaY: 0,
      timer: 0,
      triggeredZone: false,
    },
    auction: {
      active: false,
      phase: "idle", // idle | bidding | going | won | lost
      bid: 500,
      leader: "Фог (старт)",
      lastNpcIdx: -1,
      goingStep: 0,
      stallThresholds: [],
      log: [],
      npcTimer: null,
      goingTimer: null,
    },
    phone: {
      open: false,
      screen: "home", // home | wb | auction
      pollTimer: null,
    },
    race: {
      open: false,
      raf: 0,
      phase: "idle", // countdown | go | finish
      countdown: 3.0,
      lastBeepSec: 4,
      pDist: 0,
      kDist: 0,
      pSpeed: 0,
      kSpeed: 0,
      nitroTimer: 0,
      nitroSpawnIn: 1.6,
      trackScroll: 0,
      clicks: 0,
      won: false,
    },
  };

  function els() {
    return {
      journalBtn: document.getElementById("quests-tab-btn"),
      journalCount: document.getElementById("milk-journal-count"),
      phoneBtn: document.getElementById("milk-phone-btn"),
      waveHud: document.getElementById("milk-wave-hud"),
      journalOverlay: document.getElementById("milk-journal-overlay"),
      journalList: document.getElementById("milk-journal-list"),
      journalClose: document.getElementById("milk-journal-close-btn"),
      auctionOverlay: document.getElementById("milk-auction-overlay"),
      auctionBidVal: document.getElementById("milk-auction-bid-val"),
      auctionLeader: document.getElementById("milk-auction-leader"),
      auctionCrowd: document.getElementById("milk-auction-crowd"),
      auctionLog: document.getElementById("milk-auction-log"),
      auctionBidBtn: document.getElementById("milk-auction-bid-btn"),
      auctionCloseBtn: document.getElementById("milk-auction-close-btn"),
      phoneOverlay: document.getElementById("milk-phone-overlay"),
      phoneBody: document.getElementById("milk-phone-body"),
      phoneCloseBtn: document.getElementById("milk-phone-close-btn"),
      raceOverlay: document.getElementById("milk-race-overlay"),
      raceCanvas: document.getElementById("milk-race-canvas"),
      raceStage: document.getElementById("milk-race-stage"),
      raceStatus: document.getElementById("milk-race-status"),
      raceCloseBtn: document.getElementById("milk-race-close-btn"),
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          mq.stage = ["none", "declined", "active", "completed"].includes(parsed.stage) ? parsed.stage : "none";
          mq.cloudEmotion = "calm";
          if (parsed.parts && typeof parsed.parts === "object") {
            for (const k of Object.keys(mq.parts)) {
              mq.parts[k] = Boolean(parsed.parts[k]);
            }
          }
          mq.praporStarted = Boolean(parsed.praporStarted);
          mq.wbOrdered = Boolean(parsed.wbOrdered);
          mq.wbReadyAt = Number(parsed.wbReadyAt) || 0;
          mq.arturStarted = Boolean(parsed.arturStarted);
          mq.kadyrovGreeted = Boolean(parsed.kadyrovGreeted);
          mq.raceAttempts = Number(parsed.raceAttempts) || 0;
          mq.gigaBorderDone = Boolean(parsed.gigaBorderDone);
          mq.gigaDepotBriefed = Boolean(parsed.gigaDepotBriefed);
          if (parsed.installed && typeof parsed.installed === "object") {
            for (const k of Object.keys(mq.installed)) {
              mq.installed[k] = Boolean(parsed.installed[k]);
            }
          }
        }
      }
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mq));
    } catch (_) {}
    syncHud();
  }

  function countCompleted() {
    return Object.values(mq.parts).filter(Boolean).length;
  }

  function allPartsDone() {
    return countCompleted() >= PARTS_META.length;
  }

  function syncHud() {
    if (!api) return;
    const e = els();
    const s = api.state;
    const playing = Boolean(s.started && !s.dead);
    const questActive = Boolean(playing && mq.stage === "active");
    const phoneUnlocked = Boolean(playing && (mq.stage === "active" || mq.stage === "completed"));
    if (e.journalBtn) {
      e.journalBtn.classList.toggle("hidden", !playing);
    }
    if (e.journalCount) {
      e.journalCount.classList.toggle("hidden", !questActive);
      e.journalCount.textContent = allPartsDone() ? "🎁" : `${countCompleted()}/6`;
    }
    if (e.phoneBtn) {
      e.phoneBtn.classList.toggle("hidden", !phoneUnlocked);
    }
    if (e.waveHud) {
      const wOn = runtime.waves.active && api.state.zoneId === "yard1";
      e.waveHud.classList.toggle("hidden", !wOn);
      if (wOn) {
        const alive = runtime.waves.enemies.filter((x) => x.hp > 0).length;
        e.waveHud.textContent = `⚔️ ОБОРОНА ПЕСОЧНИЦЫ • ВОЛНА ${runtime.waves.waveIdx + 1}/5 • ВРАГОВ: ${alive}`;
      }
    }
  }

  function isOverlayOpen() {
    return Boolean(
      (els().journalOverlay && !els().journalOverlay.classList.contains("hidden")) ||
      runtime.auction.open ||
      runtime.phone.open ||
      runtime.race.open
    );
  }

  // ===== CINEMATIC DIALOG CAMERA SEQUENCE (Player -> NPC) =====
  function startCameraPan(npcX, npcY, mode = "player_then_npc") {
    if (!api) return;
    const p = api.state.player;
    runtime.camSeq = {
      active: true,
      mode,
      elapsed: 0,
      focus: mode === "npc_only" ? "npc" : "player",
      playerX: p.x,
      playerY: p.y - 62,
      npcX,
      npcY: npcY - 62,
    };
  }

  function setCameraSpeaker(who) {
    if (!runtime.camSeq || !runtime.camSeq.active) return;
    runtime.camSeq.focus = who === "player" ? "player" : "npc";
  }

  function stopCameraPan() {
    runtime.camSeq = null;
  }

  function updateCameraPan(dt) {
    const seq = runtime.camSeq;
    if (!seq || !seq.active) return;
    seq.elapsed += dt;
    if (seq.mode === "player_then_npc" && seq.elapsed >= 0.95 && seq.focus === "player") {
      seq.focus = "npc";
    }
  }

  function getCameraOverride() {
    const seq = runtime.camSeq;
    if (!seq || !seq.active) return null;
    if (seq.focus === "player") {
      return { x: seq.playerX, y: seq.playerY, zoom: 1.15 };
    }
    return { x: seq.npcX, y: seq.npcY, zoom: 1.17 };
  }

  function cloudPortraitFor(em) {
    if (em === "shrug") return "assets/cloud_shrug_portrait.jpg";
    if (em === "laugh") return "assets/cloud_laugh_portrait.jpg";
    return "assets/cloud_calm_portrait.jpg";
  }

  function setCloudEmotion(em) {
    mq.cloudEmotion = em;
    const p = document.getElementById("myt-dialog-portrait");
    if (p && api && api.state.myt.activeDialogNpc === "cloud_entity") {
      p.src = cloudPortraitFor(em);
    }
    saveState();
  }

  function showStoryDialog({ tag, portrait, title, npcId, lines, onLineStart, onCue, hideNextOnLastLine = false, hideFooterClose = false, revealActionsOnLastLine = true, customHtmlActions = null, actions = [], onDone = null }) {
    const overlay = document.getElementById("myt-dialog-overlay");
    const card = overlay ? overlay.querySelector(".myt-dialog-card") : null;
    const tagEl = document.getElementById("myt-dialog-tag");
    const portEl = document.getElementById("myt-dialog-portrait");
    const titleEl = document.getElementById("myt-dialog-title");
    const speechEl = document.getElementById("myt-dialog-speech");
    const nextBtn = document.getElementById("myt-dialog-next-btn");
    const closeBtn = document.getElementById("myt-dialog-close-btn");
    const actionsEl = document.getElementById("myt-dialog-actions");
    const progressEl = document.getElementById("myt-dialog-progress");

    if (!overlay || !speechEl) return;
    if (closeBtn) closeBtn.style.display = hideFooterClose ? "none" : "";
    if (window.MurinoDialog && window.MurinoDialog.isSessionClosing("myt")) {
      window.MurinoDialog.forceReset("myt");
    }

    api.state.myt.dialogOpen = true;
    api.state.myt.activeDialogNpc = npcId || null;
    api.keys.clear();

    if (tagEl) tagEl.textContent = tag || "КВЕСТ • МАСТЕР-ДЕПО";
    if (portEl) portEl.src = portrait || "assets/cloud_calm_portrait.jpg";
    if (titleEl) titleEl.textContent = title || "";

    if (actionsEl) {
      actionsEl.innerHTML = "";
      if (customHtmlActions) {
        actionsEl.appendChild(customHtmlActions);
      }
      for (const act of actions) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "myt-action-btn" + (act.green ? " green" : "");
        b.textContent = act.label;
        b.addEventListener("click", act.onClick);
        actionsEl.appendChild(b);
      }
    }

    window.MurinoDialog.startSession({
      id: "myt",
      overlayEl: overlay,
      cardEl: card,
      speechEl,
      nextBtn,
      closeBtn,
      actionsEl,
      progressEl,
      npcId: npcId || null,
      lines,
      charMs: 28,
      fadeOutMs: 420,
      alwaysShowNext: true,
      hideNextOnLastLine,
      revealActionsOnLastLine,
      nextLabel: "ДАЛЕЕ →",
      finishLabel: "ЗАВЕРШИТЬ ✓",
      onLineStart,
      onCue,
      onNpcFade: api.setNpcAlphaFade,
      onUnlockControls: () => {
        if (closeBtn) closeBtn.style.display = "";
        api.state.myt.dialogOpen = false;
        if (npcId === "cloud_entity") {
          mq.cloudEmotion = "calm";
          saveState();
        }
        stopCameraPan();
      },
      onComplete: (doneNpcId) => {
        if (closeBtn) closeBtn.style.display = "";
        api.state.myt.dialogOpen = false;
        api.state.myt.activeDialogNpc = null;
        if (doneNpcId === "cloud_entity" || npcId === "cloud_entity") {
          mq.cloudEmotion = "calm";
          saveState();
        }
        stopCameraPan();
        if (doneNpcId && api.onNpcDialogClosed) api.onNpcDialogClosed(doneNpcId);
        if (typeof onDone === "function") onDone();
      },
    });
  }

  // ===== CLOUD ENTITY MAIN STORYLINE DIALOGS =====
  function openCloudEntityDialog() {
    startCameraPan(1100, 534, "player_then_npc");

    if (mq.stage === "none" || mq.stage === "declined") {
      const choiceRow = document.createElement("div");
      choiceRow.className = "myt-choice-row";

      const acceptBtn = document.createElement("button");
      acceptBtn.type = "button";
      acceptBtn.className = "myt-choice-btn-legend";
      acceptBtn.textContent = "🛠️ СТАТЬ МАСТЕРОМ-ДЕПО";
      acceptBtn.addEventListener("click", () => {
        mq.stage = "active";
        saveState();
        openCloudPartsBriefing();
      });

      const declineBtn = document.createElement("button");
      declineBtn.type = "button";
      declineBtn.className = "myt-choice-btn-decline";
      declineBtn.textContent = "❌ Отказаться";
      declineBtn.addEventListener("click", () => {
        mq.stage = "declined";
        setCloudEmotion("shrug");
        api.showMytDialog({
          tag: "НЕБЕСНЫЙ КАБИНЕТ • СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
          portrait: cloudPortraitFor("shrug"),
          title: "СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
          npcId: "cloud_entity",
          lines: ["«Ну ладно, дело твоё... Если вдруг передумаешь и захочешь пробиться в Молочное — заглядывай, моя дверь открыта.»"],
          actions: [],
        });
      });

      choiceRow.appendChild(acceptBtn);
      choiceRow.appendChild(declineBtn);

      showStoryDialog({
        tag: "НЕБЕСНЫЙ КАБИНЕТ • СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
        portrait: cloudPortraitFor("laugh"),
        title: "СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
        npcId: "cloud_entity",
        hideNextOnLastLine: true,
        hideFooterClose: true,
        customHtmlActions: choiceRow,
        lines: [
          "«Здравствуй, житель Мурино! Рад тебя видеть в Мытищах. Молчишь? Да и ладно, у нас тут все свои, тут и без слов всё понятно. Хорошо тут, правда? Солнце светит, мылом вкусным пахнет, все улыбаются, новым людям тут всегда рады. Настоящий рай. Я бы сам тут вечно сидел в облаках, работал бы в своём кабинете и ни о чём не парился, но вижу по тебе — пора двигаться дальше. Мытищи — место хорошее, но я, наверное, понимаю, зачем ты пришёл...»",
          "«Тебе нужно в село <b>Молочное</b>. Там всё совсем другое: вместо нашей чистоты и пузырей — старые трамваи, скрип рельсов и пауки повсюду. Звучит жутковато, но именно там тебя ждёт, [[GLITCH:ф...:300]]ждут приключения!»",
          "«Я, конечно, понимаю, что тебе нужен проездной, но депо, из которого идёт трамвай в Молочное, закрыто, как и сам трамвай — он давно сломан и нуждается в починке. У меня даже запчастей нету, но понимаешь, я личность занятая, да и чинить мне его не особо хочется, и открывать опять ветку с его маршрутом просто некогда... если хочешь, можешь устроиться[[PAUSE:2000:legendary]] <span class=\"dlg-legendary\">Мастером-Депо?!</span>»",
        ],
        onLineStart: (idx) => {
          if (idx === 0) setCloudEmotion("laugh");
          else if (idx === 1) setCloudEmotion("calm");
          else setCloudEmotion("shrug");
        },
        onCue: (cue) => {
          if (cue === "legendary") {
            setCloudEmotion("laugh");
            if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
              window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
            }
          }
        },
      });
      return;
    }

    if (mq.stage === "active" && allPartsDone()) {
      setCloudEmotion("laugh");
      showStoryDialog({
        tag: "ПОЗДРАВЛЕНИЕ • МАСТЕР-ДЕПО",
        portrait: cloudPortraitFor("laugh"),
        title: "СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
        npcId: "cloud_entity",
        lines: [
          "«ОГО!! Ты серьёзно собрал ВСЕ 6 запчастей для трамвая в село Молочное?! Даже у Артура двигатель выпросил и от бабок у второго подъезда отбился!»",
          "«Депо официально открывается, а ты с гордостью получаешь <b>Проездной в село Молочное</b> и премию <b>+5000 $F</b> от администрации Мытищ! Дальше — в следующей главе, жди обновления маршрута!»",
        ],
        actions: [
          {
            label: "🎫 ЗАБРАТЬ ПРОЕЗДНОЙ В МОЛОЧНОЕ (+5000 $F)",
            green: true,
            onClick: () => {
              mq.stage = "completed";
              mq.cloudEmotion = "calm";
              saveState();
              api.grantFollars(5000);
              api.addInvItem({
                id: "milk_pass",
                name: "Проездной в с. Молочное",
                emoji: "🎫",
                img: "assets/quest_pantograph.png",
                stackable: false,
                qty: 1,
                desc: "Официальный билет Мастера-Депо (квест завершён!)",
              });
              if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
                window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
              }
              api.closeMytDialog();
              api.pushPopup(1100, 340, "🎫 ПРОЕЗДНОЙ В МОЛОЧНОЕ ПОЛУЧЕН! +5000 $F", "#fde047", 3.0);
            },
          },
        ],
      });
      return;
    }

    // Active quest reminder OR completed state
    const doneCount = countCompleted();
    setCloudEmotion("calm");
    showStoryDialog({
      tag: mq.stage === "completed" ? "МАСТЕР-ДЕПО • ПРОЕЗДНОЙ ПОЛУЧЕН ✓" : `МАСТЕР-ДЕПО • ЗАПЧАСТИ: ${doneCount}/6`,
      portrait: cloudPortraitFor("calm"),
      title: "СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
      npcId: "cloud_entity",
      lines: [
        mq.stage === "completed"
          ? "«С возвращением, легендарный Мастер-Депо! Трамвай до Молочного сияет как новенький. Пока отдыхай в Мытищах или возьми капсулу для стирки!»"
          : `«Ну что, Мастер-Депо? Собрано деталей для трамвая: <b>${doneCount} из 6</b>. Весь список у тебя во вкладке <b>📜 КВЕСТЫ</b> слева и в телефоне <b>📱</b>!»`,
      ],
      actions: [
        {
          label: "📋 НАПОМНИТЬ СПИСОК ДЕТАЛЕЙ",
          onClick: () => openCloudPartsBriefing(),
        },
        {
          label: "☁️ ВЗЯТЬ КАПСУЛУ ДЛЯ СТИРКИ (40 $F)",
          green: true,
          onClick: () => {
            if (!api.spendFollars(40)) {
              api.setMytSpeech("«Для небесной капсулы нужно 40 фолларов!»");
              return;
            }
            api.giveTidePod(1);
            if (window.MurinoAudio) window.MurinoAudio.playBubblePop(api.audioCtx, api.settings.sfxVol);
            api.setMytSpeech("«Капсула для стирки выдана! Пригодится и для лечения, и для сделки с Артуром.»");
          },
        },
      ],
    });
  }

  function openCloudPartsBriefing() {
    const lines = [
      "«Отлично, добро пожаловать в ряды <b>Мастеров-Депо</b>! Вот что нужно раздобыть, чтобы починить трамвай в Молочное:»",
      "«<b>1. Пантограф (токоприёмник)</b> — <b>Фог</b> выставил его на торги в приложении <b>«Аукционы»</b> у тебя в <b>📱 Телефоне</b>! За него дерётся вся толпа жителей, так что приходи с солидным запасом фолларов и успевай перебить!»",
      "«<b>2. Рукоятка контроллера</b> — стоит вместо дверной ручки в <b>Воинской части (казарма)</b>! Договорись с <b>Прапорщиком</b>: он по пьяни потерял свой <b>АК-47</b> — купи ему автомат у <b>Кадырова</b> и <b>огурец у Руслана</b> заесть стресс.»",
      "«<b>3. Песочница (подача песка)</b> — стоит во дворе у тебя на спавне возле <b>2-го подъезда</b>! Советую заранее запастись хилками и обязательно взять с собой <b>Братву</b> — чую, просто так этот ящик забрать не получится...»",
      "«<b>4. Высоковольтный предохранитель (блок реле)</b> — просто закажи через <b>📱 Телефон</b> на <b>ВБ Чюпепа</b> и забери в ПВЗ.»",
      "«<b>5. Тяговый электродвигатель</b> — ой, а вот тут я вообще понятия не имею, где он лежит... [[PAUSE:600]]Но вроде как я видел такую махину у <b>Артура</b>! Сходи спроси у него.»",
      "«<b>6. Аккумуляторная батарея (АКБ)</b> — есть у <b>Рамзана Кадырова</b> в подвале оружейника. Во-первых поздоровайся по-человечески, а во-вторых обгони его <b>Теслу</b> на арендованной <b>Приоре за 500 $F</b>!»",
    ];
    showStoryDialog({
      tag: "СПИСОК ЗАПЧАСТЕЙ • МАСТЕР-ДЕПО",
      portrait: cloudPortraitFor("calm"),
      title: "СВЕРХ ОБЛАЧНАЯ СУЩНОСТЬ",
      npcId: "cloud_entity",
      lines,
      onLineStart: (idx) => {
        // Line index 5 ("5. Тяговый электродвигатель") uses the shrugging clueless emotion!
        if (idx === 5) setCloudEmotion("shrug");
        else if (idx === 0) setCloudEmotion("laugh");
        else setCloudEmotion("calm");
      },
      actions: [
        {
          label: "📋 ОТКРЫТЬ ЖУРНАЛ ДЕТАЛЕЙ",
          green: true,
          onClick: () => {
            api.closeMytDialog();
            openJournalOverlay();
          },
        },
      ],
    });
  }

  // ===== JOURNAL OVERLAY (ALL QUESTS WINDOW) =====
  function openJournalOverlay() {
    const e = els();
    if (!e.journalOverlay || !e.journalList) return;
    api.keys.clear();
    e.journalList.innerHTML = "";

    const mainCard = document.createElement("div");
    mainCard.className = "quests-section-card";

    if (mq.stage === "active") {
      const doneCount = countCompleted();
      const readyToTurnIn = allPartsDone();
      const head = document.createElement("div");
      head.className = "quests-section-head";
      head.innerHTML = `
        <span>🛠️ Путь в село Молочное — Мастер-Депо</span>
        <span style="color:${readyToTurnIn ? "#059669" : "#d97706"}">${readyToTurnIn ? "🎁 Все 6/6 готовы — забери награду!" : `Детали: ${doneCount}/6`}</span>
      `;
      mainCard.appendChild(head);

      if (readyToTurnIn) {
        const rewardCallout = document.createElement("div");
        rewardCallout.className = "milk-part-tile done";
        rewardCallout.style.marginBottom = "10px";
        rewardCallout.innerHTML = `
          <span>🎁</span>
          <div style="font-size:12px;font-weight:800;color:#065f46">
            🎉 Все 6 запчастей собраны! Вернись к Сверх Облачной Сущности в Небесный кабинет и забери награду, чтобы завершить квест.
          </div>
        `;
        mainCard.appendChild(rewardCallout);
      }

      const grid = document.createElement("div");
      grid.className = "milk-parts-grid";
      const washed = api.state.myt.washedCount || 0;
      const pods = api.getInvQty("tide_pod");
      for (const part of PARTS_META) {
        const owned = Boolean(mq.parts[part.id]);
        const installed = Boolean(mq.installed[part.id]);
        let extra = "";
        if (part.id === "motor" && !owned && mq.arturStarted) {
          extra = `<div style="font-size:10px;font-weight:700;color:#7e22ce;margin-top:3px">Прогресс: помыто грязней ${washed}/30 • капсул ${pods}/15</div>`;
        } else if (part.id === "controller" && !owned && mq.praporStarted) {
          const hasAk = api.getInvQty("ak_for_prapor") > 0 || api.getInvQty("weapon_ak") > 0;
          const hasCuc = api.getInvQty("cucumber") > 0;
          extra = `<div style="font-size:10px;font-weight:700;color:#15803d;margin-top:3px">Бартер: АК-47 ${hasAk ? "✅" : "⏳"} • Огурец ${hasCuc ? "✅" : "⏳"}</div>`;
        } else if (owned && !installed) {
          extra = `<div style="font-size:10px;font-weight:800;color:#d97706;margin-top:3px">🔧 Неси в Трамвайное депо им. Гига Мыти и ставь на место!</div>`;
        }
        const statusIcon = installed ? "🔧 " : owned ? "✅ " : "⏳ ";
        const tile = document.createElement("div");
        tile.className = "milk-part-tile" + (owned ? " done" : "");
        tile.innerHTML = `
          <img src="${part.img}" alt="${part.title}" />
          <div style="flex:1;min-width:0">
            <div style="font-weight:900;font-size:13px;color:${owned ? "#065f46" : "#0c4a6e"}">${statusIcon}${part.title}</div>
            <div style="font-size:11px;font-weight:700;color:#0284c7;margin:2px 0">${part.place}</div>
            <div style="font-size:11px;color:#334155">${part.hint}</div>
            ${extra}
          </div>
        `;
        grid.appendChild(tile);
      }
      mainCard.appendChild(grid);
    } else {
      const empty = document.createElement("div");
      empty.className = "quests-empty-card";
      empty.innerHTML = mq.stage === "completed"
        ? "Активных квестов сейчас нет. Все задания выполнены и награды забраны!"
        : "Активных квестов сейчас нет. Поговори с NPC в мире, чтобы получить задание.";
      mainCard.appendChild(empty);
    }
    e.journalList.appendChild(mainCard);

    e.journalOverlay.classList.remove("hidden");
  }

  function closeJournalOverlay() {
    const e = els();
    if (e.journalOverlay) e.journalOverlay.classList.add("hidden");
  }

  // ===== QUEST 1: FOG PANTOGRAPH AUCTION (SMARTPHONE APP) =====
  const AUCTION_NPC_MAX = 9000;
  const AUCTION_WIN_BID = 9100;

  function openFogHostDialog() {
    if (mq.stage !== "active" || mq.parts.pantograph) return;
    startCameraPan(480, 505, "player_then_npc");

    showStoryDialog({
      tag: "АУКЦИОН • ВСЁ ОТ ФОГА",
      portrait: "assets/fog_suit_portrait.jpg",
      title: "ФОГ • ВЕДУЩИЙ АУКЦИОНА",
      npcId: "fog_host",
      lines: [
        "«Слышал, ты теперь <b>Мастер-Депо</b>? У меня как раз есть советский <b>Пантограф</b> от трамвая!»",
        "«Но очный зал я закрыл — сейчас все торги идут в моём приложении <b>«Аукционы»</b> прямо у тебя в <b>📱 Телефоне</b>! Залетай и перебивай толпу!»",
      ],
      actions: [
        {
          label: "📱 ОТКРЫТЬ «АУКЦИОНЫ» В ТЕЛЕФОНЕ",
          green: true,
          onClick: () => {
            api.closeMytDialog(true);
            openPhoneApp("auction");
          },
        },
      ],
    });
  }

  function clearAuctionTimers() {
    const a = runtime.auction;
    if (a.npcTimer) {
      clearTimeout(a.npcTimer);
      a.npcTimer = null;
    }
    if (a.goingTimer) {
      clearTimeout(a.goingTimer);
      a.goingTimer = null;
    }
  }

  function pushAuctionLog(html, color = "#e2e8f0") {
    runtime.auction.log.push({ html, color });
    if (runtime.auction.log.length > 48) {
      runtime.auction.log.shift();
    }
  }

  function generateStallThresholds() {
    // 5 random stall checkpoints scattered across [900 .. 8400] (early/mid/late unpredictable pauses)
    const buckets = [
      900 + Math.floor(Math.random() * 11) * 100,
      2100 + Math.floor(Math.random() * 14) * 100,
      3600 + Math.floor(Math.random() * 15) * 100,
      5300 + Math.floor(Math.random() * 15) * 100,
      7000 + Math.floor(Math.random() * 14) * 100,
    ];
    return buckets.sort((a, b) => a - b);
  }

  function startPhoneAuction() {
    if (mq.parts.pantograph) return;
    clearAuctionTimers();
    const a = runtime.auction;
    a.active = true;
    a.phase = "bidding";
    a.bid = 500;
    a.leader = "Фог (старт)";
    a.lastNpcIdx = -1;
    a.goingStep = 0;
    a.stallThresholds = generateStallThresholds();
    a.log = [];
    pushAuctionLog("<b>Фог:</b> «Дамы и господа! Торги за советский трамвайный <b>Пантограф</b> открыты! Начальная цена — <b>500 $F</b>!»", "#fde047");
    if (window.MurinoAudio && window.MurinoAudio.playAuctionGavel) {
      window.MurinoAudio.playAuctionGavel(api.audioCtx, api.settings.sfxVol * 0.85);
    }
    scheduleNextNpcBid();
    renderPhoneApp();
  }

  function scheduleNextNpcBid() {
    clearAuctionTimers();
    const a = runtime.auction;
    if (!a.active || a.phase !== "bidding") return;
    const delayMs = 2400 + Math.random() * 2100;
    a.npcTimer = setTimeout(runNpcAuctionTick, delayMs);
  }

  function runNpcAuctionTick() {
    const a = runtime.auction;
    a.npcTimer = null;
    if (!a.active || a.phase !== "bidding") return;

    if (a.bid >= AUCTION_NPC_MAX) {
      if (a.leader !== "ТЫ") startGoingCountdown();
      return;
    }

    // Random stall pause: crowd goes quiet until player bids +100 $F (or loses the lot!)
    if (a.leader !== "ТЫ" && a.stallThresholds.length > 0 && a.bid >= a.stallThresholds[0]) {
      a.stallThresholds.shift();
      startGoingCountdown();
      return;
    }

    let nIdx = Math.floor(Math.random() * AUCTION_CROWD.length);
    if (AUCTION_CROWD.length > 1 && nIdx === a.lastNpcIdx) {
      nIdx = (nIdx + 1) % AUCTION_CROWD.length;
    }
    a.lastNpcIdx = nIdx;
    const npc = AUCTION_CROWD[nIdx];

    let step = Math.random() < 0.65 ? 100 : 200;
    if (a.bid === 8800) step = 200; // Land cleanly on 9000 $F so final win bid is 9100 $F
    a.bid = Math.min(AUCTION_NPC_MAX, a.bid + step);
    a.leader = npc.name;
    pushAuctionLog(`<b>${npc.name}:</b> «Ставлю <b>${a.bid} $F</b>!»`, "#f8fafc");
    if (window.MurinoAudio) window.MurinoAudio.playBillRustle(api.audioCtx, api.settings.sfxVol * 0.65);

    if (a.bid >= AUCTION_NPC_MAX) {
      startGoingCountdown();
    } else {
      scheduleNextNpcBid();
    }
    if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();
  }

  function startGoingCountdown() {
    clearAuctionTimers();
    const a = runtime.auction;
    if (!a.active) return;
    a.phase = "going";
    a.goingStep = 1;
    pushAuctionLog(`<b>Фог:</b> «🔨 <b>${a.bid} $F</b> от ${a.leader} — РАЗ!.. Кто даст на сотку больше?!»`, "#fde047");
    if (window.MurinoAudio && window.MurinoAudio.playAuctionGavel) {
      window.MurinoAudio.playAuctionGavel(api.audioCtx, api.settings.sfxVol * 0.75);
    }
    if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();

    a.goingTimer = setTimeout(() => {
      if (!a.active || a.phase !== "going") return;
      a.goingStep = 2;
      pushAuctionLog(`<b>Фог:</b> «🔨 <b>${a.bid} $F</b> — ДВА!.. Забирают ведь лот!»`, "#fb923c");
      if (window.MurinoAudio && window.MurinoAudio.playAuctionGavel) {
        window.MurinoAudio.playAuctionGavel(api.audioCtx, api.settings.sfxVol * 0.9);
      }
      if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();

      a.goingTimer = setTimeout(() => {
        if (!a.active || a.phase !== "going") return;
        a.goingStep = 3;
        pushAuctionLog(`<b>Фог:</b> «🔨 Последний шанс перебить <b>${a.bid} $F</b>...»`, "#f87171");
        if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();

        a.goingTimer = setTimeout(() => {
          if (!a.active || a.phase !== "going") return;
          a.active = false;
          a.phase = "lost";
          pushAuctionLog(`<b>Фог:</b> «🔨 ТРИ! ПРОДАНО игроку <b>${a.leader}</b> за <b>${a.bid} $F</b>! Ничего, скоро выложу ещё один лот!»`, "#ef4444");
          if (window.MurinoAudio && window.MurinoAudio.playAuctionGavel) {
            window.MurinoAudio.playAuctionGavel(api.audioCtx, api.settings.sfxVol);
          }
          if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();
        }, 2800);
      }, 3200);
    }, 3200);
  }

  function placePlayerAuctionBid() {
    const a = runtime.auction;
    if (!a.active || (a.phase !== "bidding" && a.phase !== "going") || a.leader === "ТЫ") return;
    const nextBid = a.bid + 100;
    if (api.state.follars < nextBid) {
      pushAuctionLog(`❌ Не хватает фолларов! Нужно <b>${nextBid} $F</b> (на счёте ${api.state.follars} $F).`, "#f87171");
      if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();
      return;
    }

    clearAuctionTimers();
    a.bid = nextBid;
    a.leader = "ТЫ";
    a.goingStep = 0;
    pushAuctionLog(`<b>ТЫ:</b> «Перебиваю — ставлю <b>${a.bid} $F</b>!»`, "#4ade80");
    if (window.MurinoAudio) window.MurinoAudio.playBillRustle(api.audioCtx, api.settings.sfxVol * 0.85);

    if (a.bid >= AUCTION_WIN_BID) {
      a.phase = "going";
      renderPhoneApp();
      a.goingTimer = setTimeout(() => {
        if (!a.active) return;
        a.active = false;
        a.phase = "won";
        if (!api.spendFollars(a.bid)) {
          a.phase = "lost";
          pushAuctionLog(`❌ Недостаточно фолларов для выкупа лота за <b>${a.bid} $F</b>!`, "#f87171");
          if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();
          return;
        }
        mq.parts.pantograph = true;
        saveState();
        api.addInvItem({
          id: "quest_pantograph",
          name: "Пантограф трамвая",
          emoji: "⚡",
          img: "assets/quest_pantograph.png",
          stackable: false,
          qty: 1,
          desc: `Токоприёмник (выигран на аукционе за ${a.bid} $F)`,
        });
        if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
          window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
        }
        pushAuctionLog(`<b>Фог:</b> «🔨 ${a.bid} $F — РАЗ! ДВА! ТРИ — ПРОДАНО ТЕБЕ!! Забирай свой Пантограф!»`, "#fde047");
        if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();
        api.pushPopup(api.state.player.x, api.state.player.y - 135, `⚡ ПАНТОГРАФ ВЫИГРАН ЗА ${a.bid} $F! (1/6)`, "#fde047", 3.0);
      }, 1500);
      return;
    }

    a.phase = "bidding";
    if (a.bid >= AUCTION_NPC_MAX) {
      // Player reached 9000 on an 8900 pause -> crowd yields and player takes it cleanly
      a.goingTimer = setTimeout(() => {
        if (!a.active) return;
        a.active = false;
        a.phase = "won";
        if (!api.spendFollars(a.bid)) {
          a.phase = "lost";
          pushAuctionLog(`❌ Недостаточно фолларов для выкупа лота за <b>${a.bid} $F</b>!`, "#f87171");
          if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();
          return;
        }
        mq.parts.pantograph = true;
        saveState();
        api.addInvItem({
          id: "quest_pantograph",
          name: "Пантограф трамвая",
          emoji: "⚡",
          img: "assets/quest_pantograph.png",
          stackable: false,
          qty: 1,
          desc: `Токоприёмник (выигран на аукционе за ${a.bid} $F)`,
        });
        if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
          window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
        }
        pushAuctionLog(`<b>Фог:</b> «🔨 ${a.bid} $F — толпа сдалась! ПРОДАНО ТЕБЕ!!»`, "#fde047");
        if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();
        api.pushPopup(api.state.player.x, api.state.player.y - 135, `⚡ ПАНТОГРАФ ВЫИГРАН ЗА ${a.bid} $F! (1/6)`, "#fde047", 3.0);
      }, 2200);
    } else {
      scheduleNextNpcBid();
    }
    if (runtime.phone.open && runtime.phone.screen === "auction") renderPhoneApp();
  }

  function closeAuctionOverlay() {
    clearAuctionTimers();
    runtime.auction.active = false;
    const e = els();
    if (e.auctionOverlay) e.auctionOverlay.classList.add("hidden");
  }

  // ===== QUEST 2: PRAPOR CONTROLLER HANDLE =====
  function inspectControllerDoor() {
    if (mq.stage !== "active") return;
    startCameraPan(1090, 425, "player_then_npc");
    if (mq.parts.controller) {
      api.showMytDialog({
        tag: "КАЗАРМА • ДВЕРЬ С РУЧКОЙ",
        portrait: "assets/quest_controller_door.png",
        title: "ДВЕРЬ В КАЗАРМЕ",
        npcId: null,
        lines: ["«Дверь аккуратно снабжена новой ручкой, а трамвайная <b>Рукоятка контроллера</b> уже у тебя в рюкзаке!»"],
        actions: [],
      });
      return;
    }
    showStoryDialog({
      tag: "КАЗАРМА • ПОДОЗРИТЕЛЬНАЯ ДВЕРЬ",
      portrait: "assets/quest_controller_door.png",
      title: "ОСМОТР ДВЕРИ",
      npcId: "prapor",
      lines: [
        "«Ничего себе... вместо обычной ручки к армейской стальной двери прикручена настоящая <b>Рукоятка контроллера трамвая</b>!»",
        "«Самому открутить не даст — надо спросить справа у хозяина этой двери, <b>Прапорщика Шматко</b>!»",
      ],
      onLineStart: (idx) => {
        setCameraSpeaker(idx === 0 ? "player" : "npc");
        if (idx === 1 && runtime.camSeq) {
          runtime.camSeq.npcX = 1320;
          runtime.camSeq.npcY = 385;
        }
      },
      actions: mq.stage === "active"
        ? [
            {
              label: "🫡 СПРОСИТЬ ПРАПОРЩИКА ПРО РУКОЯТКУ",
              green: true,
              onClick: () => {
                api.closeMytDialog();
                openPraporQuestDialog();
              },
            },
          ]
        : [],
    });
  }

  function openPraporQuestDialog() {
    if (mq.stage !== "active") return;
    startCameraPan(1320, 445, "player_then_npc");
    const hasPraporAk = api.getInvQty("ak_for_prapor") > 0;
    const hasPermAk = api.getInvQty("weapon_ak") > 0;
    const hasCuc = api.getInvQty("cucumber") > 0;

    if (mq.parts.controller) {
      showStoryDialog({
        tag: "ВОИНСКАЯ ЧАСТЬ • ПРАПОРЩИК",
        portrait: "assets/guy_2.png",
        title: "ПРАПОР ШМАТКО",
        npcId: "prapor",
        lines: ["«Эх, хороший огурчик... и калаш блестит! Забирай мою ручку от двери, удачи в депо, боец!»"],
        actions: [],
      });
      return;
    }

    if (!mq.praporStarted) {
      showStoryDialog({
        tag: "КАЗАРМА • ПРАПОРЩИК ШМАТКО",
        portrait: "assets/guy_2.png",
        title: "ПРАПОР ШМАТКО",
        npcId: "prapor",
        lines: [
          "«Можем ли забрать ручку с моей двери?! Ё-моё, а чем я дверь закрывать буду?! Хотя… слушай сюда, боец!»",
          "«Я вчера по пьяни свой табельный <b>АК-47</b> проебал — комбат утром шкуру спустит! Купи мне новый автомат у <b>Кадырова в подвале</b> и захвати хрустящий <b>огурец у Руслана</b>, чтобы стресс заесть. Тогда откручивай и забирай!»",
        ],
        onLineStart: (idx) => setCameraSpeaker(idx === 0 ? "player" : "npc"),
        actions: [
          {
            label: "🤝 ДОГОВОРИЛИСЬ! НАЙДУ АК-47 И ОГУРЕЦ",
            green: true,
            onClick: () => {
              mq.praporStarted = true;
              saveState();
              api.closeMytDialog();
              api.pushPopup(1320, 320, "📋 КВЕСТ: АК-47 (Кадыров) + Огурец (Руслан)", "#bef264", 2.2);
            },
          },
        ],
      });
      return;
    }

    const actions = [];
    if ((hasPraporAk || hasPermAk) && hasCuc) {
      actions.push({
        label: hasPraporAk ? "🎁 ОТДАТЬ АК-47 + ОГУРЕЦ И ЗАБРАТЬ РУКОЯТКУ" : "🎁 ОТДАТЬ СВОЙ АК-47 + ОГУРЕЦ",
        green: true,
        onClick: () => {
          if (hasPraporAk) api.removeInvItem("ak_for_prapor", 1);
          else api.removeInvItem("weapon_ak", 1);
          api.removeInvItem("cucumber", 1);
          mq.parts.controller = true;
          saveState();
          api.addInvItem({
            id: "quest_controller_handle",
            name: "Рукоятка контроллера",
            emoji: "🕹️",
            img: "assets/quest_controller_handle.png",
            stackable: false,
            qty: 1,
            desc: "Снята с двери казармы Прапорщика (квест 2/6)",
          });
          if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
            window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
          }
          api.closeMytDialog();
          api.pushPopup(1090, 310, "🕹️ РУКОЯТКА КОНТРОЛЛЕРА ПОЛУЧЕНА! (2/6)", "#fde047", 2.4);
        },
      });
    }

    showStoryDialog({
      tag: "КАЗАРМА • ПРАПОРЩИК ШМАТКО",
      portrait: "assets/guy_2.png",
      title: "ПРАПОР ШМАТКО",
      npcId: "prapor",
      lines: [
        `«Ну чё принёс? Статус по бартеру:<br>• <b>АК-47:</b> ${hasPraporAk || hasPermAk ? "✅ Есть!" : "❌ Купи у Кадырова"}<br>• <b>Огурец:</b> ${hasCuc ? "✅ Есть!" : "❌ Купи у Руслана"}»`,
      ],
      actions,
    });
  }

  // ===== QUEST 3: SANDBOX HEIST 5 WAVES & PRIORA YEET =====
  function onEnterZone(zoneId) {
    runtime.prioraYeet.triggeredZone = false;
    if (zoneId === "yard1") {
      maybeTriggerPrioraYeet();
    } else if (runtime.waves.active) {
      // Leaving yard1 cancels unfinished waves cleanly
      runtime.waves.active = false;
      runtime.waves.enemies = [];
      syncHud();
    }
  }

  function maybeTriggerPrioraYeet() {
    if (runtime.prioraYeet.triggeredZone || runtime.prioraYeet.active) return;
    if (mq.stage !== "active" || mq.parts.sandbox) return;
    if (api.state.zoneId !== "yard1") return;
    const hasPrioraHere = api.state.drivingPriora || api.state.parkedPriora.zoneId === "yard1";
    if (!hasPrioraHere) return;

    runtime.prioraYeet.triggeredZone = true;
    const startX = api.state.drivingPriora ? api.state.player.x : api.state.parkedPriora.x;
    const startY = api.state.drivingPriora ? api.state.player.y : api.state.parkedPriora.y;
    if (api.state.drivingPriora) {
      api.state.drivingPriora = false;
      api.state.player.y = Math.max(415, startY);
    }
    api.state.parkedPriora.zoneId = "shops_plaza";
    api.state.parkedPriora.x = 1360;
    api.state.parkedPriora.y = 455;
    if (window.MurinoAudio) window.MurinoAudio.stopPrioraEngine();

    runtime.prioraYeet = {
      active: true,
      carX: startX,
      carY: startY,
      vx: 1180,
      vy: -340,
      ang: 0,
      babkaX: startX - 42,
      babkaY: startY + 6,
      timer: 1.55,
      triggeredZone: true,
    };
    if (window.MurinoAudio && window.MurinoAudio.playPrioraYeet) {
      window.MurinoAudio.playPrioraYeet(api.audioCtx, api.settings.sfxVol);
    }
    api.state.shakeTimer = 0.45;
    api.state.shakePower = 12;
    api.pushPopup(startX, startY - 125, "👵 БАБА КЛАВА: «УБРАЛ СВОЁ КОРЫТО С ДВОРА!!» 💥", "#ef4444", 2.8);
  }

  function startSandboxHeist() {
    if (mq.stage !== "active" || mq.parts.sandbox || runtime.waves.active) return;
    startCameraPan(SANDBOX_X, SANDBOX_Y, "player_then_npc");

    const choiceRow = document.createElement("div");
    choiceRow.className = "myt-choice-row";

    const takeBtn = document.createElement("button");
    takeBtn.type = "button";
    takeBtn.className = "myt-choice-btn-legend";
    takeBtn.textContent = "📦 ЗАБРАТЬ";
    takeBtn.addEventListener("click", () => {
      api.closeMytDialog(true);
      beginSandboxWave(0);
    });

    const closeChoiceBtn = document.createElement("button");
    closeChoiceBtn.type = "button";
    closeChoiceBtn.className = "myt-choice-btn-decline";
    closeChoiceBtn.textContent = "ЗАКРЫТЬ";
    closeChoiceBtn.addEventListener("click", () => {
      api.closeMytDialog();
    });

    choiceRow.appendChild(takeBtn);
    choiceRow.appendChild(closeChoiceBtn);

    showStoryDialog({
      tag: "ДВОР • ПОДЪЕЗД №2",
      portrait: "assets/quest_sandbox.png",
      title: "ЗЕЛЁНЫЙ ЯЩИК С ПЕСКОМ",
      npcId: null,
      hideNextOnLastLine: true,
      hideFooterClose: true,
      customHtmlActions: choiceRow,
      lines: [
        "«Вот он, зелёный ящик с песком — то, что мне нужно!»",
      ],
      actions: [],
    });
  }

  function beginSandboxWave(waveIdx) {
    const cfg = WAVE_CONFIGS[waveIdx];
    const w = runtime.waves;
    w.active = true;
    w.waveIdx = waveIdx;
    w.bannerTimer = 2.0;
    w.enemies = [];

    const babkaNames = api.BABKA_NAMES || ["Баба Клава", "Зинаида Петровна", "Баба Нюра", "Галина Ивановна", "Баба Люба"];
    for (let i = 0; i < cfg.babkas; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx = Math.max(120, Math.min(2980, SANDBOX_X + side * (260 + i * 75)));
      const sy = 415 + (i % 4) * 58;
      const bType = (i + 1) % 5;
      w.enemies.push({
        kind: "babka",
        name: babkaNames[bType],
        variant: bType,
        weaponKind: "cane",
        weaponIdx: (i + waveIdx) % 5,
        x: sx,
        y: sy,
        hp: cfg.bHp,
        maxHp: cfg.bHp,
        dmg: cfg.dmg,
        speed: cfg.spd,
        dir: side < 0 ? 1 : -1,
        cd: 0.9 + (i % 3) * 0.25,
        rangedCd: 2.2 + (i % 3) * 0.7,
        swingTimer: 0,
        angryTimer: 1.5,
        hitFlash: 0,
        shake: 0,
        koTimer: 0,
        koVx: 0,
        koVy: 0,
        koAng: 0,
        phase: Math.random() * 6,
        shout: i === 0 ? BABKA_WAVE_SHOUTS[waveIdx % BABKA_WAVE_SHOUTS.length] : "",
        shoutTimer: i === 0 ? 2.2 : 0,
      });
    }

    for (let j = 0; j < cfg.janitors; j++) {
      const side = j % 2 === 0 ? 1 : -1;
      const sx = Math.max(120, Math.min(2980, SANDBOX_X + side * (320 + j * 85)));
      const sy = 425 + (j % 3) * 68;
      const jIdx = (j + waveIdx) % 5;
      const isShovel = (j + waveIdx) % 5 < 2;
      w.enemies.push({
        kind: "janitor",
        name: JANITOR_NAMES[jIdx],
        variant: jIdx,
        weaponKind: isShovel ? "shovel" : "broom",
        weaponIdx: isShovel ? (j + waveIdx) % 2 : (j + waveIdx) % 3,
        x: sx,
        y: sy,
        hp: cfg.jHp,
        maxHp: cfg.jHp,
        dmg: Math.round(cfg.dmg * 1.25),
        speed: cfg.spd + 12,
        dir: side < 0 ? 1 : -1,
        cd: 1.0 + (j % 3) * 0.3,
        swingTimer: 0,
        angryTimer: 1.6,
        hitFlash: 0,
        shake: 0,
        koTimer: 0,
        koVx: 0,
        koVy: 0,
        koAng: 0,
        phase: Math.random() * 6,
        shout: j === 0 ? JANITOR_SHOUTS[waveIdx % JANITOR_SHOUTS.length] : "",
        shoutTimer: j === 0 ? 2.4 : 0,
      });
    }

    syncHud();
    api.pushPopup(api.state.player.x, api.state.player.y - 140, `⚔️ ВОЛНА ${waveIdx + 1}/5: БАБКИ И ДВОРНИКИ НАСТУПАЮТ!`, "#f87171", 2.2);
  }

  function updateSandboxWaves(dt) {
    if (runtime.prioraYeet.active) {
      const py = runtime.prioraYeet;
      py.timer -= dt;
      py.carX += py.vx * dt;
      py.carY += py.vy * dt;
      py.vy += 420 * dt;
      py.ang += 11 * dt;
      if (py.timer <= 0) py.active = false;
    }

    if (api.state.zoneId === "yard1" && mq.stage === "active" && !mq.parts.sandbox && api.state.drivingPriora) {
      maybeTriggerPrioraYeet();
    }

    const w = runtime.waves;
    if (!w.active || api.state.zoneId !== "yard1") return;
    if (w.bannerTimer > 0) w.bannerTimer = Math.max(0, w.bannerTimer - dt);

    const p = api.state.player;
    let alive = 0;

    for (let i = w.enemies.length - 1; i >= 0; i--) {
      const en = w.enemies[i];
      if (en.hitFlash > 0) en.hitFlash = Math.max(0, en.hitFlash - dt);
      if (en.shake > 0) en.shake = Math.max(0, en.shake - dt);
      if (en.swingTimer > 0) en.swingTimer = Math.max(0, en.swingTimer - dt);
      if (en.angryTimer > 0) en.angryTimer = Math.max(0, en.angryTimer - dt);
      if (en.shoutTimer > 0) en.shoutTimer = Math.max(0, en.shoutTimer - dt);
      if (en.cd > 0) en.cd = Math.max(0, en.cd - dt);
      if (en.rangedCd > 0) en.rangedCd = Math.max(0, en.rangedCd - dt);

      if (en.koTimer > 0) {
        en.koTimer -= dt;
        en.x += en.koVx * dt;
        en.y += en.koVy * dt;
        en.koVy += 420 * dt;
        en.koAng += (en.koVx >= 0 ? 1 : -1) * 9 * dt;
        if (en.koTimer <= 0) w.enemies.splice(i, 1);
        continue;
      }
      if (en.hp <= 0) continue;

      alive += 1;
      const dx = p.x - en.x;
      const dy = p.y - en.y;
      const dist = Math.hypot(dx, dy) || 1;
      en.dir = dx >= 0 ? 1 : -1;

      if (en.kind === "babka" && (en.variant === 1 || en.variant === 2) && (en.rangedCd || 0) <= 0 && !api.state.dead && !api.state.transition.active) {
        if (en.variant === 1 && dist > 95 && dist < 450) {
          const baseAng = Math.atan2((p.y - 52) - (en.y - 58), p.x - en.x);
          for (const spread of [-0.14, 0, 0.14]) {
            const ang = baseAng + spread;
            api.state.bullets.push({
              fromPlayer: false,
              kind: "seed_shell",
              x: en.x + en.dir * 12,
              y: en.y - 58,
              vx: Math.cos(ang) * 365,
              vy: Math.sin(ang) * 365,
              dmg: 4 + w.waveIdx,
              spin: 12,
              rot: ang,
              maxAge: 1.8,
              color: "#e2e8f0",
              age: 0,
            });
          }
          en.rangedCd = 3.3 + Math.random() * 1.0;
          en.shout = "ТЬФУ! СЕМЕЧКИ!";
          en.shoutTimer = 1.3;
          if (window.MurinoAudio) window.MurinoAudio.playBubblePop(api.audioCtx, api.settings.sfxVol * 0.85);
        } else if (en.variant === 2 && dist > 110 && dist < 490) {
          const gAcc = 280;
          const flightT = Math.max(0.42, Math.min(0.82, dist / 430));
          const sx0 = en.x + en.dir * 14;
          const sy0 = en.y - 54;
          const vx = (p.x - sx0) / flightT;
          const vy = ((p.y - 52) - sy0 - 0.5 * gAcc * flightT * flightT) / flightT;
          api.state.bullets.push({
            fromPlayer: false,
            kind: "babka_stone",
            x: sx0,
            y: sy0,
            vx,
            vy,
            gravity: gAcc,
            dmg: 8 + w.waveIdx * 2,
            spin: 9.5,
            rot: 0,
            maxAge: 2.0,
            color: "#94a3b8",
            age: 0,
          });
          en.rangedCd = 4.4 + Math.random() * 1.2;
          en.shout = "ПОЛУЧАЙ КАМНЕМ!";
          en.shoutTimer = 1.4;
        }
      }
      if (dist > 54) {
        en.x += (dx / dist) * en.speed * dt;
        en.y = Math.max(380, Math.min(675, en.y + (dy / dist) * en.speed * 0.85 * dt));
        en.phase += dt * 10;
      } else if (en.cd <= 0 && !api.state.dead && !api.state.transition.active) {
        en.cd = Math.max(0.85, 1.35 - w.waveIdx * 0.08);
        en.swingTimer = 0.28;
        en.angryTimer = 0.9;
        api.damagePlayer(en.dmg, en.kind === "babka" ? "КЛЮШКОЙ!" : "ЛОПАТОЙ!");
        if (Math.random() < 0.35) {
          en.shout = en.kind === "babka"
            ? BABKA_WAVE_SHOUTS[Math.floor(Math.random() * BABKA_WAVE_SHOUTS.length)]
            : JANITOR_SHOUTS[Math.floor(Math.random() * JANITOR_SHOUTS.length)];
          en.shoutTimer = 1.6;
        }
      }
    }

    syncHud();
    if (alive === 0 && w.enemies.length === 0) {
      if (w.waveIdx < WAVE_CONFIGS.length - 1) {
        beginSandboxWave(w.waveIdx + 1);
      } else {
        w.active = false;
        syncHud();
        mq.parts.sandbox = true;
        saveState();
        api.addInvItem({
          id: "quest_sandbox",
          name: "Песочница трамвая",
          emoji: "📦",
          img: "assets/quest_sandbox.png",
          stackable: false,
          qty: 1,
          desc: "Отбита у бабок и дворников у 2-го подъезда (3/6)",
        });
        if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
          window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
        }
        api.pushPopup(SANDBOX_X, SANDBOX_Y - 115, "📦 ПЕСОЧНИЦА ЗАХВАЧЕНА! ВСЕ 5 ВОЛН ПРОЙДЕНЫ! (3/6)", "#fde047", 3.0);
      }
    }
  }

  function getNearestWaveEnemy(x, y, maxRange = 900) {
    if (!runtime.waves.active || api.state.zoneId !== "yard1") return null;
    let best = null;
    let bestD = maxRange;
    for (const en of runtime.waves.enemies) {
      if (en.hp > 0 && en.koTimer <= 0) {
        const d = Math.hypot(en.x - x, en.y - y);
        if (d < bestD) {
          bestD = d;
          best = en;
        }
      }
    }
    return best;
  }

  function hitWaveEnemy(en, dmg, knockDirX, fromBullet = false) {
    if (!en || en.hp <= 0 || en.koTimer > 0) return false;
    en.hp = Math.max(0, en.hp - dmg);
    en.hitFlash = 0.16;
    en.shake = 0.22;
    en.angryTimer = 1.2;
    en.x += (knockDirX >= 0 ? 1 : -1) * (fromBullet ? 10 : 24);
    if (window.MurinoAudio) {
      if (fromBullet) window.MurinoAudio.playBulletHit(api.audioCtx, api.settings.sfxVol);
      else window.MurinoAudio.playMeleeHit(api.audioCtx, api.settings.sfxVol, dmg >= 2);
    }
    if (window.MurinoEffects) {
      window.MurinoEffects.spawnHitSparks(en.x, en.y - 45, "#fde047", 8);
    }
    if (en.hp <= 0) {
      en.koTimer = 0.62;
      en.koVx = (knockDirX >= 0 ? 1 : -1) * 210;
      en.koVy = -150;
      en.koAng = 0;
      if (api.spawnFollarBills) api.spawnFollarBills(en.x, en.y, 2);
    }
    return true;
  }

  function drawYardEntities(ctx, camX, drawList) {
    if (api.state.zoneId !== "yard1") return;
    const sp = api.sprites;

    // 1. Sand storage box prop at Entrance 2 when quest active and not yet taken (or fighting)
    if ((mq.stage === "active" && !mq.parts.sandbox) || runtime.waves.active) {
      drawList.push({
        sortY: SANDBOX_Y,
        fn: () => {
          const sx = SANDBOX_X - camX;
          if (sx < -160 || sx > 1440) return;
          ctx.save();
          ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
          ctx.beginPath();
          ctx.ellipse(sx, SANDBOX_Y + 4, 58, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          if (sp.questSandbox && sp.questSandbox.complete && sp.questSandbox.naturalWidth > 0) {
            const h = 92;
            const w = (sp.questSandbox.naturalWidth / sp.questSandbox.naturalHeight) * h;
            ctx.drawImage(sp.questSandbox, sx - w / 2, SANDBOX_Y - h + 6, w, h);
          }
          if (!runtime.waves.active) {
            ctx.fillStyle = "rgba(10, 12, 16, 0.9)";
            ctx.fillRect(sx - 92, SANDBOX_Y - 122, 184, 22);
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 1.6;
            ctx.strokeRect(sx - 92, SANDBOX_Y - 122, 184, 22);
            ctx.fillStyle = "#fde047";
            ctx.font = "bold 11px Courier New";
            ctx.textAlign = "center";
            ctx.fillText("📦 ЗЕЛЁНЫЙ ЯЩИК С ПЕСКОМ (E)", sx, SANDBOX_Y - 107);
          }
          ctx.restore();
        },
      });
    }

    // 2. Priora Yeet flying animation!
    if (runtime.prioraYeet.active) {
      const py = runtime.prioraYeet;
      drawList.push({
        sortY: 690,
        fn: () => {
          // Baba Klava swinging cane at kick spot
          const bx = py.babkaX - camX;
          const bImg = sp.babkas && sp.babkas[0];
          const cImg = sp.canes && sp.canes[0];
          ctx.save();
          if (bImg && bImg.complete) ctx.drawImage(bImg, bx - 32, py.babkaY - 76, 64, 76);
          if (cImg && cImg.complete) {
            ctx.translate(bx + 20, py.babkaY - 46);
            ctx.rotate(0.85);
            ctx.drawImage(cImg, -10, -48, 22, 54);
          }
          ctx.restore();

          // Spinning airborne Priora!
          const cx = py.carX - camX;
          const pImg = sp.prioraSecret;
          if (pImg && pImg.complete && pImg.naturalWidth > 0) {
            ctx.save();
            ctx.translate(cx, py.carY - 38);
            ctx.rotate(py.ang);
            ctx.drawImage(pImg, -92, -38, 184, 76);
            ctx.restore();
          }
        },
      });
    }

    // 3. Wave Babkas (with canes) & Named Janitors (with shovels/brooms)
    if (runtime.waves.active) {
      for (const en of runtime.waves.enemies) {
        drawList.push({
          sortY: en.y,
          fn: () => {
            const sx = en.x - camX + (en.shake > 0 ? (Math.random() - 0.5) * 8 : 0);
            if (sx < -140 || sx > 1420) return;
            const bob = en.koTimer > 0 ? 0 : Math.abs(Math.sin(en.phase)) * 4.5;
            const img =
              en.kind === "babka"
                ? sp.babkas && sp.babkas[en.variant]
                : en.angryTimer > 0
                ? sp.janitorsAngry && sp.janitorsAngry[en.variant]
                : sp.janitorsCalm && sp.janitorsCalm[en.variant];
            const toolImg =
              en.kind === "babka"
                ? sp.canes && sp.canes[en.weaponIdx]
                : en.weaponKind === "shovel"
                ? sp.shovels && sp.shovels[en.weaponIdx]
                : sp.brooms && sp.brooms[en.weaponIdx];

            const h = en.kind === "babka" ? 80 : 106;
            const w = img && img.complete && img.naturalWidth > 0 ? (img.naturalWidth / img.naturalHeight) * h : 74;

            ctx.save();
            ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
            ctx.beginPath();
            ctx.ellipse(sx, en.y + 3, 24, 7, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.translate(sx, en.y - h * 0.5 - bob);
            if (en.koTimer > 0) {
              ctx.rotate(en.koAng);
              ctx.globalAlpha = Math.max(0, en.koTimer / 0.62);
            } else if (en.dir < 0) {
              ctx.scale(-1, 1);
            }
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.drawImage(img, -w / 2, -h / 2, w, h);
            }
            if (en.hitFlash > 0) {
              ctx.fillStyle = "rgba(239, 68, 68, 0.55)";
              ctx.fillRect(-w / 2, -h / 2, w, h);
            }
            // Draw cane / shovel / broom held in hand, swinging down on attack!
            if (toolImg && toolImg.complete && toolImg.naturalWidth > 0) {
              const th = en.kind === "babka" ? 56 : 74;
              const tw = (toolImg.naturalWidth / toolImg.naturalHeight) * th;
              const swingAng = en.swingTimer > 0 ? 1.05 : -0.32 + Math.sin(en.phase) * 0.12;
              ctx.save();
              ctx.translate(w * 0.34, 4);
              ctx.rotate(swingAng);
              ctx.drawImage(toolImg, -tw * 0.4, -th * 0.85, tw, th);
              ctx.restore();
            }
            ctx.restore();

            // Name & HP bar above active wave enemy
            if (en.hp > 0) {
              ctx.save();
              ctx.font = "bold 10px Tahoma, Arial";
              ctx.textAlign = "center";
              ctx.fillStyle = "rgba(10, 12, 16, 0.82)";
              const nw = ctx.measureText(en.name).width + 12;
              ctx.fillRect(sx - nw / 2, en.y - h - 24 - bob, nw, 15);
              ctx.fillStyle = en.kind === "babka" ? "#fde047" : "#fca5a5";
              ctx.fillText(en.name, sx, en.y - h - 13 - bob);

              const barW = 50;
              ctx.fillStyle = "#090b0f";
              ctx.fillRect(sx - barW / 2, en.y - h - 7 - bob, barW, 6);
              ctx.fillStyle = "#ef4444";
              ctx.fillRect(sx - barW / 2 + 1, en.y - h - 6 - bob, ((barW - 2) * en.hp) / en.maxHp, 4);

              if (en.shoutTimer > 0 && en.shout) {
                ctx.font = "bold 11px Courier New";
                const sw = ctx.measureText(en.shout).width + 14;
                ctx.fillStyle = "#fffbeb";
                ctx.fillRect(sx - sw / 2, en.y - h - 50 - bob, sw, 20);
                ctx.strokeStyle = "#000000";
                ctx.lineWidth = 1.5;
                ctx.strokeRect(sx - sw / 2, en.y - h - 50 - bob, sw, 20);
                ctx.fillStyle = "#000000";
                ctx.fillText(en.shout, sx, en.y - h - 36 - bob);
              }
              ctx.restore();
            }
          },
        });
      }
    }
  }

  // ===== SMARTPHONE HUB (2 APPS: WB & FOG AUCTIONS) =====
  function openPhoneApp(initialScreen = "home") {
    const e = els();
    if (!e.phoneOverlay) return;
    runtime.phone.open = true;
    runtime.phone.screen = (initialScreen === "wb" || initialScreen === "auction") ? initialScreen : "home";
    api.keys.clear();
    renderPhoneApp();
    e.phoneOverlay.classList.remove("hidden");
    if (runtime.phone.pollTimer) clearInterval(runtime.phone.pollTimer);
    runtime.phone.pollTimer = setInterval(() => {
      if (runtime.phone.open && runtime.phone.screen !== "auction") renderPhoneApp();
    }, 400);
  }

  function renderPhoneApp() {
    const e = els();
    if (!e.phoneBody) return;
    const now = Date.now();
    const scr = runtime.phone.screen || "home";
    const wbReady = mq.wbOrdered && now >= mq.wbReadyAt;
    const remSec = mq.wbOrdered && !wbReady ? Math.max(1, Math.ceil((mq.wbReadyAt - now) / 1000)) : 0;

    if (scr === "home") {
      const wbBadge = mq.parts.fuse
        ? `<span class="phone-app-badge done">✓</span>`
        : wbReady
        ? `<span class="phone-app-badge">📦</span>`
        : mq.wbOrdered
        ? `<span class="phone-app-badge">${remSec}с</span>`
        : "";
      const aucBadge = mq.parts.pantograph
        ? `<span class="phone-app-badge done">✓</span>`
        : `<span class="phone-app-badge">🔨</span>`;

      e.phoneBody.innerHTML = `
        <div class="phone-app-header">
          <span style="font-weight:900;font-size:14px;color:#e2e8f0">📱 МУРИНО-ОС</span>
          <span style="font-weight:900;font-size:12px;color:#fde047">${api.state.follars} $F</span>
        </div>
        <div class="phone-home-grid">
          <button id="phone-open-wb-btn" class="phone-app-tile" type="button">
            ${wbBadge}
            <div class="phone-app-icon phone-app-icon-wb">WB</div>
            <div style="font-weight:900;font-size:12px">Wildberries Чюпеп</div>
          </button>
          <button id="phone-open-auction-btn" class="phone-app-tile" type="button">
            ${aucBadge}
            <div class="phone-app-icon phone-app-icon-auction"><img src="assets/fog_suit_portrait.jpg" alt="Фог" /></div>
            <div style="font-weight:900;font-size:12px">Аукционы</div>
          </button>
        </div>
      `;
      const wbBtn = document.getElementById("phone-open-wb-btn");
      const aucBtn = document.getElementById("phone-open-auction-btn");
      if (wbBtn) wbBtn.addEventListener("click", () => { runtime.phone.screen = "wb"; renderPhoneApp(); });
      if (aucBtn) aucBtn.addEventListener("click", () => { runtime.phone.screen = "auction"; renderPhoneApp(); });
      return;
    }

    if (scr === "wb") {
      let statusHtml = "";
      if (mq.parts.fuse) {
        statusHtml = `<div style="padding:10px;border-radius:10px;background:#d1fae5;color:#065f46;font-weight:900;text-align:center">✅ Забрано из ПВЗ Wildberries!</div>`;
      } else if (wbReady) {
        statusHtml = `<div style="padding:10px;border-radius:10px;background:#fef3c7;color:#92400e;font-weight:900;text-align:center">📦 Прибыло в ПВЗ! Беги к <b>Чюпепу Богдановичу</b> на проспект и покажи QR!</div>`;
      } else if (mq.wbOrdered) {
        statusHtml = `<div style="padding:10px;border-radius:10px;background:#ede9fe;color:#5b21b6;font-weight:900;text-align:center">🚚 Курьер мчит в ПВЗ Чюпепа... (${remSec}с)</div>`;
      } else {
        statusHtml = `<button id="milk-wb-order-btn" class="myt-action-btn green" style="width:100%" type="button">🛒 ЗАКАЗАТЬ ЗА 1200 $F (Баланс: ${api.state.follars} $F)</button>`;
      }

      e.phoneBody.innerHTML = `
        <div class="phone-app-header">
          <button id="phone-back-home-btn" class="phone-back-btn" type="button">← Назад</button>
          <span style="font-weight:900;font-size:13px;color:#e9d5ff">🟣 WB ЧЮПЕП</span>
          <span style="font-weight:900;font-size:12px;color:#fde047">${api.state.follars} $F</span>
        </div>
        <div class="milk-phone-product">
          <img src="assets/quest_fuse_relay.png" alt="Предохранитель" />
          <div>
            <div style="font-weight:900;font-size:13px">Высоковольтный предохранитель (блок реле)</div>
            <div style="font-size:11px;color:#6b21a8;margin-top:3px">ПВЗ «Wildberries Чюпеп» • Срочная доставка 4с</div>
            <div style="font-weight:900;color:#7e22ce;margin-top:4px">1200 $F</div>
          </div>
        </div>
        ${statusHtml}
      `;
      const backBtn = document.getElementById("phone-back-home-btn");
      if (backBtn) backBtn.addEventListener("click", () => { runtime.phone.screen = "home"; renderPhoneApp(); });
      const orderBtn = document.getElementById("milk-wb-order-btn");
      if (orderBtn) {
        orderBtn.addEventListener("click", () => {
          if (!api.spendFollars(1200)) {
            api.pushPopup(api.state.player.x, api.state.player.y - 120, "❌ Нужно 1200 $F!", "#f87171", 1.5);
            return;
          }
          mq.wbOrdered = true;
          mq.wbReadyAt = Date.now() + 4000;
          saveState();
          if (window.MurinoAudio) window.MurinoAudio.playCashRegister(api.audioCtx, api.settings.sfxVol);
          renderPhoneApp();
        });
      }
      return;
    }

    // Screen: "auction"
    const a = runtime.auction;
    if (mq.parts.pantograph) {
      e.phoneBody.innerHTML = `
        <div class="phone-app-header">
          <button id="phone-back-home-btn" class="phone-back-btn" type="button">← Назад</button>
          <span style="font-weight:900;font-size:13px;color:#fde047">🔨 АУКЦИОНЫ ФОГА</span>
          <span style="font-weight:900;font-size:12px;color:#fde047">${api.state.follars} $F</span>
        </div>
        <div class="phone-auction-card">
          <img src="assets/quest_pantograph.png" alt="Пантограф" />
          <div>
            <div style="font-weight:900;color:#4ade80;font-size:14px">✅ Лот №1 выкуплен тобой!</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:4px">Пантограф трамвая уже у тебя в инвентаре.</div>
          </div>
        </div>
      `;
      const backBtn = document.getElementById("phone-back-home-btn");
      if (backBtn) backBtn.addEventListener("click", () => { runtime.phone.screen = "home"; renderPhoneApp(); });
      return;
    }

    const logHtml = a.log.length
      ? a.log.map((item) => `<div style="color:${item.color};margin-bottom:3px">${item.html}</div>`).join("")
      : `<div style="color:#94a3b8">Фог ждёт старта торгов. Нажми кнопку ниже, чтобы объявить начало аукциона!</div>`;

    let actionHtml = "";
    if (a.phase === "idle" || a.phase === "lost") {
      actionHtml = `<button id="phone-auc-start-btn" class="myt-choice-btn-legend" style="width:100%" type="button">${a.phase === "lost" ? "🔄 НАЧАТЬ НОВЫЕ ТОРГИ" : "🔨 НАЧАТЬ ТОРГИ ЗА ПАНТОГРАФ"}</button>`;
    } else if (a.leader === "ТЫ") {
      actionHtml = `<button class="myt-choice-btn-legend" style="width:100%;opacity:0.75" type="button" disabled>⏳ Твоя ставка ${a.bid} $F лидирует...</button>`;
    } else {
      const nextBid = a.bid + 100;
      const canAfford = api.state.follars >= nextBid;
      actionHtml = `<button id="phone-auc-bid-btn" class="myt-choice-btn-legend" style="width:100%" type="button">🔨 ПОСТАВИТЬ +100 $F (${nextBid} $F)${canAfford ? "" : " • МАЛО $F"}</button>`;
    }

    e.phoneBody.innerHTML = `
      <div class="phone-app-header">
        <button id="phone-back-home-btn" class="phone-back-btn" type="button">← Назад</button>
        <span style="font-weight:900;font-size:13px;color:#fde047">🔨 АУКЦИОНЫ ФОГА</span>
        <span style="font-weight:900;font-size:12px;color:#fde047">${api.state.follars} $F</span>
      </div>
      <div class="phone-auction-card">
        <img src="assets/quest_pantograph.png" alt="Пантограф" />
        <div style="flex:1;min-width:0">
          <div style="font-weight:900;font-size:13px;color:#f8fafc">Пантограф трамвая</div>
          <div style="font-size:20px;font-weight:900;color:#fde047;margin:2px 0">${a.bid} $F</div>
          <div style="font-size:11px;color:${a.leader === "ТЫ" ? "#4ade80" : "#fbbf24"};font-weight:700">Лидер: ${a.leader}</div>
        </div>
      </div>
      <div id="phone-auc-log" class="phone-auction-log">${logHtml}</div>
      ${actionHtml}
    `;

    const logEl = document.getElementById("phone-auc-log");
    if (logEl) logEl.scrollTop = logEl.scrollHeight;

    const backBtn = document.getElementById("phone-back-home-btn");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        clearAuctionTimers();
        if (runtime.auction.phase !== "won" && runtime.auction.phase !== "lost") {
          runtime.auction.active = false;
          runtime.auction.phase = "idle";
        }
        runtime.phone.screen = "home";
        renderPhoneApp();
      });
    }
    const startBtn = document.getElementById("phone-auc-start-btn");
    if (startBtn) startBtn.addEventListener("click", startPhoneAuction);
    const bidBtn = document.getElementById("phone-auc-bid-btn");
    if (bidBtn) bidBtn.addEventListener("click", placePlayerAuctionBid);
  }

  function closePhoneApp() {
    clearAuctionTimers();
    if (runtime.auction.active) {
      runtime.auction.active = false;
      runtime.auction.phase = "idle";
    }
    runtime.phone.open = false;
    if (runtime.phone.pollTimer) {
      clearInterval(runtime.phone.pollTimer);
      runtime.phone.pollTimer = null;
    }
    const e = els();
    if (e.phoneOverlay) e.phoneOverlay.classList.add("hidden");
  }

  function pickupWbFuse(closeChupapCb) {
    if (!mq.wbOrdered || Date.now() < mq.wbReadyAt || mq.parts.fuse) return;
    mq.parts.fuse = true;
    saveState();
    api.addInvItem({
      id: "quest_fuse_relay",
      name: "Высоковольтный предохранитель",
      emoji: "⚡",
      img: "assets/quest_fuse_relay.png",
      stackable: false,
      qty: 1,
      desc: "Блок реле с Wildberries (4/6)",
    });
    if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
      window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
    }
    if (typeof closeChupapCb === "function") closeChupapCb();
    api.pushPopup(515, 310, "📦 ПРЕДОХРАНИТЕЛЬ ВЫДАН ПО QR! (4/6)", "#e879f9", 2.5);
  }

  // ===== QUEST 5: ARTUR TRACTION MOTOR =====
  function openArturQuestDialog() {
    if (mq.stage !== "active") return;
    startCameraPan(api.state.myt.artur.x, api.state.myt.artur.y, "player_then_npc");
    const washed = api.state.myt.washedCount || 0;
    const pods = api.getInvQty("tide_pod");

    if (!mq.arturStarted) {
      showStoryDialog({
        tag: "ХИМ ГРАД • АРТУР • ТАЙНЫЙ ДВИГАТЕЛЬ",
        portrait: "assets/mytishchi_artur_portrait.jpg",
        title: "АРТУР",
        npcId: "artur",
        lines: [
          "«Эй! Чего уставился на мой синий рюкзак бесконечности? Тяговый электродвигатель от трамвая? Да, он у меня… но <b>я его тебе просто так ни за что не отдам</b> — я прекрасно знаю, зачем он тебе нужен!»",
        ],
        actions: [
          {
            label: "💬 «Может, я могу что-то сделать для тебя?»",
            green: true,
            onClick: () => {
              showStoryDialog({
                tag: "СДЕЛКА С АРТУРОМ",
                portrait: "assets/mytishchi_artur_portrait.jpg",
                title: "АРТУР",
                npcId: "artur",
                lines: [
                  "«Хм... ладно, раз уж ты спрашиваешь по-хорошему. Помоги с уборкой грязней: помой в ваннах у Мойдодыра <b>30 грязней</b> и принеси мне <b>15 капсул для стирки</b>!»",
                  "«Сделаешь всё это — и так уж и быть, уступлю тебе двигатель из рюкзака.»",
                ],
                onLineStart: (idx) => setCameraSpeaker(idx === 0 ? "npc" : "npc"),
                actions: [
                  {
                    label: "🤝 ПО РУКАМ! ПРИСТУПАЮ",
                    green: true,
                    onClick: () => {
                      mq.arturStarted = true;
                      saveState();
                      api.closeMytDialog();
                    },
                  },
                ],
              });
            },
          },
        ],
      });
      return;
    }

    const ready = washed >= 30 && pods >= 15;
    const actions = [];
    if (ready) {
      actions.push({
        label: "📦 ОТДАТЬ 15 КАПСУЛ И ЗАБРАТЬ ДВИГАТЕЛЬ!",
        green: true,
        onClick: () => {
          api.removeInvItem("tide_pod", 15);
          mq.parts.motor = true;
          saveState();
          api.addInvItem({
            id: "quest_traction_motor",
            name: "Тяговый электродвигатель",
            emoji: "⚙️",
            img: "assets/quest_traction_motor.png",
            stackable: false,
            qty: 1,
            desc: "Из пустотного портфеля Артура (5/6)",
          });
          if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
            window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
          }
          showStoryDialog({
            tag: "ПОЛУЧЕН ТЯГОВЫЙ ЭЛЕКТРОДВИГАТЕЛЬ! • 5/6",
            portrait: "assets/mytishchi_artur_portrait.jpg",
            title: "АРТУР",
            npcId: "artur",
            lines: [
              "«Ладно, уговорил, забирай этот свой <b>Тяговый электродвигатель</b>... Честно говоря, <b>он мне и не был нужен</b> — просто занимал лишнее место в моём пустотном портфеле!»",
            ],
            actions: [],
          });
        },
      });
    }

    showStoryDialog({
      tag: "ХИМ ГРАД • СДЕЛКА С АРТУРОМ",
      portrait: "assets/mytishchi_artur_portrait.jpg",
      title: "АРТУР",
      npcId: "artur",
      lines: [
        `«Как успехи? Надо:<br>• <b>Помыть грязней:</b> ${washed} / 30 ${washed >= 30 ? "✅" : "⏳"}<br>• <b>Капсулы для стирки:</b> ${pods} / 15 ${pods >= 15 ? "✅" : "⏳"}»`,
      ],
      actions,
    });
  }

  // ===== QUEST 6: KADYROV GREETING & TESLA DRAG RACE MINI-GAME =====
  function startDragRace() {
    if (mq.stage !== "active" || mq.parts.battery) return;
    if (!api.spendFollars(500)) {
      api.setTajikSpeech("«Аренда Приоры для гонки стоит 500 $F, дон! Набери денег!»");
      api.pushPopup(api.state.player.x, api.state.player.y - 125, "❌ Нужно 500 $F на аренду Приоры!", "#f87171", 1.8);
      return;
    }
    mq.raceAttempts += 1;
    saveState();

    const e = els();
    if (!e.raceOverlay || !e.raceCanvas) return;
    api.closeTajikDialog(true);
    api.keys.clear();

    const r = runtime.race;
    r.open = true;
    r.phase = "countdown";
    r.countdown = 3.0;
    r.lastBeepSec = 4;
    r.pDist = 0;
    r.kDist = 0;
    r.pSpeed = 0;
    r.kSpeed = 0;
    r.nitroTimer = 0;
    r.nitroSpawnIn = 5.5 + Math.random() * 2.0;
    r.trackScroll = 0;
    r.clicks = 0;
    r.won = false;

    clearNitroButtons();
    e.raceOverlay.classList.remove("hidden");
    if (e.raceStatus) e.raceStatus.textContent = "Готовься! Быстро кликай по экрану (или жми Пробел без удержания) и лови «НИТРО»!";

    const ctx = e.raceCanvas.getContext("2d");
    const FINISH_DIST = 17400; // ~62-64s Murino street race with no countdown end timer
    let lastTs = performance.now();

    const loop = (now) => {
      if (!r.open) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (r.phase === "countdown") {
        r.countdown -= dt;
        const sec = Math.ceil(r.countdown);
        if (sec < r.lastBeepSec && sec >= 1) {
          r.lastBeepSec = sec;
          if (window.MurinoAudio && window.MurinoAudio.playRaceCountdownBeep) {
            window.MurinoAudio.playRaceCountdownBeep(api.audioCtx, api.settings.sfxVol, false);
          }
        }
        if (r.countdown <= 0) {
          r.phase = "go";
          if (window.MurinoAudio && window.MurinoAudio.playRaceCountdownBeep) {
            window.MurinoAudio.playRaceCountdownBeep(api.audioCtx, api.settings.sfxVol, true);
          }
          if (e.raceStatus) e.raceStatus.textContent = "🔥 ЖМИ КАК МОЖНО БЫСТРЕЕ! НЕ ДАЙ ТЕСЛЕ КАДЫРОВА УЙТИ В ОТРЫВ!";
        }
      } else if (r.phase === "go") {
        if (r.nitroTimer > 0) r.nitroTimer = Math.max(0, r.nitroTimer - dt);
        r.nitroSpawnIn -= dt;
        if (r.nitroSpawnIn <= 0) {
          r.nitroSpawnIn = 7.0 + Math.random() * 3.5;
          spawnNitroButton();
        }

        // Player speed decay requires brisk clicking (~5.2-6 CPS + nitro) to overtake Kadyrov's Cybertruck
        const cap = r.nitroTimer > 0 ? 455 : 338;
        const drag = (115 + r.pSpeed * 0.34) * dt;
        const nitroPush = r.nitroTimer > 0 ? 250 * dt : 0;
        r.pSpeed = Math.max(0, Math.min(cap, r.pSpeed - drag + nitroPush));

        // Kadyrov's Cybertruck electric pace (~262..282 u/s -> ~63s finish)
        const targetK = 262 + (r.kDist / FINISH_DIST) * 20 + Math.sin(now * 0.0022) * 12;
        r.kSpeed += (targetK - r.kSpeed) * Math.min(1, dt * 2.8);

        r.pDist += r.pSpeed * dt;
        r.kDist += r.kSpeed * dt;
        r.trackScroll = (r.trackScroll + Math.max(r.pSpeed, r.kSpeed) * dt * 2.5);

        if (r.pDist >= FINISH_DIST || r.kDist >= FINISH_DIST) {
          r.phase = "finish";
          r.won = r.pDist >= r.kDist;
          clearNitroButtons();
          setTimeout(() => {
            if (r.open) finishDragRace(r.won);
          }, 1100);
        }
      }

      drawDragRaceCanvas(ctx, e.raceCanvas.width, e.raceCanvas.height, r, FINISH_DIST, now / 1000);
      r.raf = requestAnimationFrame(loop);
    };
    r.raf = requestAnimationFrame(loop);
  }

  function boostPrioraTap() {
    const r = runtime.race;
    if (!r.open || r.phase !== "go") return;
    r.clicks += 1;
    r.pSpeed = Math.min(r.nitroTimer > 0 ? 455 : 338, r.pSpeed + 42);
  }

  function spawnNitroButton() {
    const e = els();
    if (!e.raceStage) return;
    const old = e.raceStage.querySelector(".milk-nitro-float");
    if (old) old.remove();
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "milk-nitro-float";
    btn.textContent = "🔥 НИТРО!";
    btn.style.left = `${14 + Math.random() * 68}%`;
    btn.style.top = `${16 + Math.random() * 58}%`;
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      runtime.race.nitroTimer = 2.6;
      runtime.race.pSpeed = Math.max(runtime.race.pSpeed + 120, 405);
      if (window.MurinoAudio && window.MurinoAudio.playNitroBoost) {
        window.MurinoAudio.playNitroBoost(api.audioCtx, api.settings.sfxVol);
      }
      btn.remove();
    });
    e.raceStage.appendChild(btn);
    setTimeout(() => {
      if (btn.parentNode) btn.remove();
    }, 2300);
  }

  function clearNitroButtons() {
    const e = els();
    if (e.raceStage) e.raceStage.querySelectorAll(".milk-nitro-float").forEach((n) => n.remove());
  }

  function drawDragRaceCanvas(ctx, w, h, r, finishDist, t) {
    const horizonY = h * 0.44;
    // 1. Gritty Murino twilight sky & fog gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#0b1120");
    sky.addColorStop(0.55, "#1e293b");
    sky.addColorStop(1, "#334155");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY);

    // 2. Parallax Murino 20-story panel highrises with lit windows & local signs
    const bScroll = (r.trackScroll * 0.22) % 360;
    for (let i = -1; i <= Math.ceil(w / 180) + 1; i++) {
      const idx = Math.floor((r.trackScroll * 0.22) / 180) + i;
      const bx = i * 180 - (bScroll % 180);
      const bh = 95 + (Math.abs((idx * 73) % 78));
      const by = horizonY - bh;
      ctx.fillStyle = idx % 2 === 0 ? "#18202c" : "#111827";
      ctx.fillRect(bx, by, 162, bh);
      ctx.strokeStyle = "rgba(71, 85, 105, 0.35)";
      ctx.strokeRect(bx, by, 162, bh);

      // Panel windows
      for (let wy = by + 10; wy < horizonY - 18; wy += 16) {
        for (let wx = bx + 12; wx < bx + 150; wx += 18) {
          const lit = ((idx * 31 + wx * 7 + wy * 13) % 5);
          ctx.fillStyle = lit === 0 ? "#fde047" : lit === 2 ? "#7dd3fc" : "rgba(15, 23, 42, 0.85)";
          ctx.fillRect(wx, wy, 10, 9);
        }
      }
      // Classic Murino shop neon strip on bottom floor
      if (idx % 3 === 0) {
        ctx.fillStyle = "rgba(220, 38, 38, 0.85)";
        ctx.fillRect(bx + 18, horizonY - 15, 96, 11);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 8px Courier New";
        ctx.fillText("ПИВО 24 • ШАУРМА", bx + 22, horizonY - 7);
      }
    }

    // 3. Murino street lamps & glowing orange fog cones along guardrail
    const lScroll = (r.trackScroll * 0.55) % 240;
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, horizonY - 7, w, 7);
    for (let lx = -lScroll; lx < w + 240; lx += 240) {
      ctx.fillStyle = "#64748b";
      ctx.fillRect(lx - 3, horizonY - 78, 6, 78);
      ctx.fillRect(lx - 2, horizonY - 78, 22, 5);
      const lg = ctx.createRadialGradient(lx + 14, horizonY - 70, 4, lx + 14, horizonY - 12, 86);
      lg.addColorStop(0, "rgba(251, 146, 60, 0.42)");
      lg.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx + 14, horizonY - 35, 86, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(lx + 14, horizonY - 73, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Wet Murino cracked dark asphalt (2 lanes)
    const roadG = ctx.createLinearGradient(0, horizonY, 0, h);
    roadG.addColorStop(0, "#141820");
    roadG.addColorStop(0.5, "#1f242f");
    roadG.addColorStop(1, "#0f131a");
    ctx.fillStyle = roadG;
    ctx.fillRect(0, horizonY, w, h - horizonY);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(0, horizonY, w, 5);
    ctx.fillRect(0, h - 5, w, 5);

    // Passing manhole covers & subtle puddles
    const dScroll = r.trackScroll % 320;
    for (let mx = -dScroll; mx < w + 320; mx += 320) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.beginPath();
      ctx.ellipse(mx + 90, horizonY + (h - horizonY) * 0.25, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
      ctx.beginPath();
      ctx.ellipse(mx + 220, horizonY + (h - horizonY) * 0.74, 42, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center dashed line
    const lineOff = r.trackScroll % 120;
    ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
    for (let x = -lineOff; x < w + 120; x += 120) {
      ctx.fillRect(x, horizonY + (h - horizonY) * 0.5 - 3, 62, 6);
    }

    // 5. Dynamic camera tracking cars relative to each other + visible checkered Finish Gate!
    const sp = api.sprites;
    const pRatio = Math.min(1, r.pDist / finishDist);
    const kRatio = Math.min(1, r.kDist / finishDist);
    const camAnchor = 310;
    const relScale = 0.85;
    const pX = Math.max(130, Math.min(w - 150, camAnchor + (r.pDist - r.kDist) * 0.42));
    const kX = Math.max(115, Math.min(w - 135, pX + (r.kDist - r.pDist) * relScale));
    const pY = horizonY + (h - horizonY) * 0.26;
    const kY = horizonY + (h - horizonY) * 0.75;

    // Checkered Finish Banner sliding in during last 900 units!
    const remPlayer = finishDist - r.pDist;
    const finishX = pX + remPlayer * relScale;
    if (finishX < w + 120) {
      for (let ry = horizonY; ry < h; ry += 14) {
        const idxR = Math.floor(ry / 14);
        ctx.fillStyle = idxR % 2 === 0 ? "#ffffff" : "#090b0f";
        ctx.fillRect(finishX - 8, ry, 8, 14);
        ctx.fillStyle = idxR % 2 === 0 ? "#090b0f" : "#ffffff";
        ctx.fillRect(finishX, ry, 8, 14);
      }
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.fillRect(finishX - 42, horizonY - 30, 84, 22);
      ctx.fillStyle = "#fde047";
      ctx.font = "900 12px Tahoma";
      ctx.textAlign = "center";
      ctx.fillText("ФИНИШ!", finishX, horizonY - 15);
      ctx.textAlign = "left";
    }

    // Top Lane: Rented Priora (with Mellstroy head in window!)
    const pVib = r.phase === "go" ? Math.sin(t * 42) * Math.min(2.2, r.pSpeed / 160) : 0;
    // Headlight beam
    const pBeam = ctx.createLinearGradient(pX + 70, pY, pX + 225, pY);
    pBeam.addColorStop(0, "rgba(254, 240, 138, 0.42)");
    pBeam.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = pBeam;
    ctx.beginPath();
    ctx.moveTo(pX + 74, pY - 8 + pVib);
    ctx.lineTo(pX + 230, pY - 34);
    ctx.lineTo(pX + 230, pY + 26);
    ctx.closePath();
    ctx.fill();

    if (r.nitroTimer > 0) {
      const fl = ctx.createLinearGradient(pX - 145, 0, pX - 75, 0);
      fl.addColorStop(0, "rgba(56, 189, 248, 0)");
      fl.addColorStop(1, "rgba(56, 189, 248, 0.95)");
      ctx.fillStyle = fl;
      ctx.fillRect(pX - 145, pY + 6 + pVib, 70, 14);
    }
    const prioraSpr = (sp.prioraSecret && sp.prioraSecret.complete) ? sp.prioraSecret : sp.priora;
    if (prioraSpr && prioraSpr.complete && prioraSpr.naturalWidth > 0) {
      ctx.drawImage(prioraSpr, pX - 96, pY - 40 + pVib, 192, 80);
    }
    if (sp.mellIdle && sp.mellIdle.complete && sp.mellIdle.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pX + 4, pY - 16 + pVib, 13, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        sp.mellIdle,
        0, 0, sp.mellIdle.naturalWidth, sp.mellIdle.naturalHeight * 0.25,
        pX - 10, pY - 30 + pVib, 28, 28
      );
      ctx.restore();
    }

    // Bottom Lane: Kadyrov's Matte Cybertruck from the basement (mirrored facing right, Kadyrov head in window!)
    const kVib = r.phase === "go" ? Math.cos(t * 36) * 1.4 : 0;
    const tBeam = ctx.createLinearGradient(kX + 80, kY, kX + 250, kY);
    tBeam.addColorStop(0, "rgba(224, 242, 254, 0.48)");
    tBeam.addColorStop(1, "rgba(224, 242, 254, 0)");
    ctx.fillStyle = tBeam;
    ctx.beginPath();
    ctx.moveTo(kX + 82, kY - 10 + kVib);
    ctx.lineTo(kX + 255, kY - 36);
    ctx.lineTo(kX + 255, kY + 28);
    ctx.closePath();
    ctx.fill();

    const tImg = (sp.basementTesla && sp.basementTesla.complete && sp.basementTesla.naturalWidth > 0)
      ? sp.basementTesla
      : sp.questKadyrovTesla;
    if (tImg && tImg.complete && tImg.naturalWidth > 0) {
      const tw = 216;
      const th = (tImg.naturalHeight / tImg.naturalWidth) * tw;
      ctx.save();
      ctx.translate(kX, kY + kVib - 8);
      if (tImg === sp.basementTesla) ctx.scale(-1, 1); // Mirror basement Cybertruck to drive right
      ctx.drawImage(tImg, -tw / 2, -th * 0.56, tw, th);
      ctx.restore();
    }
    const kHeadSpr = (sp.gunsmith && sp.gunsmith.complete && sp.gunsmith.naturalWidth > 0) ? sp.gunsmith : sp.gunsmithPortrait;
    if (kHeadSpr && kHeadSpr.complete && kHeadSpr.naturalWidth > 0) {
      const iw = kHeadSpr.naturalWidth;
      const ih = kHeadSpr.naturalHeight;
      const isSprite = kHeadSpr === sp.gunsmith;
      const sx = iw * (isSprite ? 0.33 : 0.34);
      const sy = isSprite ? 0 : ih * 0.01;
      const sw = iw * (isSprite ? 0.37 : 0.36);
      const sh = ih * (isSprite ? 0.22 : 0.31);
      ctx.save();
      ctx.beginPath();
      ctx.arc(kX + 18, kY - 19 + kVib, 12.5, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(kHeadSpr, sx, sy, sw, sh, kX + 6, kY - 32 + kVib, 24, 26);
      ctx.restore();
    }

    // Floating Murino snowflakes
    ctx.fillStyle = "rgba(241, 245, 249, 0.55)";
    for (let sIdx = 0; sIdx < 24; sIdx++) {
      const sx = (((sIdx * 97 - r.trackScroll * 1.4) % w) + w) % w;
      const sy = ((sIdx * 53 + t * 58) % h);
      ctx.fillRect(sx, sy, 2.5, 2.5);
    }

    // 6. Race HUD Bar at top (Progress track + Speedometer + Distance left, NO end timer!)
    ctx.save();
    ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
    ctx.beginPath();
    ctx.roundRect(14, 10, w - 28, 52, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const barX = 195;
    const barW = w - 410;
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.roundRect(barX, 31, barW, 10, 5);
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(barX + kRatio * barW, 36, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.arc(barX + pRatio * barW, 36, 7.5, 0, Math.PI * 2);
    ctx.fill();

    const kmh = Math.round(r.pSpeed * 0.52);
    const metersLeft = Math.max(0, Math.round((finishDist - r.pDist) / 10));
    ctx.fillStyle = "#4ade80";
    ctx.font = "900 12px Tahoma";
    ctx.fillText(`🚗 ТЫ: ${kmh} км/ч`, 26, 30);
    ctx.fillStyle = "#fca5a5";
    ctx.fillText(`🏴 ТЕСЛА КАДЫРОВА`, 26, 49);

    ctx.textAlign = "right";
    ctx.fillStyle = "#fde047";
    ctx.font = "900 13px Tahoma";
    ctx.fillText(`ДО ФИНИША: ${metersLeft} м`, w - 26, 40);
    ctx.textAlign = "left";

    // Traffic light during countdown
    if (r.phase === "countdown") {
      ctx.fillStyle = "rgba(2, 6, 23, 0.92)";
      ctx.beginPath();
      ctx.roundRect(w / 2 - 74, 72, 148, 48, 12);
      ctx.fill();
      const lights = [
        { x: w / 2 - 40, on: r.countdown > 2.0, col: "#ef4444" },
        { x: w / 2, on: r.countdown <= 2.0 && r.countdown > 0, col: "#facc15" },
        { x: w / 2 + 40, on: false, col: "#22c55e" },
      ];
      for (const l of lights) {
        ctx.fillStyle = l.on ? l.col : "#334155";
        ctx.beginPath();
        ctx.arc(l.x, 96, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 72px Tahoma";
      ctx.textAlign = "center";
      ctx.fillText(String(Math.max(1, Math.ceil(r.countdown))), w / 2, h * 0.62);
    } else if (r.phase === "finish") {
      ctx.fillStyle = r.won ? "#4ade80" : "#f87171";
      ctx.font = "900 46px Tahoma";
      ctx.textAlign = "center";
      ctx.fillText(r.won ? "🏆 ПОБЕДА В МУРИНО!!" : "💨 ТЕБЯ ОБОГНАЛИ!", w / 2, h * 0.58);
    }
    ctx.restore();
  }

  // ===== GIGA MYT BORDER CHECKPOINT & TRAM DEPOT REPAIR =====
  function gigaKppPortraitFor(em) {
    if (em === "salute") return "assets/giga_kpp_salute_portrait.jpg";
    if (em === "wave") return "assets/giga_kpp_wave_portrait.jpg";
    if (em === "cry") return "assets/giga_kpp_cry_portrait.jpg";
    if (em === "think") return "assets/giga_kpp_think_portrait.jpg";
    return "assets/giga_kpp_calm_portrait.jpg";
  }

  function setGigaKppEmotion(em) {
    const p = document.getElementById("myt-dialog-portrait");
    if (p) p.src = gigaKppPortraitFor(em);
  }

  function countInstalled() {
    return Object.values(mq.installed).filter(Boolean).length;
  }

  function allPartsInstalled() {
    return countInstalled() >= PARTS_META.length;
  }

  function isPartOwned(partId) {
    if (!partId) return false;
    if (mq.parts[partId]) return true;
    const invId = INV_ITEM_BY_PART[partId];
    return Boolean(invId && api && api.getInvQty(invId) > 0);
  }

  function escapeHtmlText(str) {
    return String(str || "МЕЛЛСТРОЙ")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function openGigaBorderDialog() {
    if (!api) return;
    const rawNick = typeof api.getPlayerNick === "function" ? api.getPlayerNick() : "МЕЛЛСТРОЙ";
    const safeNick = escapeHtmlText(rawNick || "МЕЛЛСТРОЙ");
    startCameraPan(395, 442, "player_then_npc");

    const finishCheckpoint = () => {
      const firstOpen = !mq.gigaBorderDone;
      mq.gigaBorderDone = true;
      saveState();
      api.closeMytDialog();
      if (firstOpen) {
        if (window.MurinoAudio) window.MurinoAudio.playMytSplash(api.audioCtx, api.settings.sfxVol);
        api.pushPopup(515, 290, "🚧 ШЛАГБАУМ ПОДНЯТ! ПРОХОД В ДЕПО ОТКРЫТ →", "#4ade80", 2.8);
      }
    };

    const lines = [
      "«Здорово, путник! Добро пожаловать на <b>границу Мытищ</b>. Дальше начинается опасная зона вне защиты города — будь там предельно осторожен!»",
      `<b>${safeNick}:</b> «А как пройти в <b>«Трамвайное депо им. Гига Мыти»</b>? И погоди… это депо случайно не в твою честь названо?»`,
      "«Ха… вон прямо за шлагбаумом дорога ведёт к воротам депо. А названо оно не в мою честь — в честь моего <b>деда</b>. Когда-то давно мой дед и дед <b>Облачного</b> вместе построили это трамвайное депо и проложили ветку до самого Молочного.»",
      "«Потом начались дела у Облачного, пополз чёртов <b>Фог</b>… они перестали за ней следить. А следом сюда прорвались <b>вандалы из Мурино</b> и разгромили там весь трамвайный парк…»",
      "«Ладно… знаешь что? Я, наверное, схожу с тобой — хоть деда вспомню…»",
      "«…[[PAUSE:650]]Погоди. А если я плачу — значит, я <b>выплакиваю самого себя же</b>?..»",
      `«Ладно, <b>${safeNick}</b>, пойдём — нечего штаны просиживать! Шлагбаум поднимаю, жду тебя прямо у трамвая в депо!»`,
    ];

    showStoryDialog({
      tag: "ГРАНИЦА МЫТИЩ • КПП ГИГА МЫТИ",
      portrait: gigaKppPortraitFor("wave"),
      title: "ГИГА МЫТЯ • ПОГРАНИЧНЫЙ ПОСТ",
      npcId: "giga_kpp_border",
      lines,
      onLineStart: (idx) => {
        if (idx === 0) {
          setCameraSpeaker("npc");
          setGigaKppEmotion("wave");
        } else if (idx === 1) {
          setCameraSpeaker("player");
          setGigaKppEmotion("calm");
        } else if (idx === 2 || idx === 3) {
          setCameraSpeaker("npc");
          setGigaKppEmotion("calm");
        } else if (idx === 4) {
          setCameraSpeaker("npc");
          setGigaKppEmotion("cry");
        } else if (idx === 5) {
          setCameraSpeaker("npc");
          setGigaKppEmotion("think");
        } else {
          setCameraSpeaker("npc");
          setGigaKppEmotion("salute");
        }
      },
      actions: [
        {
          label: "🚧 ОТКРЫТЬ ШЛАГБАУМ И ПОЙТИ В ДЕПО",
          green: true,
          onClick: finishCheckpoint,
        },
      ],
      onDone: finishCheckpoint,
    });
  }

  function openGigaDepotDialog() {
    if (!api) return;
    const rawNick = typeof api.getPlayerNick === "function" ? api.getPlayerNick() : "МЕЛЛСТРОЙ";
    const safeNick = escapeHtmlText(rawNick || "МЕЛЛСТРОЙ");
    const installedCount = countInstalled();
    startCameraPan(225, 628, "player_then_npc");

    const finishBriefing = () => {
      if (!mq.gigaDepotBriefed) {
        mq.gigaDepotBriefed = true;
        saveState();
        api.pushPopup(225, 420, "🚧 ГИГА МЫТЯ ВЕРНУЛСЯ НА СВОЙ ПОСТ У КПП!", "#7dd3fc", 2.6);
      }
      api.closeMytDialog();
    };

    const missing = PARTS_META.filter((p) => !mq.installed[p.id]).map((p) => p.title.replace(/^\d+\.\s*/, ""));
    const missingText = missing.length > 0 ? missing.join(", ") : "всё уже установлено";

    const lines = allPartsInstalled()
      ? [
          `«Ну ты монстр, <b>${safeNick}</b>! Все 6 узлов на месте — контактная сеть гудит, мотор ревёт, фары бьют прямо на выезд!»`,
          `«Мой дед и дед Облачного гордились бы таким Мастером-Депо. Трамвай готов к пути в <b>село Молочное</b>, а я возвращаюсь обратно на свой пост у КПП!»`,
        ]
      : [
          `«Вот оно, <b>${safeNick}</b>… <b>«Трамвайное депо им. Гига Мыти»</b>. Смотри, как вандалы всё разнесли — даже ходовую разбили, оба пантографа сорвали и провода сверху оборвали.»`,
          `«Внешние узлы ставь прямо здесь (<b>Пантографы</b> на крышу — тогда и линии электропередач над ними подключатся! — и <b>Двигатель</b> в переднюю тележку), а за остальным заходи внутрь через среднюю дверь (<b>E</b>).<br />Осталось поставить: <b>${missingText}</b>.»`,
          `«Ну всё, <b>${safeNick}</b>, детали я тебе показал — я возвращаюсь обратно на свой пост у КПП, мало ли кто из Мурино сунется. Удачи с трамваем!»`,
        ];

    showStoryDialog({
      tag: `ТРАМВАЙНОЕ ДЕПО ИМ. ГИГА МЫТИ • ${installedCount}/6`,
      portrait: gigaKppPortraitFor("calm"),
      title: "ГИГА МЫТЯ • ДЕПО",
      npcId: "giga_kpp_depot",
      lines,
      onLineStart: (idx) => {
        if (idx === lines.length - 1) setGigaKppEmotion("salute");
        else setGigaKppEmotion("calm");
      },
      actions: [
        {
          label: "📋 КВЕСТОВЫЙ ЖУРНАЛ",
          onClick: () => {
            if (!mq.gigaDepotBriefed) {
              mq.gigaDepotBriefed = true;
              saveState();
            }
            api.closeMytDialog();
            openJournalOverlay();
          },
        },
      ],
      onDone: finishBriefing,
    });
  }

  function openGigaKppReturnDialog() {
    if (!api) return;
    const rawNick = typeof api.getPlayerNick === "function" ? api.getPlayerNick() : "МЕЛЛСТРОЙ";
    const safeNick = escapeHtmlText(rawNick || "МЕЛЛСТРОЙ");
    const installedCount = countInstalled();
    startCameraPan(395, 442, "player_then_npc");

    const lines = allPartsInstalled()
      ? [
          `«Отличная работа, <b>${safeNick}</b>! Слышу, как на рельсах в депо трамвай уже вовсю гудит и светит — все 6/6 деталей на месте!»`,
          "«Шлагбаум всегда открыт для тебя. Скоро проложим путь дальше прямо в <b>село Молочное</b>!»",
        ]
      : [
          `«О, <b>${safeNick}</b>! Я снова на посту у КПП — приглядываю, чтобы грязни и вандалы больше не лезли в депо.»`,
          `«Шлагбаум справа открыт — можешь спокойно заходить в <b>Трамвайное депо</b> в любое время. Поставлено узлов: <b>${installedCount} из 6</b>.»`,
        ];

    showStoryDialog({
      tag: `КПП ГИГА МЫТИ • НА ПОСТУ (${installedCount}/6)`,
      portrait: gigaKppPortraitFor(allPartsInstalled() ? "salute" : "calm"),
      title: "ГИГА МЫТЯ • ПОГРАНИЧНЫЙ ПОСТ",
      npcId: "giga_kpp_border",
      lines,
      actions: [
        {
          label: "📋 КВЕСТОВЫЙ ЖУРНАЛ",
          green: true,
          onClick: () => {
            api.closeMytDialog();
            openJournalOverlay();
          },
        },
      ],
    });
  }

  function tryInstallSlot(partId) {
    const slot = TRAM_SLOTS.find((s) => s.id === partId);
    if (!slot || !api) return false;
    if (mq.installed[partId]) return false;

    if (!isPartOwned(partId)) {
      api.pushPopup(
        slot.x,
        slot.y - 34,
        `❗ НУЖНА ДЕТАЛЬ: ${slot.shortName.toUpperCase()} (СМ. 📜 КВЕСТЫ)`,
        "#fbbf24",
        2.0
      );
      if (window.MurinoAudio) window.MurinoAudio.playBubblePop(api.audioCtx, api.settings.sfxVol * 0.65);
      return false;
    }

    mq.parts[partId] = true;
    mq.installed[partId] = true;
    const invId = INV_ITEM_BY_PART[partId];
    if (invId && api.getInvQty(invId) > 0) {
      api.removeInvItem(invId, 1);
    }
    saveState();

    if (window.MurinoAudio) {
      window.MurinoAudio.playCashRegister(api.audioCtx, api.settings.sfxVol);
    }
    if (window.MurinoEffects) {
      window.MurinoEffects.spawnHitSparks(
        slot.x,
        slot.y,
        partId === "pantograph" ? "#38bdf8" : "#4ade80",
        24
      );
    }

    const doneNow = countInstalled();
    const msg =
      partId === "pantograph"
        ? "⚡ ПАНТОГРАФ УСТАНОВЛЕН! ЛИНИИ ЭЛЕКТРОПЕРЕДАЧ ПОДКЛЮЧЕНЫ!"
        : partId === "motor"
        ? "⚙️ ДВИГАТЕЛЬ УСТАНОВЛЕН! ДОМКРАТЫ УБРАНЫ!"
        : `🔧 ${slot.shortName.toUpperCase()} УСТАНОВЛЕНО! (${doneNow}/6)`;
    api.pushPopup(slot.x, Math.max(95, slot.y - 42), msg, partId === "pantograph" ? "#38bdf8" : "#4ade80", 2.8);

    if (allPartsInstalled()) {
      if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
        window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
      }
      if (window.MurinoEffects) {
        window.MurinoEffects.spawnHitSparks(650, 420, "#fde047", 36);
      }
      api.pushPopup(640, 180, "🚋 ТРАМВАЙ ПОЛНОСТЬЮ ВОССТАНОВЛЕН! (6/6)", "#fde047", 3.6);
    }
    return true;
  }

  function finishDragRace(won) {
    closeRaceOverlay();
    if (won) {
      mq.parts.battery = true;
      saveState();
      api.addInvItem({
        id: "quest_tram_battery",
        name: "Аккумуляторная батарея (АКБ)",
        emoji: "🔋",
        img: "assets/quest_tram_battery.png",
        stackable: false,
        qty: 1,
        desc: "Приз за победу над Теслой Кадырова (6/6)",
      });
      if (window.MurinoAudio && window.MurinoAudio.playLegendaryReveal) {
        window.MurinoAudio.playLegendaryReveal(api.audioCtx, api.settings.sfxVol);
      }
      showStoryDialog({
        tag: "ПОБЕДА В ГОНКЕ • АКБ ПОЛУЧЕН! 6/6",
        portrait: "assets/gunsmith_portrait.jpg",
        title: "РАМЗАН КАДЫРОВ-ДОН",
        npcId: "gunsmith",
        lines: [
          "«Вааай, неплохо гоняешь, брат, дон!! На обычной Приоре мою Теслу сделал — уважаю! Забирай <b>Аккумулятор (АКБ)</b>, заслужил!»",
          "«И знай: с таким стилем вождения тебе 100% нужно будет заглянуть на <b>«Чеченские гонки»</b> — мы их уже скоро откроем!»",
        ],
        actions: [],
      });
    } else {
      showStoryDialog({
        tag: "ПОРАЖЕНИЕ В ГОНКЕ",
        portrait: "assets/gunsmith_portrait.jpg",
        title: "РАМЗАН КАДЫРОВ-ДОН",
        npcId: "gunsmith",
        lines: [
          "«Хахаха, ты чё, реально проиграл?! <b>Ебаный лох</b>, дон!! Тренируй пальцы и тапай быстрее по нитро — захочешь реванш, арендуй Приору ещё за 500 $F!»",
        ],
        actions: [
          {
            label: "🏎️ АРЕНДОВАТЬ ПРИОРУ ЕЩЁ РАЗ (500 $F)",
            green: true,
            onClick: () => {
              api.closeMytDialog();
              startDragRace();
            },
          },
        ],
      });
    }
  }

  function closeRaceOverlay() {
    const r = runtime.race;
    r.open = false;
    if (r.raf) {
      cancelAnimationFrame(r.raf);
      r.raf = 0;
    }
    clearNitroButtons();
    const e = els();
    if (e.raceOverlay) e.raceOverlay.classList.add("hidden");
  }

  function init(bridge) {
    api = bridge;
    loadState();

    const e = els();
    if (e.journalBtn) e.journalBtn.addEventListener("click", openJournalOverlay);
    if (e.journalClose) e.journalClose.addEventListener("click", closeJournalOverlay);
    if (e.phoneBtn) e.phoneBtn.addEventListener("click", () => openPhoneApp("home"));
    if (e.phoneCloseBtn) e.phoneCloseBtn.addEventListener("click", closePhoneApp);
    if (e.raceCloseBtn) e.raceCloseBtn.addEventListener("click", closeRaceOverlay);
    if (e.raceCanvas) e.raceCanvas.addEventListener("mousedown", boostPrioraTap);
    if (e.raceCanvas) e.raceCanvas.addEventListener("touchstart", (ev) => { ev.preventDefault(); boostPrioraTap(); }, { passive: false });

    window.addEventListener("keydown", (ev) => {
      if (runtime.race.open && ev.code === "Space") {
        ev.preventDefault();
        if (!ev.repeat) boostPrioraTap();
      } else if (ev.code === "Escape") {
        if (runtime.race.open) closeRaceOverlay();
        if (runtime.phone.open) closePhoneApp();
        closeJournalOverlay();
      }
    });

    syncHud();
  }

  window.MurinoMilkQuest = {
    init,
    getState: () => mq,
    isOverlayOpen: () => Boolean(
      (els().journalOverlay && !els().journalOverlay.classList.contains("hidden")) ||
      runtime.phone.open ||
      runtime.race.open
    ),
    isQuestActive: () => mq.stage === "active",
    syncHud,
    countCompleted,
    getCloudEmotion: () => mq.cloudEmotion,
    setCameraSpeaker,
    updateCameraPan,
    getCameraOverride,
    stopCameraPan,
    openCloudEntityDialog,
    openFogHostDialog,
    inspectControllerDoor,
    openPraporQuestDialog,
    startSandboxHeist,
    onEnterZone,
    updateSandboxWaves,
    drawYardEntities,
    getNearestWaveEnemy,
    hitWaveEnemy,
    isWaveActive: () => runtime.waves.active && api && api.state.zoneId === "yard1",
    openPhoneApp,
    closePhoneApp,
    closeJournalOverlay,
    pickupWbFuse,
    openArturQuestDialog,
    startDragRace,
    greetKadyrov: () => {
      mq.kadyrovGreeted = true;
      saveState();
    },
    isKadyrovGreeted: () => mq.kadyrovGreeted,
    isWbReady: () => Boolean(mq.wbOrdered && !mq.parts.fuse && Date.now() >= mq.wbReadyAt),
    needsPraporAk: () => Boolean(mq.stage === "active" && mq.praporStarted && !mq.parts.controller),
    isBorderDone: () => Boolean(mq.gigaBorderDone),
    isDepotBriefed: () => Boolean(mq.gigaDepotBriefed),
    openGigaBorderDialog,
    openGigaDepotDialog,
    openGigaKppReturnDialog,
    getTramSlots: (zoneId) => TRAM_SLOTS.filter((s) => !zoneId || s.zone === zoneId),
    isPartOwned,
    isPartInstalled: (partId) => Boolean(mq.installed[partId]),
    countInstalled,
    allPartsInstalled,
    tryInstallSlot,
    getInstalledMap: () => ({ ...mq.installed }),
  };
})();
