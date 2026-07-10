/**
 * DON Rewards — рефералы и соц-задания → SOUL (общий кошелёк с маркетплейсом).
 *
 * Прототип: профили по Telegram ID в localStorage.
 * Production: заменить credit/check на API бота (getChatMember для канала).
 */
const DONRewards = (() => {
  'use strict';

  const { STORAGE_KEY, MARKET_KEY, STARTING_SOULS, REWARDS, SOCIAL_TASKS, LINKS } = REWARDS_CONFIG;

  function readStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { users: {} };
    } catch {
      return { users: {} };
    }
  }

  function writeStore(store) {
    store.updatedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function getTelegramUser() {
    return window.Telegram?.WebApp?.initDataUnsafe?.user ?? null;
  }

  function getUserId() {
    const u = getTelegramUser();
    if (u?.id) return `tg_${u.id}`;
    let guest = localStorage.getItem('don_fight_guest_id');
    if (!guest) {
      guest = `guest_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('don_fight_guest_id', guest);
    }
    return guest;
  }

  function ensureUser(store, userId) {
    if (!store.users[userId]) {
      store.users[userId] = {
        souls: STARTING_SOULS,
        referrals: [],
        referredBy: null,
        claims: {},
        visited: {},
        history: [],
      };
    }
    const profile = store.users[userId];
    if (!profile.visited) profile.visited = {};
    return profile;
  }

  function readMarketWallet() {
    try {
      const raw = localStorage.getItem(MARKET_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeMarketWallet(patch) {
    const base = readMarketWallet() || {
      souls: STARTING_SOULS,
      usdt: 0,
      don: 0,
      inventory: [],
    };
    const next = { ...base, ...patch };
    localStorage.setItem(MARKET_KEY, JSON.stringify(next));
    return next;
  }

  /** Синхронизировать SOUL текущего пользователя в кошелёк маркетплейса */
  function syncToMarketplace() {
    const store = readStore();
    const userId = getUserId();
    const profile = ensureUser(store, userId);
    writeMarketWallet({ souls: profile.souls });
    return profile.souls;
  }

  function addSouls(userId, amount, reason) {
    if (amount <= 0) return 0;
    const store = readStore();
    const profile = ensureUser(store, userId);
    profile.souls += amount;
    profile.history.unshift({
      type: reason,
      amount,
      at: Date.now(),
    });
    if (profile.history.length > 50) profile.history.length = 50;
    writeStore(store);
    if (userId === getUserId()) syncToMarketplace();
    return amount;
  }

  /** Установить баланс SOUL (синхронизация с маркетплейсом после покупок). */
  function setSouls(amount) {
    const store = readStore();
    const userId = getUserId();
    const profile = ensureUser(store, userId);
    profile.souls = Math.max(0, Math.floor(Number(amount) || 0));
    writeStore(store);
    syncToMarketplace();
    return profile.souls;
  }

  /** Награда за прохождение 12 раундов в Fight. */
  function grantFightVictory() {
    const amount = REWARDS.fightVictory ?? 0;
    if (amount <= 0) return { ok: false, message: 'disabled' };
    const granted = addSouls(getUserId(), amount, 'fight_victory');
    return { ok: true, amount: granted };
  }

  function getStartParam() {
    const tg = window.Telegram?.WebApp;
    return tg?.initDataUnsafe?.start_param
      || new URLSearchParams(location.search).get('tgWebAppStartParam')
      || new URLSearchParams(location.search).get('startapp')
      || '';
  }

  function parseReferrerId(param) {
    if (!param) return null;
    const m = String(param).match(/^ref_(.+)$/i);
    return m ? m[1] : null;
  }

  function getInviteLink() {
    const userId = getUserId();
    const ref = `ref_${userId}`;
    const bot = REWARDS_CONFIG.BOT_USERNAME;
    const app = REWARDS_CONFIG.APP_SHORT_NAME;
    if (bot && app) {
      return `https://t.me/${bot}/${app}?startapp=${ref}`;
    }
    if (bot) {
      return `https://t.me/${bot}?start=${ref}`;
    }
    const url = new URL(location.href);
    url.searchParams.set('tgWebAppStartParam', ref);
    return url.toString();
  }

  function processIncomingReferral() {
    const referrerRaw = parseReferrerId(getStartParam());
    if (!referrerRaw) return null;

    const userId = getUserId();
    const referrerId = referrerRaw.startsWith('tg_') || referrerRaw.startsWith('guest_')
      ? referrerRaw
      : `tg_${referrerRaw}`;

    if (referrerId === userId) return null;

    const store = readStore();
    const profile = ensureUser(store, userId);

    if (profile.referredBy) return null;

    const referrer = ensureUser(store, referrerId);
    if (referrer.referrals.includes(userId)) return null;

    profile.referredBy = referrerId;
    referrer.referrals.push(userId);
    addSouls(referrerId, REWARDS.referral, 'referral');
    writeStore(store);

    return { referrerId, reward: REWARDS.referral };
  }

  function getProfile() {
    const store = readStore();
    const userId = getUserId();
    const profile = ensureUser(store, userId);
    writeStore(store);
    return { userId, ...profile };
  }

  function getSouls() {
    const store = readStore();
    const userId = getUserId();
    const profile = ensureUser(store, userId);
    syncToMarketplace();
    return profile.souls;
  }

  function claimSocial(taskId) {
    const task = SOCIAL_TASKS.find((t) => t.id === taskId);
    if (!task) return { ok: false, message: 'unknown_task' };

    const store = readStore();
    const userId = getUserId();
    const profile = ensureUser(store, userId);

    if (profile.claims[taskId]) {
      return { ok: false, message: 'already_claimed' };
    }

    if (!profile.visited?.[taskId]) {
      return { ok: false, message: 'not_visited' };
    }

    profile.claims[taskId] = true;
    writeStore(store);
    addSouls(userId, REWARDS.social, `social_${taskId}`);

    return { ok: true, amount: REWARDS.social };
  }

  function markTaskVisited(taskId) {
    const store = readStore();
    const userId = getUserId();
    const profile = ensureUser(store, userId);
    profile.visited[taskId] = true;
    writeStore(store);
    return true;
  }

  function isTaskVisited(taskId) {
    const store = readStore();
    const userId = getUserId();
    const profile = ensureUser(store, userId);
    return !!profile.visited?.[taskId];
  }

  function openTaskLink(taskId) {
    const task = SOCIAL_TASKS.find((t) => t.id === taskId);
    if (!task) return false;
    const url = LINKS[task.urlKey];
    if (!url) {
      console.warn('[DON Rewards] Missing URL in rewards-config.js for', taskId);
      return false;
    }

    markTaskVisited(taskId);

    const tg = window.Telegram?.WebApp;
    if (taskId === 'telegram_channel' && tg?.openTelegramLink) {
      tg.openTelegramLink(url);
      return true;
    }
    if (tg?.openLink) tg.openLink(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
    return true;
  }

  function shareInvite() {
    const link = getInviteLink();
    const tg = window.Telegram?.WebApp;
    const text = DONI18n.t('earn.share.text');
    if (tg?.openTelegramLink) {
      const share = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
      tg.openTelegramLink(share);
      return link;
    }
    if (navigator.share) {
      navigator.share({ title: 'DON Fight Club', text, url: link }).catch(() => {});
      return link;
    }
    return link;
  }

  function init() {
    const store = readStore();
    const userId = getUserId();
    ensureUser(store, userId);

    writeStore(store);
    processIncomingReferral();
    syncToMarketplace();
  }

  return {
    init,
    getUserId,
    getSouls,
    setSouls,
    grantFightVictory,
    getProfile,
    getInviteLink,
    shareInvite,
    claimSocial,
    openTaskLink,
    markTaskVisited,
    isTaskVisited,
    processIncomingReferral,
    syncToMarketplace,
    SOCIAL_TASKS,
    REWARDS,
  };
})();