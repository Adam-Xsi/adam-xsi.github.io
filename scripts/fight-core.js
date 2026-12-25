(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FightCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ATTACKS = Object.freeze({
    light: Object.freeze({ damage: 7, range: 104, windup: 0.105, active: 0.12, recovery: 0.24, hitstun: 0.2, knockback: 92, meter: 10, cost: 0 }),
    heavy: Object.freeze({ damage: 13, range: 122, windup: 0.25, active: 0.14, recovery: 0.48, hitstun: 0.37, knockback: 170, meter: 15, cost: 0 }),
    kick: Object.freeze({ damage: 10, range: 139, windup: 0.19, active: 0.16, recovery: 0.38, hitstun: 0.29, knockback: 128, meter: 12, cost: 0 }),
    special: Object.freeze({ damage: 24, range: 214, windup: 0.34, active: 0.2, recovery: 0.68, hitstun: 0.55, knockback: 245, meter: 0, cost: 55 })
  });

  function getAttack(name) {
    const attack = ATTACKS[name];
    return attack ? Object.assign({ name: name }, attack) : null;
  }

  function isInRange(attackerX, defenderX, facing, range) {
    const delta = defenderX - attackerX;
    return Math.sign(delta) === facing && Math.abs(delta) <= range;
  }

  function resolveDamage(name, guarded) {
    const attack = getAttack(name);
    if (!attack) throw new TypeError('Unknown attack: ' + name);
    const damage = guarded ? Math.max(1, Math.round(attack.damage * 0.12)) : attack.damage;
    return {
      damage: damage,
      hitstun: guarded ? 0.055 : attack.hitstun,
      knockback: guarded ? attack.knockback * 0.14 : attack.knockback,
      meter: guarded ? 2 : attack.meter,
      guarded: Boolean(guarded)
    };
  }

  function nextCombo(previous, lastHitAt, now) {
    return now - lastHitAt <= 1350 ? previous + 1 : 1;
  }

  function canChainAttack(previousHit, comboWindow) {
    return Boolean(previousHit) && Number(comboWindow) > 0;
  }

  function getMatchWinner(playerRounds, rivalRounds) {
    if (playerRounds >= 2) return 'player';
    if (rivalRounds >= 2) return 'rival';
    return null;
  }

  function clampPosition(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function formatTimer(seconds) {
    const safe = Math.max(0, Math.ceil(Number(seconds) || 0));
    return String(Math.floor(safe / 60)).padStart(2, '0') + ':' + String(safe % 60).padStart(2, '0');
  }

  function canUseSpecial(meter) {
    return Number(meter) >= ATTACKS.special.cost;
  }

  return Object.freeze({
    attacks: ATTACKS,
    getAttack: getAttack,
    isInRange: isInRange,
    resolveDamage: resolveDamage,
    nextCombo: nextCombo,
    canChainAttack: canChainAttack,
    getMatchWinner: getMatchWinner,
    clampPosition: clampPosition,
    formatTimer: formatTimer,
    canUseSpecial: canUseSpecial
  });
});
