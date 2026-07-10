/**
 * NFT engine: create, sharpen, exchange, stats
 */
const NFTEngine = (function () {
  'use strict';

  let idCounter = 1;

  function createId() {
    return `nft_${Date.now()}_${idCounter++}`;
  }

  function getType(typeId) {
    return MARKET_CONFIG.NFT_TYPES[typeId] ?? MARKET_CONFIG.NFT_TYPES.sneakers;
  }

  function buildName(typeId, grade) {
    const type = getType(typeId);
    const gradeCfg = MARKET_CONFIG.GRADES[grade];
    return `${gradeCfg?.label ?? grade} · ${type.shortName}`;
  }

  function getStatValue(nft) {
    const base = MARKET_CONFIG.STAT_RULE.gradeBase[nft.grade] ?? 0;
    return base + (nft.level ?? 0) * MARKET_CONFIG.STAT_RULE.perLevel;
  }

  function getStatInfo(nft) {
    const type = getType(nft.typeId);
    const value = getStatValue(nft);
    const canUp = canSharpen(nft);

    return {
      stat: type.stat,
      label: type.statLabel,
      value,
      nextValue: canUp ? value + MARKET_CONFIG.STAT_RULE.perLevel : null,
      bonus: MARKET_CONFIG.STAT_RULE.perLevel,
    };
  }

  function createNFT(grade, level = 0, costBasis = null, typeId = 'sneakers') {
    const gradeCfg = MARKET_CONFIG.GRADES[grade];
    const type = getType(typeId);
    if (!gradeCfg) throw new Error(`Unknown grade: ${grade}`);

    const basis = costBasis !== null
      ? costBasis
      : (grade === 'common' ? gradeCfg.buyPrice : 0);

    return {
      id: createId(),
      typeId: type.id,
      grade,
      level,
      costBasis: basis,
      createdAt: Date.now(),
      name: buildName(type.id, grade),
      image: type.image,
    };
  }

  function canSharpen(nft) {
    const max = MARKET_CONFIG.GRADES[nft.grade]?.maxLevel ?? 0;
    return (nft.level ?? 0) < max;
  }

  function canExchange(nft) {
    const gradeCfg = MARKET_CONFIG.GRADES[nft.grade];
    return Boolean(
      gradeCfg?.exchangeTo
      && gradeCfg.exchangeLevel
      && (nft.level ?? 0) >= gradeCfg.exchangeLevel,
    );
  }

  function getNextSharpenChance(nft) {
    if (!canSharpen(nft)) return null;
    return Economy.getSharpenRate(nft.grade, nft.level + 1) * 100;
  }

  function getSharpenCost(nft) {
    return Economy.getSharpenCost(nft.grade);
  }

  function sharpen(nft, rng = Math.random) {
    if (!canSharpen(nft)) {
      return { success: false, broken: false, message: 'Max sharpen level reached' };
    }

    const cost = getSharpenCost(nft);
    const targetLevel = nft.level + 1;
    const rate = Economy.getSharpenRate(nft.grade, targetLevel);
    const updated = { ...nft, costBasis: nft.costBasis + cost };
    const statInfo = getStatInfo(nft);

    if (rng() < rate) {
      updated.level = targetLevel;
      const newStat = getStatValue(updated);
      return {
        success: true,
        broken: false,
        nft: updated,
        statDelta: MARKET_CONFIG.STAT_RULE.perLevel,
        message: `Success! +${targetLevel} · ${statInfo.stat} ${newStat} (+${MARKET_CONFIG.STAT_RULE.perLevel})`,
      };
    }

    const refund = Economy.getBreakRefund(updated.costBasis);
    return {
      success: false,
      broken: true,
      refund,
      message: `Broken at +${targetLevel}! Refund ${Economy.formatSoul(refund)}`,
    };
  }

  function exchange(nft) {
    if (!canExchange(nft)) {
      return { success: false, message: `Requires +${MARKET_CONFIG.GRADES[nft.grade].exchangeLevel}` };
    }

    const gradeCfg = MARKET_CONFIG.GRADES[nft.grade];
    const newNft = createNFT(gradeCfg.exchangeTo, 0, nft.costBasis, nft.typeId);
    newNft.exchangedFrom = { grade: nft.grade, level: nft.level };

    const nextCfg = MARKET_CONFIG.GRADES[gradeCfg.exchangeTo];
    return {
      success: true,
      nft: newNft,
      message: `Exchange: ${gradeCfg.label} → ${nextCfg.label} · ${getStatInfo(newNft).stat} ${getStatValue(newNft)}`,
    };
  }

  function buyCommon(typeId) {
    const type = getType(typeId);
    const nft = createNFT('common', 0, MARKET_CONFIG.GRADES.common.buyPrice, type.id);
    return {
      success: true,
      nft,
      price: MARKET_CONFIG.GRADES.common.buyPrice,
      message: `Purchased ${type.name} for 1 Soul`,
    };
  }

  function migrateNFT(nft) {
    if (!nft || typeof nft !== 'object') return nft;
    nft.typeId = nft.typeId || 'sneakers';
    const type = getType(nft.typeId);
    nft.image = nft.image || type.image;
    nft.grade = nft.grade || 'common';
    nft.level = Number(nft.level) || 0;
    nft.costBasis = Number(nft.costBasis) || 1;
    nft.name = buildName(nft.typeId, nft.grade);
    return nft;
  }

  return {
    createNFT,
    getType,
    getStatValue,
    getStatInfo,
    buildName,
    canSharpen,
    canExchange,
    getNextSharpenChance,
    getSharpenCost,
    sharpen,
    exchange,
    buyCommon,
    migrateNFT,
  };
})();