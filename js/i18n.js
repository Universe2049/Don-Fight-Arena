/**
 * DON Fight Club — shared i18n (default: English).
 */
const DONI18n = (() => {
  'use strict';

  const LANG_KEY = 'don_fight_lang';
  const DEFAULT_LANG = 'en';

  const STRINGS = {
    en: {
      'lang.toggle': 'RU',
      'lang.name': 'English',

      'menu.hint': 'Promo battle vs boss DON · NFT marketplace · tournaments',
      'menu.sub': 'Collect stickers and upgrade your fighter in Nexus Lab',
      'menu.back': 'Back',
      'menu.fight.desc': 'Tactical battle vs boss DON in the arena. 150 HP, 12 rounds, YouTube arena.',
      'menu.match.desc': 'Multiplayer PvP — in development. Join the underground fight club.',
      'menu.match.dev': '⚠ Multiplayer battles are in development.',
      'menu.match.club': 'Join the underground fight club to follow news and early access.',
      'menu.match.clubBtn': '🥊 Join Fight Club channel',
      'menu.earn.desc': 'Earn SOUL — invite friends and complete social quests.',
      'menu.soul.balance': 'SOUL',

      'earn.title': 'Earn SOUL',
      'earn.balance': 'Your balance',
      'earn.referral.title': 'Invite a friend',
      'earn.referral.desc': 'Share your link. When a friend opens DON Fight Club in Telegram, you get +50 SOUL.',
      'earn.referral.count': 'Friends invited: {count}',
      'earn.referral.share': 'Share invite link',
      'earn.referral.copied': 'Link copied!',
      'earn.social.title': 'Follow us',
      'earn.social.desc': 'Tap Open to visit our page, then claim +20 SOUL per platform (once).',
      'earn.social.open': 'Open',
      'earn.social.claim': 'Claim +{amount} SOUL',
      'earn.social.claimLocked': 'Claim locked',
      'earn.social.done': 'Claimed ✓',
      'earn.social.visitFirst': 'Open the link first to unlock claim',
      'earn.social.telegram_channel': 'Telegram channel',
      'earn.social.instagram': 'Instagram',
      'earn.social.x': 'X (Twitter)',
      'earn.social.youtube': 'YouTube',
      'earn.social.tiktok': 'TikTok',
      'earn.claim.ok': '+{amount} SOUL added!',
      'earn.claim.already': 'Already claimed',
      'earn.claim.notVisited': 'Open link first',
      'earn.fight.title': 'Survive 12 rounds',
      'earn.fight.desc': 'Beat boss DON in Fight — +20 SOUL each time you complete all 12 rounds.',
      'earn.share.text': 'Join DON Fight Club — fight boss DON and earn SOUL!',
      'earn.note': 'Rewards are saved on this device.',
      'menu.market.desc': 'Nexus Lab — buy, upgrade and trade NFTs.',
      'menu.tournament.desc': 'Tournaments and championships in DON Fight Arena.',
      'menu.tournament.f1.h': 'Weekly',
      'menu.tournament.f1.p': 'Regular prizes',
      'menu.tournament.f2.h': 'Seasonal',
      'menu.tournament.f2.p': 'Major championships',
      'menu.tournament.f3.h': 'DON Cup',
      'menu.tournament.f3.p': 'Elite league',

      'fight.rotate.title': 'Rotate your device',
      'fight.rotate.sub': 'DON Fight Arena works in landscape only. Turn your phone sideways to enter the coliseum.',
      'fight.loading': 'LOADING ARENA...',
      'fight.backMenu': 'Menu',
      'fight.hp': '❤ HP',
      'fight.stamina': '⚡ Stamina',
      'fight.round': 'Round',
      'fight.defense': 'Defense',
      'fight.attack': 'Attack',
      'fight.zone.head': 'Head',
      'fight.zone.body': 'Body',
      'fight.zone.stomach': 'Stomach',
      'fight.untilStrike': 'until strike',
      'fight.log': 'Battle log',
      'fight.skip.dialogue': '⏭ Dialogue',
      'fight.skip.fight': '⚔ Fight',
      'fight.skip.finale': '🏁 Finale',
      'fight.skip.aria': 'Skip',
      'fight.start.title': 'The coliseum awaits',
      'fight.start.reward': '🎁 Complete 12 rounds — earn +20 SOUL',
      'fight.start.text': 'Pick defense and attack zones each round. You have 5 seconds per round. Survive all 12 rounds against DON to win +20 SOUL.',
      'fight.start.btn': '▶ Enter the arena',
      'fight.continue.btn': '▶ Continue',
      'fight.ending.default': 'Fight over. The crowd chants your name in the DON Fight Arena coliseum.',
      'fight.restart.btn': '🔄 Play again',

      'fight.state.idle': 'Waiting',
      'fight.state.dialogues': 'Dialogues',
      'fight.state.fight': '⚔ FIGHT',
      'fight.state.ending': 'Finale',

      'fight.code.cost': 'Move {code} · costs {cost} stamina (deducted at round end)',
      'fight.code.free': 'Move {code} · free · stamina {stamina}',
      'fight.stamina.low': 'Not enough stamina! You have {stamina}',
      'fight.stamina.logLow': '⚠ Not enough stamina for this move',
      'fight.boss.hint': 'Boss DON — D111 + random attack. Survive 12 rounds!',
      'fight.finisher.wait': 'Finisher · waiting {sec}s',
      'fight.don.won': 'DON won',
      'fight.log.start': '▶ Watching started',
      'fight.log.newGame': 'New game',
      'fight.log.round': 'R{round} {player} vs {don}',
      'fight.log.staminaSpend': '  move −{cost} stamina → {stamina}',
      'fight.log.donHit': '  DON hit! −{dmg} HP ({before} → {after})',
      'fight.log.block': '  block · {action}',
      'fight.log.action': '  {action}',
      'fight.log.restore': '  restore +{gain} → {stamina}',
      'fight.log.defeat': '  defeat · HP {hp} · stamina {stamina}',
      'fight.log.end': '🏁 Fight over',
      'fight.log.victoryReward': '🎁 +{amount} SOUL earned!',

      'fight.result.donHit': 'DON hit: −{dmg} HP',
      'fight.result.donBlocked': 'DON blocked',
      'fight.result.moveCost': 'Move: −{cost} stamina',
      'fight.result.moveFree': 'Move: free',
      'fight.result.stamina': 'stamina {stamina}',

      'fight.end.victory': 'Victory!',
      'fight.end.victoryText': '12 rounds vs DON! HP: {hp}, stamina: {stamina}. +{reward} SOUL earned!',
      'fight.end.defeat': 'Defeat',
      'fight.end.defeatText': 'DON knocked you down. Guard your weak zones.',
      'fight.end.exhaustion': 'Exhaustion',
      'fight.end.exhaustionText': 'Stamina depleted — you could not last 12 rounds.',
      'fight.end.done': 'Fight complete',
      'fight.end.doneText': 'Round {round} / {max}. HP: {hp}.',

      'fight.yt.2': 'Invalid player parameter',
      'fight.yt.5': 'HTML5 player error',
      'fight.yt.100': 'Video not found or removed',
      'fight.yt.101': 'Embedding disabled by owner',
      'fight.yt.150': 'Embedding disabled by owner',
      'fight.yt.153': 'Configuration error (referrer) — refresh the page',
      'fight.yt.openExternal': '▶ Open video on YouTube',
      'fight.yt.timeout': 'YouTube player timeout — check connection',
      'fight.yt.api': 'Failed to load YouTube API',
      'fight.yt.unknown': 'Error code {code}',

      'fight.action.head_strike': 'Head strike!',
      'fight.action.body_blow': 'Body blow!',
      'fight.action.leg_sweep': 'Stomach strike!',
      'fight.action.dodge': 'Dodge!',
      'fight.action.block': 'Block!',
      'fight.action.counter': 'Counter!',
      'fight.action.parry': 'Parry!',
      'fight.action.grapple': 'Grapple!',
      'fight.action.finisher': 'Finisher!',
      'fight.action.miss': 'Miss!',
      'fight.action.critical': 'Critical hit!',
      'fight.action.perfect': 'Perfect defense!',
      'fight.action.clash': 'Pause…',
      'fight.action.arena_cheer': 'Crowd roars!',
    },
    ru: {
      'lang.toggle': 'EN',
      'lang.name': 'Русский',

      'menu.hint': 'Промо-битва с боссом DON · NFT-маркетплейс · турниры',
      'menu.sub': 'Забери стикеры и прокачай бойца в Nexus Lab',
      'menu.back': 'Назад',
      'menu.fight.desc': 'Тактическая битва с боссом DON на арене. 150 HP, 12 раундов, YouTube-арена.',
      'menu.match.desc': 'Мультиплеер PvP — в разработке. Вступай в подпольный клуб.',
      'menu.match.dev': '⚠ Мультиплеерные бои в разработке.',
      'menu.match.club': 'Вступай в подпольный бойцовский клуб, чтобы следить за новостями и ранним доступом.',
      'menu.match.clubBtn': '🥊 Вступить в канал Fight Club',
      'menu.earn.desc': 'Зарабатывай SOUL — приглашай друзей и подписывайся на соцсети.',
      'menu.soul.balance': 'SOUL',

      'earn.title': 'Заработок SOUL',
      'earn.balance': 'Твой баланс',
      'earn.referral.title': 'Пригласи друга',
      'earn.referral.desc': 'Отправь ссылку. Когда друг откроет DON Fight Club в Telegram — +50 SOUL тебе.',
      'earn.referral.count': 'Приглашено друзей: {count}',
      'earn.referral.share': 'Поделиться ссылкой',
      'earn.referral.copied': 'Ссылка скопирована!',
      'earn.social.title': 'Подписки',
      'earn.social.desc': 'Нажми «Открыть», перейди по ссылке — затем забери +20 SOUL за платформу (один раз).',
      'earn.social.open': 'Открыть',
      'earn.social.claim': 'Забрать +{amount} SOUL',
      'earn.social.claimLocked': 'Заблокировано',
      'earn.social.done': 'Получено ✓',
      'earn.social.visitFirst': 'Сначала открой ссылку',
      'earn.social.telegram_channel': 'Telegram-канал',
      'earn.social.instagram': 'Instagram',
      'earn.social.x': 'X (Twitter)',
      'earn.social.youtube': 'YouTube',
      'earn.social.tiktok': 'TikTok',
      'earn.claim.ok': '+{amount} SOUL начислено!',
      'earn.claim.already': 'Уже получено',
      'earn.claim.notVisited': 'Сначала открой ссылку',
      'earn.fight.title': '12 раундов в Fight',
      'earn.fight.desc': 'Победи босса DON — +20 SOUL за каждое прохождение всех 12 раундов.',
      'earn.share.text': 'Заходи в DON Fight Club — битва с DON и SOUL!',
      'earn.note': 'Награды сохраняются на устройстве.',
      'menu.market.desc': 'Nexus Lab — покупка, заточка и обмен NFT.',
      'menu.tournament.desc': 'Турниры и чемпионаты DON Fight Arena.',
      'menu.tournament.f1.h': 'Еженедельные',
      'menu.tournament.f1.p': 'Регулярные призы',
      'menu.tournament.f2.h': 'Сезонные',
      'menu.tournament.f2.p': 'Крупные чемпионаты',
      'menu.tournament.f3.h': 'Кубок DON',
      'menu.tournament.f3.p': 'Элитная лига',

      'fight.rotate.title': 'Поверните устройство',
      'fight.rotate.sub': 'DON Fight Arena работает только в горизонтальном режиме. Поверните телефон landscape для входа в колизей.',
      'fight.loading': 'ЗАГРУЗКА АРЕНЫ...',
      'fight.backMenu': 'Меню',
      'fight.hp': '❤ Жизни',
      'fight.stamina': '⚡ Стамина',
      'fight.round': 'Раунд',
      'fight.defense': 'Защита',
      'fight.attack': 'Атака',
      'fight.zone.head': 'Голова',
      'fight.zone.body': 'Туловище',
      'fight.zone.stomach': 'Живот',
      'fight.untilStrike': 'до удара',
      'fight.log': 'Лог боя',
      'fight.skip.dialogue': '⏭ Диалог',
      'fight.skip.fight': '⚔ Бой',
      'fight.skip.finale': '🏁 Финал',
      'fight.skip.aria': 'Промотка',
      'fight.start.title': 'Колизей ждёт',
      'fight.start.reward': '🎁 Пройди 12 раундов — получи +20 SOUL',
      'fight.start.text': 'Выбирай зоны защиты и атаки каждый раунд. На ход — 5 секунд. Продержись 12 раундов против DON и получи +20 SOUL.',
      'fight.start.btn': '▶ Войти на арену',
      'fight.continue.btn': '▶ Продолжить',
      'fight.ending.default': 'Бой завершён. Толпа скандирует твоё имя в колизее DON Fight Arena.',
      'fight.restart.btn': '🔄 Сыграть снова',

      'fight.state.idle': 'Ожидание',
      'fight.state.dialogues': 'Диалоги',
      'fight.state.fight': '⚔ БОЙ',
      'fight.state.ending': 'Финал',

      'fight.code.cost': 'Ход {code} · цена {cost} стамины (спишется в конце раунда)',
      'fight.code.free': 'Ход {code} · бесплатно · стамина {stamina}',
      'fight.stamina.low': 'Не хватает стамины! Есть {stamina}',
      'fight.stamina.logLow': '⚠ Не хватает стамины для такого хода',
      'fight.boss.hint': 'Босс DON — D111 + случайная атака. Выживи 12 раундов!',
      'fight.finisher.wait': 'Финиш · ждём {sec}с',
      'fight.don.won': 'DON победил',
      'fight.log.start': '▶ Начат просмотр',
      'fight.log.newGame': 'Новая игра',
      'fight.log.round': 'R{round} {player} vs {don}',
      'fight.log.staminaSpend': '  ход −{cost} стамины → {stamina}',
      'fight.log.donHit': '  DON попал! −{dmg} HP ({before} → {after})',
      'fight.log.block': '  блок · {action}',
      'fight.log.action': '  {action}',
      'fight.log.restore': '  восстановление +{gain} → {stamina}',
      'fight.log.defeat': '  поражение · HP {hp} · стамина {stamina}',
      'fight.log.end': '🏁 Конец боя',
      'fight.log.victoryReward': '🎁 +{amount} SOUL начислено!',

      'fight.result.donHit': 'DON попал: −{dmg} HP',
      'fight.result.donBlocked': 'DON заблокирован',
      'fight.result.moveCost': 'Ход: −{cost} стамины',
      'fight.result.moveFree': 'Ход: бесплатно',
      'fight.result.stamina': 'стамина {stamina}',

      'fight.end.victory': 'Победа!',
      'fight.end.victoryText': '12 раундов против DON! HP: {hp}, стамина: {stamina}. +{reward} SOUL начислено!',
      'fight.end.defeat': 'Поражение',
      'fight.end.defeatText': 'DON сбил тебя с ног. Защищай уязвимые зоны.',
      'fight.end.exhaustion': 'Истощение',
      'fight.end.exhaustionText': 'Стамина на нуле — ты не выдержал 12 раундов.',
      'fight.end.done': 'Бой завершён',
      'fight.end.doneText': 'Раунд {round} / {max}. HP: {hp}.',

      'fight.yt.2': 'Неверный параметр плеера',
      'fight.yt.5': 'Ошибка HTML5-плеера',
      'fight.yt.100': 'Видео не найдено или удалено',
      'fight.yt.101': 'Встраивание запрещено владельцем',
      'fight.yt.150': 'Встраивание запрещено владельцем',
      'fight.yt.153': 'Ошибка конфигурации (referrer) — обновите страницу',
      'fight.yt.openExternal': '▶ Открыть видео в YouTube',
      'fight.yt.timeout': 'Таймаут YouTube — проверьте интернет',
      'fight.yt.api': 'Не удалось загрузить YouTube API',
      'fight.yt.unknown': 'Код ошибки {code}',

      'fight.action.head_strike': 'Удар в голову!',
      'fight.action.body_blow': 'Удар в туловище!',
      'fight.action.leg_sweep': 'Удар в живот!',
      'fight.action.dodge': 'Уворот!',
      'fight.action.block': 'Блок!',
      'fight.action.counter': 'Контратака!',
      'fight.action.parry': 'Парирование!',
      'fight.action.grapple': 'Захват!',
      'fight.action.finisher': 'Финиш!',
      'fight.action.miss': 'Промах!',
      'fight.action.critical': 'Критический урон!',
      'fight.action.perfect': 'Идеальная защита!',
      'fight.action.clash': 'Пауза…',
      'fight.action.arena_cheer': 'Толпа ревёт!',
    },
  };

  let listeners = [];

  function getLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && STRINGS[saved]) return saved;
    } catch { /* ignore */ }
    return DEFAULT_LANG;
  }

  function setLang(lang) {
    const next = STRINGS[lang] ? lang : DEFAULT_LANG;
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch { /* ignore */ }
    document.documentElement.lang = next;
    listeners.forEach((fn) => fn(next));
    return next;
  }

  function toggleLang() {
    return setLang(getLang() === 'en' ? 'ru' : 'en');
  }

  function t(key, params = {}) {
    const lang = getLang();
    let str = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
    Object.entries(params).forEach(([k, v]) => {
      str = str.replaceAll(`{${k}}`, String(v));
    });
    return str;
  }

  function onChange(fn) {
    listeners.push(fn);
    return () => {
      listeners = listeners.filter((x) => x !== fn);
    };
  }

  function apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!key) return;
      const val = t(key);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = val;
      } else {
        el.textContent = val;
      }
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
  }

  document.documentElement.lang = getLang();

  return { getLang, setLang, toggleLang, t, onChange, apply, LANG_KEY, DEFAULT_LANG };
})();