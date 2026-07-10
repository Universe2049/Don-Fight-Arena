/**
 * NFT economy runtime (data from data/economy-db.js)
 */
const Economy = (function () {
  'use strict';

  const DB = typeof ECONOMY_DB !== 'undefined' ? ECONOMY_DB : null;

  function getSharpenRate(grade, targetLevel) {
    return getSharpenChancePercent(grade, targetLevel) / 100;
  }

  function getSharpenChance(grade, targetLevel) {
    return getSharpenChancePercent(grade, targetLevel);
  }

  function getSharpenCost(grade) {
    return MARKET_CONFIG.GRADES[grade].sharpenCost || 0;
  }

  function getBreakRefund(costBasis) {
    return Math.round(costBasis * MARKET_CONFIG.BREAK_REFUND_RATE * 100) / 100;
  }

  function formatSoul(value) {
    const n = Number(value);
    return Number.isInteger(n) ? `${n} Soul` : `${n.toFixed(2)} Soul`;
  }

  function getLevelData(grade, level) {
    return DB?.levels?.[grade]?.[level] ?? null;
  }

  function getTable(grade) {
    const block = DB?.levels?.[grade];
    if (!block) return [];

    return Object.keys(block)
      .map(Number)
      .sort((a, b) => a - b)
      .map((level) => ({
        level,
        expectedCost: block[level].expectedCost,
        successPathCost: block[level].successPathCost,
        breakRefund: block[level].breakRefund,
        sharpenToNext: block[level].sharpenToNext,
      }));
  }

  function buildDescription(nft) {
    const cfg = MARKET_CONFIG.GRADES[nft.grade];
    const nextLevel = nft.level + 1;
    const canSharpen = nft.level < cfg.maxLevel;
    const chance = canSharpen ? getSharpenChance(nft.grade, nextLevel) : null;
    const stat = NFTEngine.getStatInfo(nft);

    const lines = [
      `${nft.name} · +${nft.level}`,
      `${stat.label} (${stat.stat}): ${stat.value}${stat.nextValue ? ` → ${stat.nextValue} at +${nextLevel}` : ''}`,
      `Cost basis: ${formatSoul(nft.costBasis)}`,
      `On break: refund ${formatSoul(getBreakRefund(nft.costBasis))} (60%)`,
    ];

    if (chance !== null) {
      lines.push(`Sharpen to +${nextLevel}: ${chance}%`);
    } else if (cfg.exchangeTo && cfg.exchangeLevel && nft.level >= cfg.exchangeLevel) {
      lines.push(`Ready to exchange for ${MARKET_CONFIG.GRADES[cfg.exchangeTo].label} +0`);
    } else {
      lines.push('Max sharpen level');
    }

    return lines.join('\n');
  }

  return {
    getSharpenRate,
    getSharpenChance,
    getSharpenCost,
    getBreakRefund,
    formatSoul,
    getLevelData,
    getTable,
    buildDescription,
  };
})();