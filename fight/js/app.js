/**
 * DON Fight Arena — Telegram Mini App
 */
(function () {
  'use strict';

  const STATES = { IDLE: 'idle', DIALOGUES: 'dialogues', FIGHT: 'fight', ENDING: 'ending' };
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);
  const RING_CIRCUMFERENCE = 2 * Math.PI * 30;
  const MAX_LOG_LINES = 40;

  const t = (key, params) => DONI18n.t(key, params);

  const els = {
    app: $('#app'),
    rotateOverlay: $('#rotate-overlay'),
    loadingScreen: $('#loading-screen'),
    startOverlay: $('#start-overlay'),
    endingOverlay: $('#ending-overlay'),
    youtubePlayer: $('#youtube-player'),
    videoBlocker: $('#video-blocker'),
    resultFlash: $('#result-flash'),
    stateBadge: $('#state-badge'),
    videoTime: $('#video-time'),
    roundNum: $('#round-num'),
    roundCountdown: $('#round-countdown'),
    roundDisplay: $('#round-display'),
    roundRingFg: $('#round-ring-fg'),
    roundRingWrap: $('#round-ring'),
    endingTitle: $('#ending-title'),
    endingText: $('#ending-text'),
    codeDisplay: $('#code-display'),
    codeCost: $('#code-cost'),
    fightProgress: $('#fight-progress'),
    playerHp: $('#player-hp'),
    playerHpWrap: $('#player-hp-wrap'),
    playerHpText: $('#player-hp-text'),
    staminaText: $('#stamina-text'),
    staminaBar: $('#stamina-bar'),
    fightConsole: $('#fight-console'),
    fightLog: $('#fight-log'),
    btnLogToggle: $('#btn-log-toggle'),
    btnStartWatch: $('#btn-start-watch'),
    btnSkipDialogues: $('#btn-skip-dialogues'),
    btnSkipFight: $('#btn-skip-fight'),
    btnSkipFinale: $('#btn-skip-finale'),
    btnRestart: $('#btn-restart'),
    btnBackMenu: $('#btn-back-menu'),
    attackBtns: $$('[data-attack]'),
    defenseBtns: $$('[data-defense]'),
  };

  let ytPlayer = null;
  let ytReady = false;
  let gameState = STATES.IDLE;
  let currentRound = 0;
  let roundTimer = null;
  let roundTickInterval = null;
  let timeUpdateInterval = null;
  let saveTimer = null;

  let playerDef = [0, 0, 0];
  let playerAtk = [0, 0, 0];
  let playerHP = FIGHT_CONFIG.HP_MAX;
  let playerStamina = FIGHT_CONFIG.STAMINA_MAX;
  let tg = null;
  let hpFlashTimer = null;

  // ——— Fight log ———
  function clearFightLog() {
    if (els.fightLog) els.fightLog.innerHTML = '';
  }

  function addFightLog(type, message) {
    if (!els.fightLog) return;
    const line = document.createElement('div');
    line.className = `log-line log-${type}`;
    const ts = new Date();
    const clock = `${ts.getMinutes().toString().padStart(2, '0')}:${ts.getSeconds().toString().padStart(2, '0')}`;
    line.innerHTML = `<span class="log-time">${clock}</span>${message}`;
    els.fightLog.appendChild(line);
    while (els.fightLog.children.length > MAX_LOG_LINES) {
      els.fightLog.removeChild(els.fightLog.firstChild);
    }
    els.fightLog.scrollTop = els.fightLog.scrollHeight;
  }

  function ytErrorMessage(code) {
    const key = `fight.yt.${code}`;
    const msg = t(key);
    return msg !== key ? msg : t('fight.yt.unknown', { code: String(code) });
  }

  function applyIframeReferrerPolicy() {
    const iframe = document.querySelector('#youtube-player iframe');
    if (!iframe) return;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  }

  function showYoutubeError(code) {
    clearYoutubeLoadWatchdog();
    const msg = ytErrorMessage(code);
    console.error('[DON Fight] YouTube:', code, msg);
    els.loadingScreen.classList.remove('hidden');
    els.loadingScreen.innerHTML = `
      <p style="color:#ff2d55">YouTube: ${msg}</p>
      <p style="color:#8a8498;font-size:0.8rem;margin-top:8px">ID: ${FIGHT_CONFIG.VIDEO_ID}</p>
    `;
  }

  function ensureVideoUnmuted() {
    if (!ytReady || !ytPlayer) return;
    try {
      if (ytPlayer.isMuted?.()) ytPlayer.unMute();
      const vol = ytPlayer.getVolume?.();
      if (typeof vol === 'number' && vol < 100) ytPlayer.setVolume(100);
    } catch { /* ignore */ }
  }

  function primeYoutubePlayer(player) {
    applyIframeReferrerPolicy();
    try {
      player.cueVideoById(FIGHT_CONFIG.VIDEO_ID, FIGHT_CONFIG.FIGHT_START);
    } catch (err) {
      console.warn('[DON Fight] cueVideoById:', err);
      warmSeek(FIGHT_CONFIG.FIGHT_START);
    }
    ensureVideoUnmuted();
  }

  let ytLoadWatchdog = null;

  function clearYoutubeLoadWatchdog() {
    if (ytLoadWatchdog) {
      clearTimeout(ytLoadWatchdog);
      ytLoadWatchdog = null;
    }
  }

  function startYoutubeLoadWatchdog() {
    clearYoutubeLoadWatchdog();
    ytLoadWatchdog = setTimeout(() => {
      if (!ytReady) showYoutubeError('timeout');
    }, 15000);
  }

  // ——— YouTube ———
  window.onYouTubeIframeAPIReady = function () {
    if (ytPlayer) return;

    ytPlayer = new YT.Player('youtube-player', {
      height: '100%',
      width: '100%',
      videoId: FIGHT_CONFIG.VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        enablejsapi: 1,
      },
      events: {
        onReady: (event) => {
          ytReady = true;
          clearYoutubeLoadWatchdog();
          try {
            primeYoutubePlayer(event.target);
          } catch (err) {
            console.error('[DON Fight] primeYoutubePlayer:', err);
          }
          els.loadingScreen.classList.add('hidden');
          offerContinueButton();
          updateHUD();
        },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.PLAYING) startTimeUpdater();
          else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) stopTimeUpdater();
          if (e.data === YT.PlayerState.ENDED && gameState !== STATES.ENDING) enterState(STATES.ENDING);
        },
        onError: (e) => {
          showYoutubeError(e.data);
        },
      },
    });
  };

  function loadYouTubeApi() {
    startYoutubeLoadWatchdog();

    if (window.YT?.Player) {
      window.onYouTubeIframeAPIReady();
      return;
    }

    const bootPlayer = () => {
      if (window.YT?.Player) window.onYouTubeIframeAPIReady();
    };

    if (document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const poll = setInterval(() => {
        if (window.YT?.Player) {
          clearInterval(poll);
          bootPlayer();
        }
      }, 200);
      setTimeout(() => clearInterval(poll), 15000);
      return;
    }

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    tag.onerror = () => showYoutubeError('api');
    document.head.appendChild(tag);

    if (els.youtubePlayer && !els.youtubePlayer.__ytObs) {
      const obs = new MutationObserver(() => applyIframeReferrerPolicy());
      obs.observe(els.youtubePlayer, { childList: true, subtree: true });
      els.youtubePlayer.__ytObs = obs;
    }
  }

  function seekTo(sec) {
    if (ytReady && ytPlayer?.seekTo) ytPlayer.seekTo(sec, true);
  }

  function playVideo() {
    if (!ytReady || !ytPlayer?.playVideo) return;
    applyIframeReferrerPolicy();
    ensureVideoUnmuted();
    try {
      ytPlayer.playVideo();
    } catch (err) {
      console.warn('[DON Fight] playVideo:', err);
    }
  }

  function pauseVideo() {
    if (ytReady) ytPlayer.pauseVideo();
  }

  /** Прогрев буфера без воспроизведения */
  function warmSeek(sec) {
    const eps = FIGHT_CONFIG.CLIP_SEEK_EPS ?? 0.35;
    if (Math.abs(getCurrentTime() - sec) <= eps) return;
    seekTo(sec);
  }

  /** Перемотка на сегмент и непрерывное воспроизведение (без пауз и таймеров). */
  function seekAndPlay(start) {
    if (!Number.isFinite(start)) {
      playVideo();
      return;
    }
    const eps = FIGHT_CONFIG.CLIP_SEEK_EPS ?? 0.35;
    if (Math.abs(getCurrentTime() - start) > eps) seekTo(start);
    playVideo();
  }

  function playEndingClip() {
    seekAndPlay(getEndingClip().start);
  }

  function getCurrentTime() {
    return ytReady ? (ytPlayer.getCurrentTime() || 0) : 0;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function startTimeUpdater() {
    stopTimeUpdater();
    timeUpdateInterval = setInterval(() => {
      els.videoTime.textContent = formatTime(getCurrentTime());
      checkAutoTransitions(getCurrentTime());
      scheduleSave();
    }, 250);
  }

  function stopTimeUpdater() {
    if (timeUpdateInterval) clearInterval(timeUpdateInterval);
    timeUpdateInterval = null;
  }

  function checkAutoTransitions(t) {
    if (isFinishing) return;
    if (gameState === STATES.DIALOGUES && t >= FIGHT_CONFIG.FIGHT_START) {
      beginFight();
      seekTo(FIGHT_CONFIG.FIGHT_START);
    }
    if (gameState === STATES.FIGHT && t >= FIGHT_CONFIG.TOTAL_DURATION - 1) {
      enterState(STATES.ENDING);
    }
  }

  let finisherTimer = null;
  let isFinishing = false;
  let victoryRewardGranted = 0;

  function clearFinisherTimer() {
    if (finisherTimer) {
      clearTimeout(finisherTimer);
      finisherTimer = null;
    }
    isFinishing = false;
  }

  function playFinisherThenEnd() {
    clearFinisherTimer();
    isFinishing = true;
    stopRoundTimer();
    setFightButtonsEnabled(false);
    const fin = getFinisherTimestamp();
    playEndingClip();
    addFightLog('info', t('fight.log.end'));
    showResult(fin, {
      display: t('fight.don.won'),
      donCode: 'D111',
      actionCost: 0,
      hitsOnPlayer: 0,
      damageToPlayer: 0,
      hp: playerHP,
      stamina: playerStamina,
    });
    enterState(STATES.ENDING);
    isFinishing = false;
  }

  // ——— Telegram ———
  function initTelegram() {
    try {
      if (!window.Telegram?.WebApp) return;
      tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      tg.disableVerticalSwipes?.();
      tg.setHeaderColor('#050508');
      tg.setBackgroundColor('#050508');
      document.body.classList.add('tg-app');
    } catch (err) {
      console.warn('[DON Fight] Telegram:', err);
    }
  }

  function haptic(type) {
    if (!tg?.HapticFeedback) return;
    if (type === 'heavy') tg.HapticFeedback.impactOccurred('heavy');
    else if (type === 'light') tg.HapticFeedback.impactOccurred('light');
    else tg.HapticFeedback.notificationOccurred(type);
  }

  function checkOrientation() {
    const portrait =
      window.innerHeight > window.innerWidth ||
      (screen.orientation?.type || '').includes('portrait');
    els.rotateOverlay.classList.toggle('visible', portrait);
    els.app.classList.toggle('hidden', portrait);
  }

  // ——— Выбор зон (стамина списывается только в конце раунда) ———
  function selectionCost() {
    return FightEngine.totalCost(playerDef, playerAtk);
  }

  function resetSelection() {
    playerDef = [0, 0, 0];
    playerAtk = [0, 0, 0];
    updateCodeDisplay();
  }

  function updateCodeDisplay() {
    const cost = selectionCost();
    const code = FightEngine.formatDisplayCode(playerDef, playerAtk);
    els.codeDisplay.textContent = code;
    els.codeCost.textContent = cost > 0
      ? t('fight.code.cost', { code, cost })
      : t('fight.code.free', { code, stamina: playerStamina });
    renderZoneButtons();
  }

  const ZONE_SPRITES = {
    empty: 'Assets/empty.png',
    def: 'Assets/defense.png',
    atk: 'Assets/attack.png',
  };

  function renderZoneButtons() {
    els.defenseBtns.forEach((btn) => {
      const i = Number(btn.dataset.defense);
      const active = !!playerDef[i];
      btn.classList.toggle('active', active);
      const img = btn.querySelector('.btn-sprite');
      if (img) img.src = active ? ZONE_SPRITES.def : ZONE_SPRITES.empty;
    });
    els.attackBtns.forEach((btn) => {
      const i = Number(btn.dataset.attack);
      const active = !!playerAtk[i];
      btn.classList.toggle('active', active);
      const img = btn.querySelector('.btn-sprite');
      if (img) img.src = active ? ZONE_SPRITES.atk : ZONE_SPRITES.empty;
    });
  }

  function toggleZone(kind, zone) {
    if (gameState !== STATES.FIGHT) return;

    const result = FightEngine.tryToggleZone(playerDef, playerAtk, playerStamina, kind, zone);
    if (!result) {
      showStatus(t('fight.stamina.low', { stamina: playerStamina }));
      addFightLog('stamina', t('fight.stamina.logLow'));
      haptic('error');
      return;
    }

    playerDef = result.def;
    playerAtk = result.atk;
    updateCodeDisplay();
    haptic('light');
  }

  function showStatus(msg) {
    if (!els.codeCost) return;
    els.codeCost.textContent = msg;
    addFightLog('info', msg);
    setTimeout(updateCodeDisplay, 1000);
  }

  function setFightButtonsEnabled(enabled) {
    [...els.attackBtns, ...els.defenseBtns].forEach((btn) => {
      btn.disabled = !enabled;
    });
  }

  // ——— State ———
  function enterState(state) {
    const prev = gameState;
    gameState = state;

    const labels = {
      [STATES.IDLE]: t('fight.state.idle'),
      [STATES.DIALOGUES]: t('fight.state.dialogues'),
      [STATES.FIGHT]: t('fight.state.fight'),
      [STATES.ENDING]: t('fight.state.ending'),
    };
    els.stateBadge.textContent = labels[state] || state;
    els.stateBadge.className = 'state-badge' + (state === STATES.FIGHT ? ' fight' : '');

    els.startOverlay.classList.toggle('hidden', state !== STATES.IDLE);
    els.endingOverlay.classList.toggle('hidden', state !== STATES.ENDING);
    els.roundDisplay?.classList.toggle('hidden', state !== STATES.FIGHT);

    setFightButtonsEnabled(state === STATES.FIGHT);
    els.btnSkipDialogues.disabled = state === STATES.IDLE || state === STATES.ENDING;
    els.btnSkipFight.disabled = state === STATES.FIGHT || state === STATES.ENDING;
    els.btnSkipFinale.disabled = state === STATES.ENDING;

    if (state === STATES.FIGHT && prev !== STATES.FIGHT) {
      startRoundTimer();
    } else if (state !== STATES.FIGHT) {
      stopRoundTimer();
    }

    if (state === STATES.ENDING) {
      stopRoundTimer();
      updateEndingOverlay();
      addFightLog('round', t('fight.log.end'));
      haptic('success');
    }

    scheduleSave();
    updateHUD();
  }

  function beginFight() {
    currentRound = 1;
    playerStamina = FIGHT_CONFIG.STAMINA_MAX;
    playerHP = FIGHT_CONFIG.HP_MAX;
    clearFightLog();
    addFightLog('info', t('fight.boss.hint'));
    resetSelection();
    seekAndPlay(FIGHT_CONFIG.FIGHT_START);
    enterState(STATES.FIGHT);
  }

  function isPlayerDefeated() {
    return playerHP <= 0 || playerStamina <= 0;
  }

  function isFightWon() {
    return currentRound > FIGHT_CONFIG.MAX_ROUNDS && !isPlayerDefeated();
  }

  // ——— Rounds ———
  function startRoundTimer() {
    stopRoundTimer();
    resetSelection();
    if (currentRound === 0) currentRound = 1;
    if (gameState === STATES.FIGHT) playVideo();
    runCountdown();
  }

  function stopRoundTimer() {
    if (roundTimer) clearTimeout(roundTimer);
    roundTimer = null;
    if (roundTickInterval) clearInterval(roundTickInterval);
    roundTickInterval = null;
    els.roundRingWrap?.classList.remove('urgent');
  }

  function runCountdown() {
    let left = FIGHT_CONFIG.ROUND_INTERVAL_MS / 1000;
    updateRoundRing(1);
    if (els.roundCountdown) els.roundCountdown.textContent = Math.ceil(left);

    if (roundTickInterval) clearInterval(roundTickInterval);
    roundTickInterval = setInterval(() => {
      left -= 0.1;
      updateRoundRing(Math.max(0, left / (FIGHT_CONFIG.ROUND_INTERVAL_MS / 1000)));
      if (els.roundCountdown) els.roundCountdown.textContent = Math.max(1, Math.ceil(left));
      els.roundRingWrap?.classList.toggle('urgent', left <= 1);
    }, 100);

    roundTimer = setTimeout(lockRound, FIGHT_CONFIG.ROUND_INTERVAL_MS);
  }

  function updateRoundRing(progress) {
    if (!els.roundRingFg) return;
    els.roundRingFg.style.strokeDasharray = RING_CIRCUMFERENCE;
    els.roundRingFg.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  }

  function flashHpDamage() {
    if (!els.playerHpWrap) return;
    els.playerHpWrap.classList.add('hp-hit');
    if (hpFlashTimer) clearTimeout(hpFlashTimer);
    hpFlashTimer = setTimeout(() => els.playerHpWrap.classList.remove('hp-hit'), 700);
  }

  function finishRound(entry, summary) {
    showResult(entry, summary);
    updateHUD();

    if (summary.defeated) {
      setTimeout(() => playFinisherThenEnd(), 1800);
      return;
    }

    currentRound++;
    els.roundNum.textContent = currentRound;

    if (currentRound > FIGHT_CONFIG.MAX_ROUNDS) {
      setTimeout(() => {
        victoryRewardGranted = 0;
        const reward = window.DONRewards?.grantFightVictory?.();
        if (reward?.ok) {
          victoryRewardGranted = reward.amount;
          addFightLog('info', t('fight.log.victoryReward', { amount: reward.amount }));
        }
        playEndingClip();
        enterState(STATES.ENDING);
      }, 2200);
      return;
    }

    scheduleSave();
    resetSelection();
    runCountdown();
  }

  function lockRound() {
    if (gameState !== STATES.FIGHT) return;

    const playerFin = FightEngine.commitSelection(playerDef, playerAtk);
    const donFin = FightEngine.pickDonCode();
    const actionCost = playerFin.cost;

    playerStamina = Math.max(0, playerStamina - actionCost);

    const combat = FightEngine.resolveRound(
      playerFin.def,
      playerFin.atk,
      donFin.def,
      donFin.atk,
      FIGHT_CONFIG.DON_HIT_DAMAGE
    );

    const hpBefore = playerHP;
    playerHP = Math.max(0, playerHP - combat.damageToPlayer);
    if (combat.damageToPlayer > 0) flashHpDamage();

    const entry = resolveTimestamp(playerFin.def, playerFin.atk, {
      hitsOnPlayer: combat.hitsOnPlayer,
    });
    seekAndPlay(entry.time);

    const playerCode = FightEngine.formatDisplayCode(playerFin.def, playerFin.atk);
    const donCode = FightEngine.formatDisplayCode(donFin.def, donFin.atk);

    addFightLog('round', t('fight.log.round', { round: currentRound, player: playerCode, don: donCode }));
    if (actionCost > 0) {
      addFightLog('stamina', t('fight.log.staminaSpend', { cost: actionCost, stamina: playerStamina }));
    }
    const playerAttacked = playerFin.atk.some(Boolean);
    if (combat.hitsOnPlayer > 0) {
      addFightLog('dmg', t('fight.log.donHit', {
        dmg: combat.damageToPlayer,
        before: hpBefore,
        after: playerHP,
      }));
    } else if (playerAttacked) {
      addFightLog('hit', t('fight.log.action', { action: getActionLabel(entry.action) }));
    } else if (donFin.atk.some(Boolean)) {
      addFightLog('hit', t('fight.log.block', { action: getActionLabel(entry.action) }));
    } else {
      addFightLog('hit', t('fight.log.action', { action: getActionLabel(entry.action) }));
    }

    let defeated = isPlayerDefeated();

    if (!defeated) {
      const stBefore = playerStamina;
      playerStamina = Math.min(FIGHT_CONFIG.STAMINA_MAX, playerStamina + FIGHT_CONFIG.STAMINA_RESTORE);
      addFightLog('stamina', t('fight.log.restore', {
        gain: playerStamina - stBefore,
        stamina: playerStamina,
      }));
    } else {
      addFightLog('dmg', t('fight.log.defeat', { hp: playerHP, stamina: playerStamina }));
    }

    finishRound(entry, {
      display: playerCode,
      donCode,
      actionCost,
      hitsOnPlayer: combat.hitsOnPlayer,
      damageToPlayer: combat.damageToPlayer,
      hp: playerHP,
      stamina: playerStamina,
      defeated,
    });
  }

  function showResult(entry, extra) {
    const style = getResultStyle(entry.result);
    haptic(extra.damageToPlayer > 0 ? 'heavy' : 'light');

    const hitLine = extra.damageToPlayer > 0
      ? t('fight.result.donHit', { dmg: extra.damageToPlayer })
      : t('fight.result.donBlocked');
    const costLine = extra.actionCost > 0
      ? t('fight.result.moveCost', { cost: extra.actionCost })
      : t('fight.result.moveFree');

    const card = document.createElement('div');
    card.className = `result-card ${style.class}`;
    card.innerHTML = `
      <span class="result-icon">${style.icon}</span>
      <div class="result-text">${getActionLabel(entry.action)}</div>
      <div class="result-damage">${extra.display} vs ${extra.donCode}</div>
      <div class="result-damage result-hp">${hitLine} · HP ${extra.hp}</div>
      <div class="result-damage result-stamina">${costLine} · ${t('fight.result.stamina', { stamina: extra.stamina })}</div>
    `;
    els.resultFlash.innerHTML = '';
    els.resultFlash.appendChild(card);
    requestAnimationFrame(() => {
      card.classList.add('show');
      setTimeout(() => card.remove(), 2200);
    });
  }

  // ——— HUD ———
  function updateHUD() {
    els.roundNum.textContent = currentRound || '—';
    const hpMax = FIGHT_CONFIG.HP_MAX;
    els.playerHp.style.width = `${(playerHP / hpMax) * 100}%`;
    els.playerHpText.textContent = `${playerHP} / ${hpMax}`;
    els.playerHp?.classList.toggle('critical', playerHP > 0 && playerHP <= hpMax * 0.25);

    const stPct = (playerStamina / FIGHT_CONFIG.STAMINA_MAX) * 100;
    els.staminaText.textContent = `${playerStamina} / ${FIGHT_CONFIG.STAMINA_MAX}`;
    els.staminaBar.style.width = `${stPct}%`;
    els.staminaBar.classList.toggle('low', stPct > 0 && stPct < 25);
    els.staminaBar.classList.toggle('empty', stPct <= 0);

    const progress = gameState === STATES.FIGHT
      ? Math.min(100, (currentRound / FIGHT_CONFIG.MAX_ROUNDS) * 100)
      : gameState === STATES.ENDING
        ? 100
        : (getCurrentTime() / FIGHT_CONFIG.TOTAL_DURATION) * 100;
    els.fightProgress.style.width = `${Math.min(100, progress)}%`;
  }

  function updateEndingOverlay() {
    if (!els.endingTitle) return;
    if (isFightWon()) {
      els.endingTitle.textContent = t('fight.end.victory');
      els.endingText.textContent = t('fight.end.victoryText', {
        hp: playerHP,
        stamina: playerStamina,
        reward: victoryRewardGranted || (REWARDS_CONFIG?.REWARDS?.fightVictory ?? 20),
      });
    } else if (playerHP <= 0) {
      els.endingTitle.textContent = t('fight.end.defeat');
      els.endingText.textContent = t('fight.end.defeatText');
    } else if (playerStamina <= 0) {
      els.endingTitle.textContent = t('fight.end.exhaustion');
      els.endingText.textContent = t('fight.end.exhaustionText');
    } else {
      els.endingTitle.textContent = t('fight.end.done');
      els.endingText.textContent = t('fight.end.doneText', {
        round: currentRound - 1,
        max: FIGHT_CONFIG.MAX_ROUNDS,
        hp: playerHP,
      });
    }
  }

  // ——— Actions ———
  function startWatching() {
    haptic('light');
    clearFightLog();
    addFightLog('info', t('fight.log.start'));
    seekAndPlay(getIntroClip().start);
    enterState(STATES.DIALOGUES);
    els.startOverlay.classList.add('hidden');
  }

  function skipToFight() {
    haptic('light');
    beginFight();
    els.startOverlay.classList.add('hidden');
  }

  function skipToFinale() {
    haptic('light');
    els.startOverlay.classList.add('hidden');
    playFinisherThenEnd();
  }

  function goToHubMenu() {
    haptic('light');
    clearFinisherTimer();
    stopRoundTimer();
    pauseVideo();
    location.href = DONHub.menuUrl();
  }

  function initHubMode() {
    if (!DONHub?.isFromHub()) return;
    els.btnBackMenu?.classList.remove('hidden');
    document.querySelector('.skip-dock')?.classList.add('hidden');
    DONHub.markVisit('fight');
  }

  function restartGame() {
    haptic('light');
    clearFinisherTimer();
    stopRoundTimer();
    victoryRewardGranted = 0;
    currentRound = 0;
    playerHP = FIGHT_CONFIG.HP_MAX;
    playerStamina = FIGHT_CONFIG.STAMINA_MAX;
    resetSelection();
    clearFightLog();
    addFightLog('info', t('fight.log.newGame'));
    localStorage.removeItem(FIGHT_CONFIG.STORAGE_KEY);
    seekTo(0);
    pauseVideo();
    enterState(STATES.IDLE);
    els.startOverlay.classList.remove('hidden');
    els.endingOverlay.classList.add('hidden');
    updateHUD();
  }

  function continueFromSave() {
    const saved = loadProgress();
    if (!saved) return startWatching();

    playerHP = saved.playerHP ?? FIGHT_CONFIG.HP_MAX;
    playerStamina = saved.playerStamina ?? FIGHT_CONFIG.STAMINA_MAX;
    currentRound = saved.currentRound ?? 0;
    playerDef = saved.playerDef ?? [0, 0, 0];
    playerAtk = saved.playerAtk ?? [0, 0, 0];

    enterState(saved.gameState ?? STATES.IDLE);
    if (saved.videoTime) seekTo(saved.videoTime);
    playVideo();
    els.startOverlay.classList.add('hidden');
    updateCodeDisplay();
    updateHUD();
  }

  function scheduleSave() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      try {
        localStorage.setItem(FIGHT_CONFIG.STORAGE_KEY, JSON.stringify({
          gameState,
          videoTime: getCurrentTime(),
          currentRound,
          playerHP,
          playerStamina,
          playerDef,
          playerAtk,
          savedAt: Date.now(),
        }));
      } catch (e) {
        console.warn('[DON Fight] Save failed:', e);
      }
    }, 500);
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(FIGHT_CONFIG.STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (Date.now() - data.savedAt > 7 * 24 * 60 * 60 * 1000) {
        localStorage.removeItem(FIGHT_CONFIG.STORAGE_KEY);
        return null;
      }
      return data;
    } catch {
      return null;
    }
  }

  function offerContinueButton() {
    if (!loadProgress()?.savedAt || !els.btnStartWatch?.parentElement) return;
    if (els.btnStartWatch.parentElement.querySelector('.btn-continue')) return;
    const btn = document.createElement('button');
    btn.className = 'btn-secondary btn-continue';
    btn.textContent = t('fight.continue.btn');
    btn.addEventListener('click', continueFromSave);
    els.btnStartWatch.parentElement.appendChild(btn);
  }

  function toggleFightLog() {
    els.fightConsole?.classList.toggle('collapsed');
    const expanded = !els.fightConsole?.classList.contains('collapsed');
    els.btnLogToggle?.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  function applyFightI18n() {
    DONI18n.apply();
    if (gameState) {
      const labels = {
        [STATES.IDLE]: t('fight.state.idle'),
        [STATES.DIALOGUES]: t('fight.state.dialogues'),
        [STATES.FIGHT]: t('fight.state.fight'),
        [STATES.ENDING]: t('fight.state.ending'),
      };
      if (els.stateBadge) els.stateBadge.textContent = labels[gameState] || gameState;
    }
    updateCodeDisplay();
    if (gameState === STATES.ENDING) updateEndingOverlay();
  }

  function bindEvents() {
    els.btnLogToggle?.addEventListener('click', toggleFightLog);
    els.btnStartWatch?.addEventListener('click', startWatching);
    els.btnSkipDialogues?.addEventListener('click', skipToFight);
    els.btnSkipFight?.addEventListener('click', skipToFight);
    els.btnSkipFinale?.addEventListener('click', skipToFinale);
    els.btnRestart?.addEventListener('click', restartGame);
    els.btnBackMenu?.addEventListener('click', goToHubMenu);

    els.attackBtns.forEach((btn) => {
      btn.addEventListener('click', () => toggleZone('atk', Number(btn.dataset.attack)));
    });
    els.defenseBtns.forEach((btn) => {
      btn.addEventListener('click', () => toggleZone('def', Number(btn.dataset.defense)));
    });

    els.videoBlocker?.addEventListener('click', (e) => e.preventDefault());
    els.videoBlocker?.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', () => setTimeout(checkOrientation, 100));
    document.addEventListener('visibilitychange', () => { if (document.hidden) scheduleSave(); });
  }

  function init() {
    window.DONRewards?.init?.();
    applyFightI18n();
    DONI18n.onChange(applyFightI18n);
    initTelegram();
    initHubMode();
    checkOrientation();
    bindEvents();
    updateCodeDisplay();
    updateRoundRing(1);
    updateHUD();

    loadYouTubeApi();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();