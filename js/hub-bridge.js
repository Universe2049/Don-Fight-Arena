/**
 * DON Fight Hub — shared navigation between menu, fight and marketplace.
 */
const DONHub = (() => {
  'use strict';

  const HUB_KEY = 'don_fight_hub_v1';

  function readHub() {
    try {
      const raw = localStorage.getItem(HUB_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function writeHub(patch) {
    const next = { ...readHub(), ...patch, updatedAt: Date.now() };
    localStorage.setItem(HUB_KEY, JSON.stringify(next));
    return next;
  }

  function isFromHub() {
    return new URLSearchParams(location.search).get('from') === 'hub';
  }

  function menuUrl() {
    const path = location.pathname;
    if (path.includes('/fight/') || path.includes('/marketplace/')) {
      return '../index.html';
    }
    if (path.includes('don-fight-marketplace')) {
      return '../don-fight/index.html';
    }
    return 'index.html';
  }

  function fightUrl() {
    return 'fight/index.html?from=hub';
  }

  function marketplaceUrl() {
    return 'marketplace/index.html?from=hub';
  }

  function markVisit(section) {
    return writeHub({ lastSection: section });
  }

  return {
    HUB_KEY,
    readHub,
    writeHub,
    isFromHub,
    menuUrl,
    fightUrl,
    marketplaceUrl,
    markVisit,
  };
})();