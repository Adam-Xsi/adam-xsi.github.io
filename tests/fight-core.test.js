const test = require('node:test');
const assert = require('node:assert/strict');
const FightCore = require('../scripts/fight-core.js');

test('attack definitions expose distinct range and recovery trade-offs', () => {
  const light = FightCore.getAttack('light');
  const heavy = FightCore.getAttack('heavy');
  const kick = FightCore.getAttack('kick');
  assert.ok(light.damage < heavy.damage);
  assert.ok(kick.range > light.range);
  assert.ok(heavy.recovery > light.recovery);
});

test('unknown attacks are rejected safely', () => {
  assert.equal(FightCore.getAttack('teleport'), null);
  assert.throws(() => FightCore.resolveDamage('teleport', false), /Unknown attack/);
});

test('hit detection respects facing direction and range', () => {
  assert.equal(FightCore.isInRange(100, 180, 1, 100), true);
  assert.equal(FightCore.isInRange(100, 201, 1, 100), false);
  assert.equal(FightCore.isInRange(180, 100, 1, 100), false);
  assert.equal(FightCore.isInRange(180, 100, -1, 100), true);
});

test('guard converts a full hit to controlled chip damage', () => {
  const clean = FightCore.resolveDamage('heavy', false);
  const guarded = FightCore.resolveDamage('heavy', true);
  assert.equal(clean.damage, 13);
  assert.equal(guarded.damage, 2);
  assert.ok(guarded.damage < clean.damage);
  assert.ok(guarded.hitstun < clean.hitstun);
  assert.equal(guarded.guarded, true);
});

test('combo count chains hits only inside the timing window', () => {
  assert.equal(FightCore.nextCombo(2, 1000, 2200), 3);
  assert.equal(FightCore.nextCombo(4, 1000, 2400), 1);
});

test('clean hits open a chain window but a miss or expired window cannot chain', () => {
  assert.equal(FightCore.canChainAttack(true, 0.25), true);
  assert.equal(FightCore.canChainAttack(true, 0), false);
  assert.equal(FightCore.canChainAttack(false, 0.25), false);
});

test('best-of-three match stops after either fighter wins twice', () => {
  assert.equal(FightCore.getMatchWinner(2, 0), 'player');
  assert.equal(FightCore.getMatchWinner(1, 2), 'rival');
  assert.equal(FightCore.getMatchWinner(1, 1), null);
});

test('arena position is clamped and timer formatting is stable', () => {
  assert.equal(FightCore.clampPosition(-20, 80, 880), 80);
  assert.equal(FightCore.clampPosition(900, 80, 880), 880);
  assert.equal(FightCore.formatTimer(60), '01:00');
  assert.equal(FightCore.formatTimer(9.1), '00:10');
  assert.equal(FightCore.formatTimer(-1), '00:00');
});

test('Overdrive is unavailable until enough meter is charged', () => {
  assert.equal(FightCore.canUseSpecial(54), false);
  assert.equal(FightCore.canUseSpecial(55), true);
  assert.equal(FightCore.getAttack('special').damage, 24);
});
