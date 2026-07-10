/**
 * DON Fight Club — main menu (arc buttons)
 */
(function () {
  'use strict';

  const t = (key) => DONI18n.t(key);

  const MENU = {
    fight: {
      icon: 'assets/menu/buttons/1.gif',
      title: 'FIGHT',
      descKey: 'menu.fight.desc',
      action: 'navigate',
      href: () => DONHub.fightUrl(),
    },
    match: {
      icon: 'assets/menu/buttons/2.gif',
      title: 'MATCH',
      descKey: 'menu.match.desc',
      action: 'match',
    },
    earn: {
      icon: 'assets/menu/buttons/3.gif',
      title: 'EARN',
      descKey: 'menu.earn.desc',
      action: 'earn',
    },
    market: {
      icon: 'assets/menu/buttons/4.gif',
      title: 'MARKET',
      descKey: 'menu.market.desc',
      action: 'navigate',
      href: () => DONHub.marketplaceUrl(),
    },
    tournament: {
      icon: 'assets/menu/buttons/5.gif',
      title: 'TOURNAMENT',
      descKey: 'menu.tournament.desc',
      action: 'tab',
      features: [
        { hKey: 'menu.tournament.f1.h', pKey: 'menu.tournament.f1.p' },
        { hKey: 'menu.tournament.f2.h', pKey: 'menu.tournament.f2.p' },
        { hKey: 'menu.tournament.f3.h', pKey: 'menu.tournament.f3.p' },
      ],
    },
  };

  const ORDER = ['fight', 'match', 'earn', 'market', 'tournament'];

  const els = {
    arc: document.getElementById('arc-buttons'),
    main: document.getElementById('main-ui'),
    overlay: document.getElementById('tab-overlay'),
    panel: document.getElementById('tab-panel'),
    hint: document.getElementById('menu-hint'),
    langBtn: document.getElementById('lang-toggle'),
    musicBtn: document.getElementById('music-toggle'),
    bgMusic: document.getElementById('bg-music'),
    bgVideo: document.querySelector('.menu-bg-video'),
  };

  let musicOn = false;
  let clickSound = null;
  let activeTabKey = null;

  function initTelegram() {
    try {
      const tg = window.Telegram?.WebApp;
      if (!tg) return;
      tg.ready();
      tg.expand();
      tg.disableVerticalSwipes?.();
      tg.setHeaderColor('#050508');
      tg.setBackgroundColor('#050508');
    } catch (e) {
      console.warn('[DON Hub] Telegram:', e);
    }
  }

  function playClick() {
    if (!clickSound) {
      clickSound = new Audio('assets/menu/sounds/menu_click.mp3');
      clickSound.volume = 0.45;
    }
    clickSound.currentTime = 0;
    clickSound.play().catch(() => {});
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
  }

  function playBgVideo() {
    if (!els.bgVideo) return;
    const p = els.bgVideo.play();
    if (p?.catch) p.catch(() => {});
  }

  function pauseBgVideo() {
    els.bgVideo?.pause();
  }

  function initMenuBackground() {
    if (!els.bgVideo) return;

    playBgVideo();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseBgVideo();
      else if (!els.overlay?.classList.contains('hidden')) return;
      else playBgVideo();
    });

    const resumeOnGesture = () => {
      playBgVideo();
      document.removeEventListener('pointerdown', resumeOnGesture);
    };
    document.addEventListener('pointerdown', resumeOnGesture, { once: true });
  }

  function toggleMusic() {
    if (!els.bgMusic) return;
    if (musicOn) {
      els.bgMusic.pause();
      els.musicBtn.textContent = '🔇';
      musicOn = false;
    } else {
      els.bgMusic.play().then(() => {
        els.musicBtn.textContent = '🔊';
        musicOn = true;
      }).catch(() => {
        els.musicBtn.textContent = '🔇';
      });
    }
  }

  function updateLangButton() {
    if (!els.langBtn) return;
    els.langBtn.textContent = t('lang.toggle');
    els.langBtn.setAttribute('aria-label', t('lang.name'));
  }

  function applyMenuI18n() {
    DONI18n.apply();
    updateLangButton();
    if (activeTabKey === 'earn') {
      showEarnPanel(false);
    } else if (activeTabKey === 'match') {
      showMatchPanel(false);
    } else if (activeTabKey && MENU[activeTabKey]) {
      showTab(MENU[activeTabKey], false);
    }
  }

  function initArcButtons() {
    if (!els.arc || els.arc.childElementCount > 0) return;

    const span = 180;
    const step = span / (ORDER.length - 1);

    ORDER.forEach((key, i) => {
      const cfg = MENU[key];
      // Math angles 180°→0° (left→right); CSS rotate is clockwise → negate
      const angleDeg = -(span - i * step);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'arc-btn';
      btn.setAttribute('aria-label', cfg.title);
      btn.style.setProperty('--arc-angle', `${angleDeg}deg`);

      const img = document.createElement('img');
      img.src = cfg.icon;
      img.alt = '';
      img.draggable = false;
      img.setAttribute('aria-hidden', 'true');
      btn.appendChild(img);

      btn.addEventListener('click', () => {
        playClick();
        handleMenu(key);
      });

      els.arc.appendChild(btn);
    });
  }

  function handleMenu(key) {
    const cfg = MENU[key];
    if (!cfg) return;

    DONHub.markVisit(key);
    if (els.hint) els.hint.textContent = t(cfg.descKey);

    if (cfg.action === 'navigate') {
      if (musicOn && els.bgMusic) els.bgMusic.pause();
      pauseBgVideo();
      location.href = cfg.href();
      return;
    }

    pauseBgVideo();
    if (cfg.action === 'earn') {
      showEarnPanel(true);
      activeTabKey = 'earn';
      return;
    }

    if (cfg.action === 'match') {
      showMatchPanel(true);
      activeTabKey = 'match';
      return;
    }

    showTab(cfg, true);
    activeTabKey = key;
  }

  function renderSocialTasks(profile) {
    return DONRewards.SOCIAL_TASKS.map((task) => {
      const claimed = !!profile.claims[task.id];
      const visited = !!profile.visited?.[task.id];
      const canClaim = visited && !claimed;
      const label = t(`earn.social.${task.id}`);
      const amount = DONRewards.REWARDS.social;
      const claimLabel = claimed
        ? t('earn.social.done')
        : (visited ? t('earn.social.claim', { amount }) : t('earn.social.claimLocked'));
      return `
        <div class="reward-card ${claimed ? 'claimed' : ''} ${visited && !claimed ? 'visited' : ''}" data-task="${task.id}">
          <div class="reward-card-head">
            <span class="reward-icon">${task.icon}</span>
            <div>
              <h3>${label}</h3>
              <p>+${amount} SOUL</p>
            </div>
          </div>
          <div class="reward-card-actions">
            <button class="btn btn-ghost btn-task-open" type="button" data-task="${task.id}">${t('earn.social.open')}</button>
            <button class="btn btn-primary btn-task-claim" type="button" data-task="${task.id}" ${canClaim ? '' : 'disabled'}>
              ${claimLabel}
            </button>
          </div>
          ${!claimed && !visited ? `<p class="reward-hint">${t('earn.social.visitFirst')}</p>` : ''}
        </div>
      `;
    }).join('');
  }

  function showEarnPanel(showOverlay = true) {
    const profile = DONRewards.getProfile();
    const refCount = profile.referrals?.length || 0;
    const souls = profile.souls;

    els.panel.innerHTML = `
      <h2>${t('earn.title')}</h2>
      <div class="earn-balance">
        <span class="earn-balance-label">${t('earn.balance')}</span>
        <span class="earn-balance-value">${souls} SOUL</span>
      </div>

      <section class="earn-section">
        <h3>${t('earn.fight.title')}</h3>
        <p>${t('earn.fight.desc')}</p>
        <p class="earn-meta"><strong>+${DONRewards.REWARDS.fightVictory ?? 20} SOUL</strong> · FIGHT</p>
      </section>

      <section class="earn-section">
        <h3>${t('earn.referral.title')}</h3>
        <p>${t('earn.referral.desc')}</p>
        <p class="earn-meta">${t('earn.referral.count', { count: refCount })} · <strong>+${DONRewards.REWARDS.referral} SOUL</strong></p>
        <button class="btn btn-primary btn-share-invite" type="button">${t('earn.referral.share')}</button>
      </section>

      <section class="earn-section">
        <h3>${t('earn.social.title')}</h3>
        <p>${t('earn.social.desc')}</p>
        <div class="reward-grid">${renderSocialTasks(profile)}</div>
      </section>

      <p class="earn-note">${t('earn.note')}</p>
      <button class="btn btn-danger" type="button" id="tab-close">${t('menu.back')}</button>
    `;

    if (showOverlay) {
      els.overlay.classList.remove('hidden');
      els.main.classList.add('hidden');
    }

    els.panel.querySelector('.btn-share-invite')?.addEventListener('click', async () => {
      playClick();
      const link = DONRewards.shareInvite();
      try {
        await navigator.clipboard.writeText(link);
      } catch { /* ignore */ }
      const btn = els.panel.querySelector('.btn-share-invite');
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = t('earn.referral.copied');
        setTimeout(() => { btn.textContent = prev; }, 2000);
      }
    });

    els.panel.querySelectorAll('.btn-task-open').forEach((btn) => {
      btn.addEventListener('click', () => {
        playClick();
        if (DONRewards.openTaskLink(btn.dataset.task)) {
          showEarnPanel(false);
        }
      });
    });

    els.panel.querySelectorAll('.btn-task-claim').forEach((btn) => {
      btn.addEventListener('click', () => {
        playClick();
        const res = DONRewards.claimSocial(btn.dataset.task);
        if (res.ok) {
          window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
          showEarnPanel(false);
        } else if (res.message === 'already_claimed') {
          btn.textContent = t('earn.claim.already');
          btn.disabled = true;
        } else if (res.message === 'not_visited') {
          window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('warning');
          btn.textContent = t('earn.claim.notVisited');
          setTimeout(() => {
            showEarnPanel(false);
          }, 1200);
        }
      });
    });

    document.getElementById('tab-close')?.addEventListener('click', closeTab);
  }

  function openExternalLink(url) {
    const tg = window.Telegram?.WebApp;
    if (url.includes('t.me/') && tg?.openTelegramLink) {
      tg.openTelegramLink(url);
      return;
    }
    if (tg?.openLink) tg.openLink(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  }

  function showMatchPanel(showOverlay = true) {
    const clubUrl = REWARDS_CONFIG.LINKS.FIGHT_CLUB_CHANNEL;

    els.panel.innerHTML = `
      <h2>MATCH</h2>
      <p class="match-dev">${t('menu.match.dev')}</p>
      <p>${t('menu.match.club')}</p>
      <a class="match-club-link" href="${clubUrl}" target="_blank" rel="noopener noreferrer">${clubUrl}</a>
      <button class="btn btn-primary btn-match-club" type="button">${t('menu.match.clubBtn')}</button>
      <button class="btn btn-danger" type="button" id="tab-close">${t('menu.back')}</button>
    `;

    if (showOverlay) {
      els.overlay.classList.remove('hidden');
      els.main.classList.add('hidden');
    }

    els.panel.querySelector('.btn-match-club')?.addEventListener('click', () => {
      playClick();
      openExternalLink(clubUrl);
    });

    document.getElementById('tab-close')?.addEventListener('click', closeTab);
  }

  function showTab(cfg, showOverlay = true) {
    const features = (cfg.features || [])
      .map((f) => `<div class="feature-card"><h3>${t(f.hKey)}</h3><p>${t(f.pKey)}</p></div>`)
      .join('');

    els.panel.innerHTML = `
      <h2>${cfg.title}</h2>
      <p>${t(cfg.descKey)}</p>
      <div class="feature-grid">${features}</div>
      <button class="btn btn-danger" type="button" id="tab-close">${t('menu.back')}</button>
    `;

    if (showOverlay) {
      els.overlay.classList.remove('hidden');
      els.main.classList.add('hidden');
    }
    document.getElementById('tab-close')?.addEventListener('click', closeTab);
  }

  function closeTab() {
    activeTabKey = null;
    els.overlay.classList.add('hidden');
    els.main.classList.remove('hidden');
    if (!document.hidden) playBgVideo();
  }

  function toggleLang() {
    playClick();
    DONI18n.toggleLang();
  }

  function init() {
    initTelegram();
    DONRewards.init();
    initMenuBackground();
    DONHub.markVisit('menu');
    applyMenuI18n();
    DONI18n.onChange(applyMenuI18n);
    initArcButtons();

    els.langBtn?.addEventListener('click', toggleLang);

    els.musicBtn?.addEventListener('click', () => {
      playClick();
      toggleMusic();
    });

    els.overlay?.addEventListener('click', (e) => {
      if (e.target === els.overlay) closeTab();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();