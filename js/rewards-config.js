/**
 * Rewards & referrals — настройки (замени на свои ссылки и бота).
 */
const REWARDS_CONFIG = {
  STORAGE_KEY: 'don_fight_rewards_v1',
  MARKET_KEY: 'don_fight_marketplace_v4',
  STARTING_SOULS: 100,

  BOT_USERNAME: 'DON_Fight_Arena_bot',
  /** Короткое имя Mini App в BotFather (если есть) */
  APP_SHORT_NAME: 'donfight',

  LINKS: {
    TELEGRAM_CHANNEL: 'https://t.me/donfightarena',
    INSTAGRAM: 'https://instagram.com/don_fight_arena',
    X: 'https://x.com/donfightarena',
    YOUTUBE: 'https://youtube.com/@don_fight_arena?si=ttOyrx5Yk2kKbrAf',
    TIKTOK: 'https://www.tiktok.com/@don_fight_arena?_r=1&_t=ZS-97urZFQ0Ha5',
    FIGHT_CLUB_CHANNEL: 'https://t.me/FightClubMainChannel',
  },

  REWARDS: {
    referral: 50,
    social: 20,
    fightVictory: 20,
  },

  SOCIAL_TASKS: [
    { id: 'telegram_channel', urlKey: 'TELEGRAM_CHANNEL', icon: '📢' },
    { id: 'instagram', urlKey: 'INSTAGRAM', icon: '📸' },
    { id: 'x', urlKey: 'X', icon: '𝕏' },
    { id: 'youtube', urlKey: 'YOUTUBE', icon: '▶️' },
    { id: 'tiktok', urlKey: 'TIKTOK', icon: '🎵' },
  ],
};