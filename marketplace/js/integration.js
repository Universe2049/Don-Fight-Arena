/**
 * DON Marketplace — integration bridge for DON_Fight_Arena
 *
 * Usage (parent game):
 *   const market = iframe.contentWindow.DONMarketplace;
 *   await market.connect({
 *     loadState: () => userProfile.marketplace,
 *     saveState: (snapshot) => api.post('/api/marketplace', snapshot),
 *   });
 */
(function (global) {
  'use strict';

  const VERSION = 1;

  /** @type {{ loadState?: () => object|null, saveState?: (s: object) => void|Promise<void> }|null} */
  let provider = null;

  function isEmbedded() {
    const params = new URLSearchParams(global.location?.search ?? '');
    return params.get('embed') === '1' || global.DON_MARKETPLACE_EMBED === true;
  }

  function buildSnapshot(state) {
    return {
      version: VERSION,
      wallet: {
        souls: state.souls,
        usdt: state.usdt,
        don: state.don,
      },
      inventory: state.inventory.map((nft) => ({ ...nft })),
      updatedAt: Date.now(),
    };
  }

  function normalizeImport(raw) {
    if (!raw || typeof raw !== 'object') return null;

    const wallet = raw.wallet ?? raw;
    return {
      souls: Number(wallet.souls ?? raw.souls),
      usdt: Number(wallet.usdt ?? raw.usdt ?? raw.usd),
      don: Number(wallet.don ?? raw.don),
      inventory: Array.isArray(raw.inventory) ? raw.inventory : [],
    };
  }

  async function connect(externalProvider) {
    if (!externalProvider?.loadState || !externalProvider?.saveState) {
      throw new Error('DONMarketplace.connect: loadState and saveState are required');
    }

    provider = externalProvider;
    GameState.useProvider({
      load() {
        return normalizeImport(provider.loadState());
      },
      save() {
        return provider.saveState(buildSnapshot(GameState.getState()));
      },
    });

    const imported = provider.loadState();
    if (imported) GameState.importState(normalizeImport(imported));

    if (isEmbedded()) document.documentElement.classList.add('marketplace-embed');
    return getPublicState();
  }

  function disconnect() {
    provider = null;
    GameState.useProvider(null);
    document.documentElement.classList.remove('marketplace-embed');
  }

  function getPublicState() {
    const state = GameState.getState();
    return {
      version: VERSION,
      mode: provider ? 'connected' : 'standalone',
      embedded: isEmbedded(),
      wallet: { souls: state.souls, usdt: state.usdt, don: state.don },
      inventory: state.inventory,
      selectedId: state.selectedId,
    };
  }

  /** Stats for DON_Fight_Arena fight engine (equipped items later). */
  function getFightBonuses(nftIds = null) {
    const { inventory } = GameState.getState();
    const list = nftIds
      ? inventory.filter((n) => nftIds.includes(n.id))
      : inventory;

    const totals = { DEX: 0, STR: 0 };
    const items = [];

    for (const nft of list) {
      const stat = NFTEngine.getStatInfo(nft);
      const key = String(stat.stat || '').toUpperCase();
      if (key === 'DEX' || key === 'STR') totals[key] += stat.value;
      items.push({
        id: nft.id,
        grade: nft.grade,
        level: nft.level,
        stat: key,
        value: stat.value,
        typeId: nft.typeId,
      });
    }

    return { totals, items };
  }

  function onChange(fn) {
    return GameState.subscribe(() => fn(getPublicState()));
  }

  global.DONMarketplace = {
    VERSION,
    connect,
    disconnect,
    isEmbedded,
    getState: getPublicState,
    exportState: () => buildSnapshot(GameState.getState()),
    importState: (raw) => GameState.importState(normalizeImport(raw)),
    getFightBonuses,
    onChange,
    // Direct access for advanced integration
    GameState,
    NFTEngine,
    Economy,
    MARKET_CONFIG,
  };
})(window);