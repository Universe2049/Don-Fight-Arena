/**
 * DON Fight Arena — Marketplace Config
 */
const MARKET_CONFIG = {
  STORAGE_KEY: 'don_fight_marketplace_v4',
  API_VERSION: 1,
  PARENT_APP: 'DON_Fight_Arena',

  CURRENCY: 'Soul',

  GRADES: {
    common: {
      id: 'common',
      label: 'Common',
      color: '#9ca3af',
      glow: 'rgba(156, 163, 175, 0.4)',
      maxLevel: 10,
      exchangeLevel: 10,
      exchangeTo: 'rare',
      buyPrice: 1,
      sharpenCost: 0,
      icon: '⚪',
    },
    rare: {
      id: 'rare',
      label: 'Rare',
      color: '#3b82f6',
      glow: 'rgba(59, 130, 246, 0.45)',
      maxLevel: 16,
      exchangeLevel: 10,
      exchangeTo: 'epic',
      buyPrice: null,
      sharpenCost: 1,
      icon: '🔵',
    },
    epic: {
      id: 'epic',
      label: 'Epic',
      color: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.45)',
      maxLevel: 16,
      exchangeLevel: 10,
      exchangeTo: 'legend',
      buyPrice: null,
      sharpenCost: 1,
      icon: '🟣',
    },
    legend: {
      id: 'legend',
      label: 'Legend',
      color: '#ffd700',
      glow: 'rgba(255, 215, 0, 0.5)',
      maxLevel: 16,
      exchangeLevel: null,
      exchangeTo: null,
      buyPrice: null,
      sharpenCost: 1,
      icon: '🟡',
    },
  },

  NFT_TYPES: {
    sneakers: {
      id: 'sneakers',
      name: 'Digital Sneakers',
      shortName: 'Sneakers',
      stat: 'DEX',
      statLabel: 'Stamina',
      image: 'assets/nft/Digital_neakers.jpg',
    },
    phone: {
      id: 'phone',
      name: 'Cyber Phone',
      shortName: 'Phone',
      stat: 'STR',
      statLabel: 'Attack',
      image: 'assets/nft/Cyber_phone.jpg',
    },
  },

  STAT_RULE: {
    gradeBase: { common: 0, rare: 50, epic: 80, legend: 120 },
    perLevel: 5,
  },

  SHARPEN_RULE: {
    stepPercent: 5,
    minPercent: 5,
    commonFixedPercent: 100,
    guaranteedThrough: { rare: 5, epic: 4, legend: 3 },
  },

  BREAK_REFUND_RATE: 0.6,
  /** Demo defaults — overridden by parent game via DONMarketplace.importState */
  STARTING_SOULS: 100,
  STARTING_USDT: 800,
  STARTING_DON: 800,
};

function getSharpenChancePercent(grade, targetLevel) {
  const rule = MARKET_CONFIG.SHARPEN_RULE;
  if (grade === 'common') return rule.commonFixedPercent;

  const guaranteed = rule.guaranteedThrough[grade] ?? 0;
  if (targetLevel <= guaranteed) return 100;

  return Math.max(rule.minPercent, 100 - (targetLevel - guaranteed) * rule.stepPercent);
}