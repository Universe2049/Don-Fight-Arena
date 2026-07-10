/**
 * DON Fight — движок раунда.
 * Формат: Dddd_Aaaa — защита [голова, туловище, живот] + атака [голова, туловище, живот]
 *
 * Ресурсы разделены:
 * - HP — урон только от попаданий DON в конце раунда
 * - Стамина — цена выбранного кода, списывается один раз при закрытии раунда
 */
const FightEngine = (() => {
  'use strict';

  const ZONES = ['Голова', 'Туловище', 'Живот'];

  function clone(arr) {
    return arr.slice();
  }

  function normalizeBits(input) {
    if (Array.isArray(input)) return input.map(Number).slice(0, 3);
    if (typeof input === 'string') return input.split('').map(Number).slice(0, 3);
    return [0, 0, 0];
  }

  function countBits(arr) {
    return normalizeBits(arr).reduce((s, b) => s + (b ? 1 : 0), 0);
  }

  function defenseCost(n) {
    if (n <= 0) return 0;
    if (n === 1) return 10;
    if (n === 2) return 30;
    return 60;
  }

  function attackCost(n) {
    if (n <= 0) return 0;
    if (n === 1) return 20;
    if (n === 2) return 50;
    return 90;
  }

  function totalCost(def, atk) {
    return defenseCost(countBits(def)) + attackCost(countBits(atk));
  }

  function formatDisplayCode(def, atk) {
    const d = normalizeBits(def);
    const a = normalizeBits(atk);
    return `D${d.join('')}_A${a.join('')}`;
  }

  function codeKey(def, atk) {
    const d = normalizeBits(def);
    const a = normalizeBits(atk);
    return `${d.join('')}_${a.join('')}`;
  }

  function randInt(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }

  /** Проверка переключения зоны без списания стамины (только валидация) */
  function tryToggleZone(def, atk, stamina, kind, zone) {
    const d = normalizeBits(def);
    const a = normalizeBits(atk);
    const target = kind === 'def' ? d : a;
    target[zone] = target[zone] ? 0 : 1;

    const newCost = totalCost(d, a);
    if (newCost > stamina) return null;

    return { def: d, atk: a, cost: newCost };
  }

  function commitSelection(def, atk) {
    return {
      def: clone(normalizeBits(def)),
      atk: clone(normalizeBits(atk)),
      cost: totalCost(def, atk),
    };
  }

  /** DON: D111 + 1 случайная атака */
  function pickDonCode() {
    const def = [1, 1, 1];
    const atk = [0, 0, 0];
    atk[randInt(0, 2)] = 1;
    return { def, atk };
  }

  function resolveHits(def1, atk1, def2, atk2) {
    const d1 = normalizeBits(def1);
    const d2 = normalizeBits(def2);
    const a1 = normalizeBits(atk1);
    const a2 = normalizeBits(atk2);
    let hitsOnDon = 0;
    let hitsOnPlayer = 0;
    for (let i = 0; i < 3; i++) {
      if (a1[i] && !d2[i]) hitsOnDon++;
      if (a2[i] && !d1[i]) hitsOnPlayer++;
    }
    return { hitsOnDon, hitsOnPlayer };
  }

  /** Итог раунда: урон по HP и попадания */
  function resolveRound(playerDef, playerAtk, donDef, donAtk, donHitDamage) {
    const { hitsOnDon, hitsOnPlayer } = resolveHits(
      playerDef, playerAtk, donDef, donAtk
    );
    return {
      hitsOnDon,
      hitsOnPlayer,
      damageToDon: 0,
      damageToPlayer: hitsOnPlayer * donHitDamage,
    };
  }

  return {
    ZONES,
    clone,
    normalizeBits,
    countBits,
    defenseCost,
    attackCost,
    totalCost,
    formatDisplayCode,
    codeKey,
    tryToggleZone,
    commitSelection,
    pickDonCode,
    resolveHits,
    resolveRound,
  };
})();