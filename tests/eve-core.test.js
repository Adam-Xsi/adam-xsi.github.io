const test = require('node:test');
const assert = require('node:assert/strict');
const EveCore = require('../scripts/eve-core.js');

test('recognises common greetings in English and Russian', () => {
  assert.equal(EveCore.detectIntent('Hello Eve'), 'greeting');
  assert.equal(EveCore.detectIntent('Привет!'), 'greeting');
});

test('recognises help and identity questions', () => {
  assert.equal(EveCore.detectIntent('What can you do?'), 'help');
  assert.equal(EveCore.detectIntent('Who are you?'), 'identity');
});

test('describes Eve honestly as a local prepared-response helper', () => {
  const answer = EveCore.makeReply('Are you AI?', () => 0);
  assert.equal(answer.intent, 'identity');
  assert.match(answer.text, /do not use an LLM/i);
  assert.match(answer.text, /external AI API/i);
});

test('project replies link to the actual Process Simulator repository', () => {
  const answer = EveCore.makeReply('Tell me about Process Simulator', () => 0);
  assert.equal(answer.intent, 'project');
  assert.equal(answer.links[0].url, 'https://github.com/Adam-Xsi/process-simulator');
  assert.match(answer.text, /educational model/i);
});

test('X and GitHub intents return the public destinations', () => {
  assert.equal(EveCore.makeReply('Open X', () => 0).links[0].url, 'https://x.com/AdamXMars');
  assert.equal(EveCore.makeReply('GitHub profile', () => 0).links[0].url, 'https://github.com/Adam-Xsi');
});

test('unsupported questions receive an honest offline limitation', () => {
  const answer = EveCore.makeReply('What is the weather on Mars right now?');
  assert.equal(answer.intent, 'fallback');
  assert.match(answer.text, /offline guide/i);
  assert.match(answer.text, /arbitrary questions/i);
});

test('empty input is handled without throwing', () => {
  assert.equal(EveCore.makeReply('   ').intent, 'empty');
});

test('prepared response selection is deterministic when a random source is supplied', () => {
  const first = EveCore.makeReply('hello', () => 0);
  const again = EveCore.makeReply('hello', () => 0);
  assert.equal(first.text, again.text);
  const secondVariant = EveCore.makeReply('hello', () => 0.99);
  assert.notEqual(first.text, secondVariant.text);
});

const ProcessModel = require('../scripts/process-model.js');

test('process model matches the source repository equations', () => {
  const p = { temperature: 673, pressure: 50, time: 60, gasFlow: 100 };
  const rate = 0.02 * 100 * Math.exp(-0.5 / (8.617e-5 * 673)) * Math.sqrt(50 / 100);
  const result = ProcessModel.calculate(p);
  assert.ok(Math.abs(result.etchRateNmPerSecond - rate) < 1e-14);
  assert.ok(Math.abs(result.depositedThicknessNm - rate * 0.3 * 60) < 1e-14);
});

test('process model enforces every documented parameter range', () => {
  assert.throws(() => ProcessModel.calculate({ temperature: 801, pressure: 50, time: 60, gasFlow: 100 }), /Temperature/);
  assert.throws(() => ProcessModel.calculate({ temperature: 673, pressure: 9, time: 60, gasFlow: 100 }), /Pressure/);
  assert.throws(() => ProcessModel.calculate({ temperature: 673, pressure: 50, time: 301, gasFlow: 100 }), /Process time/);
  assert.throws(() => ProcessModel.calculate({ temperature: 673, pressure: 50, time: 60, gasFlow: 301 }), /Gas flow/);
  assert.throws(() => ProcessModel.calculate({ temperature: NaN, pressure: 50, time: 60, gasFlow: 100 }), /finite number/);
});
