const test = require('node:test');
const assert = require('node:assert');
const { add, parseNumber, handle } = require('../src/app');

test('add additionne deux nombres', () => {
  assert.strictEqual(add(2, 3), 5);
});

test('parseNumber convertit une chaîne en nombre', () => {
  assert.strictEqual(parseNumber('42'), 42);
});

test('parseNumber renvoie null pour une valeur invalide', () => {
  assert.strictEqual(parseNumber('abc'), null);
  assert.strictEqual(parseNumber(''), null);
});

test('/health répond 200 et ok', () => {
  const r = handle('/health');
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(r.body, { status: 'ok' });
});

test('/add?a=2&b=3 répond 5', () => {
  const r = handle('/add?a=2&b=3');
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.result, 5);
});

test('/add sans paramètres répond 400', () => {
  assert.strictEqual(handle('/add').status, 400);
});

test('route inconnue répond 404', () => {
  assert.strictEqual(handle('/nimportequoi').status, 404);
});
