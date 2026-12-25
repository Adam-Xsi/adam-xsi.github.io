const test = require('node:test');
const assert = require('node:assert/strict');
const { __test } = require('../api/chat.js');

test('safeCalculate respects operator precedence and scientific functions', () => {
  assert.equal(__test.safeCalculate('2 + 3 * 4'), 14);
  assert.equal(__test.safeCalculate('sqrt(81) + log(100)'), 11);
  assert.equal(__test.safeCalculate('-2^2'), -4);
  assert.equal(__test.safeCalculate('2^3^2'), 512);
});

test('safeCalculate rejects unsupported syntax and non-finite results', () => {
  assert.throws(() => __test.safeCalculate('process.exit()'));
  assert.throws(() => __test.safeCalculate('1/0'));
});

test('unit conversion handles length, pressure, and temperature', () => {
  assert.equal(__test.convertUnits({ value: 1, from: 'km', to: 'm' }).result, 1000);
  assert.equal(__test.convertUnits({ value: 1, from: 'bar', to: 'Pa' }).result, 100000);
  assert.equal(__test.convertUnits({ value: 0, from: 'C', to: 'K' }).result, 273.15);
  assert.equal(__test.convertUnits({ value: 1, from: 'kilometer', to: 'meter' }).result, 1000);
});

test('unit conversion rejects incompatible units and below-absolute-zero values', () => {
  assert.throws(() => __test.convertUnits({ value: 1, from: 'kg', to: 'm' }));
  assert.throws(() => __test.convertUnits({ value: -300, from: 'C', to: 'K' }));
});

test('process model matches the graph equations and enforces slider limits', () => {
  const result = __test.simulateProcess({ temperature_k: 673, pressure_pa: 50, process_time_s: 60, gas_flow_sccm: 100 });
  assert.equal(result.model, 'website-preview-1.0');
  assert.ok(result.etch_rate_nm_s > 0);
  assert.equal(result.deposited_thickness_nm, result.etch_rate_nm_s * 0.3 * 60);
  assert.throws(() => __test.simulateProcess({ temperature_k: 900, pressure_pa: 50, process_time_s: 60, gas_flow_sccm: 100 }));
});


test('unit conversion preserves SI prefix and bit/byte case distinctions', () => {
  assert.equal(__test.convertUnits({ value: 1, from: 'mPa', to: 'Pa' }).result, 0.001);
  assert.equal(__test.convertUnits({ value: 1, from: 'MPa', to: 'Pa' }).result, 1000000);
  assert.equal(__test.convertUnits({ value: 1, from: 'mJ', to: 'J' }).result, 0.001);
  assert.equal(__test.convertUnits({ value: 1, from: 'MJ', to: 'J' }).result, 1000000);
  assert.equal(__test.convertUnits({ value: 1, from: 'mW', to: 'W' }).result, 0.001);
  assert.equal(__test.convertUnits({ value: 1, from: 'MW', to: 'W' }).result, 1000000);
  assert.equal(__test.convertUnits({ value: 1, from: 'Mb', to: 'bit' }).result, 1000000);
  assert.equal(__test.convertUnits({ value: 1, from: 'MB', to: 'bit' }).result, 8000000);
  assert.throws(() => __test.convertUnits({ value: 1, from: 'mb', to: 'bit' }));
  // Avoid silently interpreting concentration symbols as length units.
  assert.throws(() => __test.convertUnits({ value: 1, from: 'mM', to: 'mm' }), /ambiguous or unsupported/);
  assert.throws(() => __test.convertUnits({ value: 1, from: 'µM', to: 'um' }), /ambiguous or unsupported/);
});


test('message preparation preserves the newest prompt when old tab history reaches the context budget', () => {
  const messages = [
    { role: 'user', content: 'a'.repeat(3000) },
    { role: 'assistant', content: 'b'.repeat(3000) },
    { role: 'user', content: 'c'.repeat(3000) },
    { role: 'assistant', content: 'd'.repeat(3000) },
    { role: 'user', content: 'latest question' }
  ];
  const result = __test.prepareMessages({ body: { messages } });
  assert.equal(result[result.length - 1].content, 'latest question');
  assert.ok(result.reduce((sum, item) => sum + item.content.length, 0) <= 12000);
});

test('message preparation rejects a single overlong message', () => {
  assert.throws(() => __test.prepareMessages({ body: { messages: [{ role: 'user', content: 'x'.repeat(3001) }] } }), /3000 characters or fewer/);
});
