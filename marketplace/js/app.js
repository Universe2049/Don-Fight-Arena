/**
 * DON Fight Arena — NFT Marketplace
 */
(function () {
  'use strict';

  const SCREENS = ['inventory', 'shop', 'exchange', 'economy'];
  const GRADE_ORDER = ['common', 'rare', 'epic', 'legend'];

  const ui = {
    app: document.getElementById('app'),
    main: document.querySelector('.main'),
    header: document.getElementById('header'),
    nexusHero: document.getElementById('nexus-hero'),
    inventoryGrid: document.getElementById('inventory-grid'),
    emptyHint: document.getElementById('empty-hint'),
    nftFocusOverlay: document.getElementById('nft-focus-overlay'),
    nftFocusBackdrop: document.getElementById('nft-focus-backdrop'),
    nftFocusClose: document.getElementById('nft-focus-close'),
    detailPanel: document.getElementById('detail-panel'),
    detailPreview: document.getElementById('detail-preview'),
    detailGrade: document.getElementById('detail-grade'),
    detailPreviewImg: document.getElementById('detail-preview-img'),
    detailPreviewIcon: document.getElementById('detail-preview-icon'),
    detailName: document.getElementById('detail-name'),
    detailLevel: document.getElementById('detail-level'),
    statLabel: document.getElementById('stat-label'),
    statCode: document.getElementById('stat-code'),
    statValue: document.getElementById('stat-value'),
    statNext: document.getElementById('stat-next'),
    detailDesc: document.getElementById('detail-desc'),
    sharpenBarFill: document.getElementById('sharpen-bar-fill'),
    sharpenProgressText: document.getElementById('sharpen-progress-text'),
    chancePill: document.getElementById('chance-pill'),
    chanceText: document.getElementById('chance-text'),
    btnSharpen: document.getElementById('btn-sharpen'),
    btnExchange: document.getElementById('btn-exchange'),
    btnGoShop: document.getElementById('btn-go-shop'),
    exchangeHint: document.getElementById('exchange-hint'),
    economyTabs: document.getElementById('economy-grade-tabs'),
    economyBody: document.getElementById('economy-tbody'),
    toast: document.getElementById('toast'),
    flash: document.getElementById('flash-overlay'),
    screens: Object.fromEntries(SCREENS.map((id) => [id, document.getElementById(`screen-${id}`)])),
    navBtns: [...document.querySelectorAll('.nav-btn')],
  };

  let tg = null;
  let toastTimer = null;
  let economyGrade = 'common';
  let activeScreen = 'inventory';
  let nexusHeroVisible = true;

  function initTelegram() {
    const wa = window.Telegram?.WebApp;
    if (!wa) return;
    tg = wa;
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#050508');
    tg.setBackgroundColor('#050508');
    wa.disableVerticalSwipes?.();
  }

  function haptic(kind) {
    tg?.HapticFeedback?.impactOccurred?.(kind === 'heavy' ? 'heavy' : 'light');
    if (kind === 'success') tg?.HapticFeedback?.notificationOccurred?.('success');
    if (kind === 'error') tg?.HapticFeedback?.notificationOccurred?.('error');
  }

  function toast(msg, type = '') {
    if (!ui.toast) return;
    ui.toast.textContent = msg;
    ui.toast.className = `toast visible ${type}`.trim();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove('visible'), 2500);
  }

  function flash(type) {
    if (!ui.flash) return;
    ui.flash.className = `flash-overlay ${type} show`;
    setTimeout(() => ui.flash.classList.remove('show'), 300);
  }

  function showScreen(name) {
    activeScreen = name;
    for (const id of SCREENS) {
      ui.screens[id]?.classList.toggle('active', id === name);
    }
    ui.navBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.screen === name);
    });
    if (ui.main) ui.main.scrollTop = 0;
    updateScrollState();
  }

  function updateScrollState() {
    if (!ui.app) return;

    const onInventory = activeScreen === 'inventory';
    ui.app.dataset.screen = activeScreen;
    ui.app.dataset.inventoryScroll = onInventory
      ? (nexusHeroVisible ? 'top' : 'scrolled')
      : '';
  }

  function initNexusObserver() {
    if (!ui.nexusHero || !ui.main) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (activeScreen !== 'inventory') return;
        nexusHeroVisible = entry.isIntersecting;
        updateScrollState();
      },
      { root: ui.main, threshold: 0 },
    );

    observer.observe(ui.nexusHero);
  }

  function updateBalances({ souls, usdt, don }) {
    document.querySelectorAll('[data-balance="soul"]').forEach((el) => {
      el.textContent = String(souls);
    });
    document.querySelectorAll('[data-balance="usdt"]').forEach((el) => {
      el.textContent = String(usdt);
    });
    document.querySelectorAll('[data-balance="don"]').forEach((el) => {
      el.textContent = String(don);
    });
  }

  function statClass(stat) {
    const s = String(stat || '').toLowerCase();
    return s === 'dex' || s === 'str' ? s : 'dex';
  }

  function createNftCard(nft, selectedId) {
    const cfg = MARKET_CONFIG.GRADES[nft.grade] || MARKET_CONFIG.GRADES.common;
    const stat = NFTEngine.getStatInfo(nft);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `nft-card grade-${nft.grade}${selectedId === nft.id ? ' selected' : ''}`;

    const thumb = document.createElement('div');
    thumb.className = 'nft-thumb';

    const img = document.createElement('img');
    img.src = nft.image;
    img.alt = nft.name;
    img.loading = 'lazy';

    const fallback = document.createElement('span');
    fallback.className = 'nft-fallback';
    fallback.hidden = true;
    fallback.textContent = cfg.icon;

    img.addEventListener('error', () => {
      img.hidden = true;
      fallback.hidden = false;
    });

    thumb.append(img, fallback);

    const meta = document.createElement('div');
    meta.className = 'nft-meta';
    meta.innerHTML = `
      <span class="nft-grade ${nft.grade}">${cfg.label}</span>
      <span class="nft-level">+${nft.level}</span>
      <span class="nft-stat-line"><span class="stat-tag ${statClass(stat.stat)}">${stat.stat}</span> ${stat.value}</span>`;

    card.append(thumb, meta);
    card.addEventListener('click', () => GameState.selectNFT(nft.id));
    return card;
  }

  function renderInventory({ inventory, selectedId }) {
    if (!ui.inventoryGrid) return;

    const hasItems = inventory.length > 0;
    if (ui.emptyHint) ui.emptyHint.hidden = hasItems;

    if (!hasItems) {
      ui.inventoryGrid.replaceChildren();
      return;
    }

    const frag = document.createDocumentFragment();

    for (const nft of inventory) {
      frag.appendChild(createNftCard(nft, selectedId));
    }

    ui.inventoryGrid.replaceChildren(frag);
  }

  function setNftFocusOpen(open) {
    if (!ui.nftFocusOverlay) return;
    ui.nftFocusOverlay.hidden = !open;
    ui.nftFocusOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('nft-focus-open', open);
  }

  function renderDetail({ inventory, selectedId, souls }) {
    if (!ui.detailPanel) return;

    const nft = inventory.find((n) => n.id === selectedId);
    if (!nft) {
      setNftFocusOpen(false);
      return;
    }

    const cfg = MARKET_CONFIG.GRADES[nft.grade] || MARKET_CONFIG.GRADES.common;
    const stat = NFTEngine.getStatInfo(nft);

    setNftFocusOpen(true);
    if (ui.detailPanel) {
      ui.detailPanel.className = `nft-focus-card grade-${nft.grade}`;
    }

    if (nft.image && ui.detailPreviewImg) {
      ui.detailPreviewImg.src = nft.image;
      ui.detailPreviewImg.alt = nft.name;
      ui.detailPreviewImg.hidden = false;
      if (ui.detailPreviewIcon) ui.detailPreviewIcon.hidden = true;
    } else if (ui.detailPreviewIcon) {
      if (ui.detailPreviewImg) ui.detailPreviewImg.hidden = true;
      ui.detailPreviewIcon.hidden = false;
      ui.detailPreviewIcon.textContent = cfg.icon;
    }

    if (ui.detailGrade) {
      ui.detailGrade.textContent = cfg.label;
      ui.detailGrade.className = `nft-focus-grade ${nft.grade}`;
    }
    if (ui.detailName) {
      ui.detailName.textContent = nft.name;
      ui.detailName.style.color = cfg.color;
    }
    if (ui.detailLevel) ui.detailLevel.textContent = `+${nft.level}`;
    if (ui.statLabel) ui.statLabel.textContent = stat.label;
    if (ui.statCode) {
      ui.statCode.textContent = stat.stat;
      ui.statCode.className = `stat-code stat-tag ${statClass(stat.stat)}`;
    }
    if (ui.statValue) ui.statValue.textContent = stat.value;
    if (ui.statNext) {
      ui.statNext.textContent = stat.nextValue
        ? `+${stat.bonus} → ${stat.nextValue} on sharpen`
        : '';
    }
    if (ui.detailDesc) ui.detailDesc.textContent = Economy.buildDescription(nft);

    const pct = (nft.level / cfg.maxLevel) * 100;
    if (ui.sharpenBarFill) {
      ui.sharpenBarFill.style.width = `${pct}%`;
      ui.sharpenBarFill.style.background = cfg.color;
    }
    if (ui.sharpenProgressText) {
      ui.sharpenProgressText.textContent = `${nft.level} / ${cfg.maxLevel}`;
    }

    const chance = NFTEngine.getNextSharpenChance(nft);
    const fee = NFTEngine.getSharpenCost(nft);

    if (ui.chancePill && ui.chanceText) {
      if (chance !== null) {
        ui.chancePill.hidden = false;
        ui.chanceText.textContent = `+${nft.level + 1} chance: ${chance}% · ${Economy.formatSoul(fee)}`;
        ui.chancePill.classList.toggle('safe', chance >= 100);
      } else {
        ui.chancePill.hidden = true;
      }
    }

    if (ui.btnSharpen) {
      ui.btnSharpen.hidden = !NFTEngine.canSharpen(nft);
      ui.btnSharpen.disabled = fee > 0 && souls < fee;
    }
    if (ui.btnExchange) {
      ui.btnExchange.hidden = !NFTEngine.canExchange(nft);
    }
  }

  function renderExchange({ inventory }) {
    if (!ui.exchangeHint) return;

    const ready = inventory.filter(NFTEngine.canExchange);
    if (!ready.length) {
      ui.exchangeHint.innerHTML = '<p class="hint-text">No NFT ready. Sharpen to +10 first.</p>';
      return;
    }

    ui.exchangeHint.innerHTML = ready.map((n) => {
      const g = MARKET_CONFIG.GRADES[n.grade];
      const next = MARKET_CONFIG.GRADES[g.exchangeTo];
      return `<p class="hint-text">${g.label} +${n.level} → ${next.label} +0 · ${Economy.formatSoul(n.costBasis)}</p>`;
    }).join('');
  }

  function renderEconomyTabs() {
    if (!ui.economyTabs) return;
    ui.economyTabs.replaceChildren(...GRADE_ORDER.map((grade) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `grade-tab${grade === economyGrade ? ' active' : ''}`;
      btn.textContent = MARKET_CONFIG.GRADES[grade].label;
      btn.addEventListener('click', () => {
        economyGrade = grade;
        renderEconomyTabs();
        renderEconomyTable();
      });
      return btn;
    }));
  }

  function renderEconomyTable() {
    if (!ui.economyBody) return;
    const rows = Economy.getTable(economyGrade);
    ui.economyBody.replaceChildren(...rows.map((row) => {
      const tr = document.createElement('tr');
      const chance = row.sharpenToNext !== null ? `${row.sharpenToNext}%` : '—';
      tr.innerHTML = `
        <td>+${row.level}</td>
        <td class="soul-val">${row.expectedCost}</td>
        <td>${row.successPathCost}</td>
        <td class="soul-val">${row.breakRefund}</td>
        <td>${chance}</td>`;
      return tr;
    }));
  }

  function render(state) {
    updateBalances(state);
    renderInventory(state);
    renderDetail(state);
    renderExchange(state);
  }

  function bind() {
    ui.navBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.screen !== 'inventory') {
          GameState.deselectNFT();
        }
        showScreen(btn.dataset.screen);
        haptic('light');
      });
    });

    document.querySelectorAll('[data-buy-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = GameState.buyCommon(btn.dataset.buyType);
        if (!r.ok) return toast(r.message, 'error'), haptic('error');
        showScreen('inventory');
        render(GameState.getState());
        toast(r.message, 'success');
        flash('success');
        haptic('success');
      });
    });

    ui.btnSharpen?.addEventListener('click', async () => {
      if (SharpenFX.isBusy()) return;

      const nft = GameState.getSelectedNFT();
      if (!nft) return toast('Select an NFT', 'error'), haptic('error');

      const fee = NFTEngine.getSharpenCost(nft);
      const { souls } = GameState.getState();
      if (fee > 0 && souls < fee) {
        return toast(`Need ${Economy.formatSoul(fee)}`, 'error'), haptic('error');
      }

      ui.btnSharpen.disabled = true;
      await SharpenFX.run(
        { ...nft },
        () => GameState.sharpenSelected(),
        { onHaptic: haptic },
      );
      render(GameState.getState());
      ui.btnSharpen.disabled = false;
    });

    ui.btnExchange?.addEventListener('click', () => {
      const r = GameState.exchangeSelected();
      if (!r.ok) return toast(r.message, 'error'), haptic('error');
      render(GameState.getState());
      toast(r.message, 'success');
      flash('success');
      haptic('success');
    });

    ui.btnGoShop?.addEventListener('click', () => showScreen('shop'));

    ui.nftFocusClose?.addEventListener('click', () => {
      GameState.deselectNFT();
      haptic('light');
    });

    ui.nftFocusBackdrop?.addEventListener('click', () => {
      GameState.deselectNFT();
    });

    initNexusObserver();
  }

  function goToMainMenu() {
    haptic('light');
    if (window.DONHub) {
      DONHub.markVisit('market');
      location.href = DONHub.menuUrl();
      return;
    }
    location.href = '../index.html';
  }

  function initMenuBack() {
    document.getElementById('btn-hub-back')?.addEventListener('click', goToMainMenu);
    document.getElementById('btn-menu-nav')?.addEventListener('click', goToMainMenu);
  }

  function init() {
    window.DONRewards?.init?.();
    initTelegram();
    initMenuBack();
    bind();
    GameState.subscribe(render);
    try {
      renderEconomyTabs();
      renderEconomyTable();
    } catch (err) {
      console.error('Economy UI error:', err);
    }
    updateScrollState();
    render(GameState.getState());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();