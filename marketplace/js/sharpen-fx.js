/**
 * Sharpen animation — 2s + result modal
 */
const SharpenFX = (function () {
  'use strict';

  const DURATION_MS = 2000;
  const els = {};
  let busy = false;
  let closeHandler = null;

  function init() {
    els.overlay = document.getElementById('sharpen-overlay');
    els.stage = document.getElementById('sharpen-stage');
    els.result = document.getElementById('sharpen-result');
    els.nftCard = document.getElementById('sharpen-nft-card');
    els.nftImg = document.getElementById('sharpen-nft-img');
    els.nftIcon = document.getElementById('sharpen-nft-icon');
    els.nftLevel = document.getElementById('sharpen-nft-level');
    els.nftStat = document.getElementById('sharpen-nft-stat');
    els.status = document.getElementById('sharpen-status');
    els.timerFill = document.getElementById('sharpen-timer-fill');
    els.sparks = document.getElementById('sharpen-sparks');
    els.resultCard = document.getElementById('result-card');
    els.resultIcon = document.getElementById('result-icon');
    els.resultTitle = document.getElementById('result-title');
    els.resultSubtitle = document.getElementById('result-subtitle');
    els.resultDetail = document.getElementById('result-detail');
    els.resultStat = document.getElementById('result-stat');
    els.resultRefund = document.getElementById('result-refund');
    els.resultRefundAmount = document.getElementById('result-refund-amount');
    els.resultBurst = document.getElementById('result-burst');
    els.closeBtn = document.getElementById('sharpen-result-close');

    els.closeBtn?.addEventListener('click', close);
    els.overlay?.addEventListener('click', (e) => {
      if (!els.result || els.result.hidden) return;
      if (e.target === els.overlay || e.target.classList?.contains('sharpen-backdrop')) close();
    });
  }

  function setNftVisual(nft) {
    const cfg = MARKET_CONFIG.GRADES[nft.grade] || MARKET_CONFIG.GRADES.common;
    const stat = NFTEngine.getStatInfo(nft);

    els.nftCard.style.setProperty('--grade-color', cfg.color);
    els.nftCard.style.setProperty('--grade-glow', cfg.glow);
    els.nftLevel.textContent = `+${nft.level}`;
    els.nftStat.textContent = `${stat.stat} ${stat.value}`;
    els.nftStat.className = `sharpen-nft-stat stat-tag ${stat.stat.toLowerCase()}`;

    if (nft.image) {
      els.nftImg.src = nft.image;
      els.nftImg.hidden = false;
      els.nftIcon.hidden = true;
    } else {
      els.nftImg.hidden = true;
      els.nftIcon.hidden = false;
      els.nftIcon.textContent = cfg.icon;
    }
  }

  function spawnSparks(color) {
    if (!els.sparks) return;
    els.sparks.innerHTML = '';
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.style.setProperty('--angle', `${i * 30}deg`);
      s.style.setProperty('--color', color);
      s.style.animationDelay = `${i * 0.08}s`;
      els.sparks.appendChild(s);
    }
  }

  async function playForgePhase(nft) {
    const cfg = MARKET_CONFIG.GRADES[nft.grade] || MARKET_CONFIG.GRADES.common;
    els.overlay.hidden = false;
    els.overlay.classList.remove('is-success', 'is-break');
    els.stage.hidden = false;
    els.result.hidden = true;
    setNftVisual(nft);
    els.status.textContent = 'Sharpening...';
    spawnSparks(cfg.color);

    els.timerFill.style.transition = 'none';
    els.timerFill.style.width = '0%';
    requestAnimationFrame(() => {
      els.timerFill.style.transition = `width ${DURATION_MS}ms linear`;
      els.timerFill.style.width = '100%';
    });

    els.stage.classList.add('phase-active');
    await new Promise((r) => setTimeout(r, DURATION_MS));
    els.stage.classList.remove('phase-active');
    els.stage.classList.add('phase-done');
    await new Promise((r) => setTimeout(r, 150));
    els.stage.hidden = true;
  }

  function showResult(outcome, nft) {
    const statBefore = NFTEngine.getStatInfo(nft);
    els.result.hidden = false;
    els.resultCard.className = 'result-card';
    els.resultRefund.hidden = true;
    els.resultStat.hidden = true;
    els.resultBurst.className = 'result-burst';

    if (outcome.broken) {
      els.overlay.classList.add('is-break');
      els.resultCard.classList.add('is-break');
      els.resultBurst.classList.add('burst-break');
      els.resultIcon.textContent = '💥';
      els.resultTitle.textContent = 'Broken!';
      els.resultSubtitle.textContent = nft.name;
      els.resultDetail.textContent = `Failed sharpen to +${nft.level + 1} · ${statBefore.stat} ${statBefore.value}`;
      els.resultRefund.hidden = false;
      els.resultRefundAmount.textContent = `+${outcome.refund} Soul`;
    } else {
      const updated = outcome.nft;
      const statAfter = NFTEngine.getStatInfo(updated);
      els.overlay.classList.add('is-success');
      els.resultCard.classList.add('is-success');
      els.resultBurst.classList.add('burst-success');
      els.resultIcon.textContent = '✨';
      els.resultTitle.textContent = 'Success!';
      els.resultSubtitle.textContent = `+${updated.level}`;
      els.resultDetail.textContent = updated.name;
      els.resultStat.hidden = false;
      els.resultStat.textContent = `${statAfter.stat} ${statBefore.value} → ${statAfter.value} (+${outcome.statDelta ?? 5})`;
      els.resultStat.className = `result-stat stat-tag ${statAfter.stat.toLowerCase()}`;
    }

    requestAnimationFrame(() => els.result.classList.add('result-visible'));
  }

  function close() {
    els.overlay.classList.remove('is-success', 'is-break');
    els.result.classList.remove('result-visible');
    els.overlay.hidden = true;
    els.stage.hidden = false;
    els.stage.classList.remove('phase-done', 'phase-active');
    busy = false;
    if (closeHandler) {
      const fn = closeHandler;
      closeHandler = null;
      fn();
    }
  }

  async function run(nft, resolve, hooks = {}) {
    if (busy) return { ok: false, message: 'Sharpen in progress' };
    busy = true;

    await playForgePhase(nft);
    const outcome = resolve();

    if (!outcome.ok) {
      close();
      return outcome;
    }

    showResult(outcome, nft);
    hooks.onHaptic?.(outcome.broken ? 'error' : 'success');

    return new Promise((res) => { closeHandler = () => res(outcome); });
  }

  function isBusy() {
    return busy;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { run, isBusy, close, DURATION_MS };
})();