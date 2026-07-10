/**
 * Player state
 */
const GameState = (function () {
  'use strict';

  const STORAGE_KEY = MARKET_CONFIG.STORAGE_KEY;

  const state = {
    souls: MARKET_CONFIG.STARTING_SOULS,
    usdt: MARKET_CONFIG.STARTING_USDT,
    don: MARKET_CONFIG.STARTING_DON,
    inventory: [],
    selectedId: null,
  };

  const listeners = new Set();

  const localPersistence = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    save(data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    },
  };

  let persistence = localPersistence;

  function applySnapshot(saved) {
    if (!saved) return;
    const souls = Number(saved.souls);
    const usdt = Number(saved.usdt ?? saved.usd);
    const don = Number(saved.don);
    if (Number.isFinite(souls)) state.souls = souls;
    if (Number.isFinite(usdt)) state.usdt = usdt;
    if (Number.isFinite(don)) state.don = don;
    state.inventory = Array.isArray(saved.inventory)
      ? saved.inventory.map((n) => NFTEngine.migrateNFT(n)).filter(Boolean)
      : [];
  }

  function syncSoulsFromRewards() {
    if (window.DONRewards?.getSouls) {
      state.souls = DONRewards.getSouls();
    }
  }

  function syncSoulsToRewards() {
    if (window.DONRewards?.setSouls) {
      DONRewards.setSouls(state.souls);
    }
  }

  function load() {
    applySnapshot(persistence.load());
    syncSoulsFromRewards();
  }

  function save() {
    try {
      syncSoulsToRewards();
      persistence.save({
        souls: state.souls,
        usdt: state.usdt,
        don: state.don,
        inventory: state.inventory,
      });
    } catch {
      /* ignore */
    }
  }

  function useProvider(provider) {
    persistence = provider?.load && provider?.save ? provider : localPersistence;
  }

  function importState(snapshot) {
    if (!snapshot) return;
    applySnapshot(snapshot);
    syncSoulsFromRewards();
    state.selectedId = null;
    commit();
  }

  function commit() {
    listeners.forEach((fn) => {
      try { fn(state); } catch (err) { console.error('Render error:', err); }
    });
    save();
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function findNFT(id) {
    return state.inventory.find((n) => n.id === id) ?? null;
  }

  function selectNFT(id) {
    if (!findNFT(id)) return;
    if (state.selectedId === id) {
      state.selectedId = null;
    } else {
      state.selectedId = id;
    }
    commit();
  }

  function deselectNFT() {
    if (!state.selectedId) return;
    state.selectedId = null;
    commit();
  }

  function getSelectedNFT() {
    return state.selectedId ? findNFT(state.selectedId) : null;
  }

  function buyCommon(typeId) {
    const price = MARKET_CONFIG.GRADES.common.buyPrice;
    if (state.souls < price) {
      return { ok: false, message: `Not enough Soul (need ${price})` };
    }

    const result = NFTEngine.buyCommon(typeId);
    if (!result.success) return { ok: false, message: result.message };

    state.souls -= price;
    state.inventory.push(result.nft);
    state.selectedId = result.nft.id;
    commit();
    return { ok: true, nft: result.nft, message: result.message };
  }

  function sharpenSelected() {
    const nft = getSelectedNFT();
    if (!nft) return { ok: false, message: 'Select an NFT' };

    const fee = NFTEngine.getSharpenCost(nft);
    if (fee > 0 && state.souls < fee) {
      return { ok: false, message: `Need ${Economy.formatSoul(fee)} to sharpen` };
    }

    if (fee > 0) state.souls -= fee;

    const result = NFTEngine.sharpen(nft);

    if (result.broken) {
      state.inventory = state.inventory.filter((n) => n.id !== nft.id);
      state.selectedId = null;
      state.souls += result.refund;
      commit();
      return { ok: true, broken: true, message: result.message, refund: result.refund };
    }

    if (result.success) {
      const idx = state.inventory.findIndex((n) => n.id === nft.id);
      if (idx >= 0) state.inventory[idx] = result.nft;
      state.selectedId = result.nft.id;
      commit();
      return { ok: true, broken: false, message: result.message, nft: result.nft, statDelta: result.statDelta };
    }

    if (fee > 0) state.souls += fee;
    commit();
    return { ok: false, message: result.message };
  }

  function exchangeSelected() {
    const nft = getSelectedNFT();
    if (!nft) return { ok: false, message: 'Select an NFT' };

    const result = NFTEngine.exchange(nft);
    if (!result.success) return { ok: false, message: result.message };

    state.inventory = state.inventory.filter((n) => n.id !== nft.id);
    state.inventory.push(result.nft);
    state.selectedId = result.nft.id;
    commit();
    return { ok: true, message: result.message, nft: result.nft };
  }

  load();

  return {
    subscribe,
    getState,
    useProvider,
    importState,
    selectNFT,
    deselectNFT,
    getSelectedNFT,
    buyCommon,
    sharpenSelected,
    exchangeSelected,
    syncSoulsFromRewards,
  };
})();