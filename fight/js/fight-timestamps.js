/**
 * Конфиг и семантические таймкоды YouTube.
 * Видео: DON_fight_Turnament (YwCr3ZCXWIo)
 *
 * Один клип за раунд (5 с), без очереди — выбирается по приоритету.
 */
const FIGHT_CONFIG = {
  VIDEO_ID: 'YwCr3ZCXWIo',
  VIDEO_TITLE: 'DON_fight_Turnament',
  VIDEO_WATCH_URL: 'https://www.youtube.com/watch?v=YwCr3ZCXWIo',
  DIALOGUE_START: 0,
  FIGHT_START: 7,
  ENDING_START: 59,
  TOTAL_DURATION: 90,
  ROUND_INTERVAL_MS: 5000,
  CLIP_DURATION: 5,
  MAX_ROUNDS: 12,
  HP_MAX: 150,
  STAMINA_MAX: 200,
  STAMINA_RESTORE: 40,
  DON_HIT_DAMAGE: 50,
  STORAGE_KEY: 'don_fight_arena_v8',
  CLIP_SEEK_EPS: 0.35,

  /** Сегменты видео (start + duration = 5 с, кроме intro/ending) */
  CLIPS: {
    intro: { start: 0, duration: 7 },
    idle: { start: 7, duration: 5 },
    playerHit: { start: 14, duration: 5 },
    stomach: { start: 19, duration: 5 },
    head: { start: 14, duration: 5 },
    block: { start: 25, duration: 5 },
    chest: { start: 30, duration: 5 },
    multiAtk: { start: 35, duration: 5 },
    ending: { start: 59, duration: 31 },
  },

  /**
   * Лист ожидания: сверху вниз — приоритет. Берётся первый подходящий, один за раунд.
   */
  CLIP_PRIORITY: [
    { key: 'multiAtk', match: (c) => c.atkN >= 2 },
    { key: 'stomach', match: (c) => c.atkN === 1 && c.a[2] },
    { key: 'chest', match: (c) => c.atkN === 1 && c.a[1] },
    { key: 'head', match: (c) => c.atkN === 1 && c.a[0] },
    { key: 'idle', match: (c) => c.atkN === 0 && c.defN === 0 },
    { key: 'playerHit', match: (c) => c.hitsOnPlayer > 0 },
    { key: 'block', match: (c) => c.defN > 0 && c.atkN === 0 },
    { key: 'idle', match: () => true },
  ],
};

const CLIP_META = {
  multiAtk: { action: 'finisher', result: 'critical' },
  stomach: { action: 'leg_sweep', result: 'success' },
  chest: { action: 'body_blow', result: 'success' },
  head: { action: 'head_strike', result: 'success' },
  playerHit: { action: 'body_blow', result: 'fail' },
  block: { action: 'block', result: 'block' },
  idle: { action: 'clash', result: 'clash' },
};

const RESULT_STYLES = {
  success: { class: 'result-success', icon: '⚔️' },
  perfect: { class: 'result-perfect', icon: '✨' },
  critical: { class: 'result-critical', icon: '💀' },
  fail: { class: 'result-fail', icon: '💨' },
  block: { class: 'result-block', icon: '🛡️' },
  clash: { class: 'result-clash', icon: '⚡' },
};

function getClip(clipKey) {
  const clip = FIGHT_CONFIG.CLIPS[clipKey];
  if (clip && typeof clip === 'object') return clip;
  return { start: 0, duration: FIGHT_CONFIG.CLIP_DURATION };
}

function buildRoundContext(def, atk, ctx = {}) {
  const d = FightEngine.normalizeBits(def);
  const a = FightEngine.normalizeBits(atk);
  return {
    def: d,
    atk: a,
    d,
    a,
    defN: FightEngine.countBits(d),
    atkN: FightEngine.countBits(a),
    hitsOnPlayer: ctx.hitsOnPlayer ?? 0,
    blockedDon: !!ctx.blockedDon,
  };
}

/**
 * Выбор одного клипа за раунд по приоритетному листу (без очереди).
 */
function pickClipKey(roundCtx) {
  for (const rule of FIGHT_CONFIG.CLIP_PRIORITY) {
    if (rule.match(roundCtx)) return rule.key;
  }
  return 'idle';
}

function makeClipEntry(def, atk, clipKey, roundCtx) {
  const clip = getClip(clipKey);
  const meta = CLIP_META[clipKey] || CLIP_META.idle;
  return {
    code: FightEngine.codeKey(def, atk),
    display: FightEngine.formatDisplayCode(def, atk),
    clipKey,
    time: clip.start,
    duration: clip.duration,
    action: meta.action,
    result: meta.result,
    roundCtx,
  };
}

function resolveTimestamp(def, atk, ctx = {}) {
  const roundCtx = buildRoundContext(def, atk, ctx);
  const clipKey = pickClipKey(roundCtx);
  return makeClipEntry(def, atk, clipKey, roundCtx);
}

function getIdleClip() {
  return getClip('idle');
}

function getIntroClip() {
  return getClip('intro');
}

function getEndingClip() {
  return getClip('ending');
}

function getFinisherTimestamp() {
  return makeClipEntry([0, 0, 0], [0, 0, 0], 'ending', buildRoundContext([0, 0, 0], [0, 0, 0]));
}

function getActionLabel(action) {
  const key = `fight.action.${action}`;
  const label = DONI18n.t(key);
  return label !== key ? label : action;
}

function getResultStyle(result) {
  return RESULT_STYLES[result] || RESULT_STYLES.success;
}