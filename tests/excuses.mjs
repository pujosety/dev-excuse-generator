import assert from 'node:assert/strict';
import { test } from 'node:test';
import { random, all, categories } from '../lib/excuses.js';

test('random() returns required fields', () => {
  const result = random();
  assert.ok(result.text && typeof result.text === 'string');
  assert.ok(Number.isInteger(result.index));
  assert.ok(Number.isInteger(result.total));
});

test('randomizer produces variety', () => {
  const texts = new Set();
  for (let i = 0; i < 300; i++) texts.add(random().text);
  assert.ok(texts.size > 1, 'Expected multiple unique excuses');
});

test('random() throws for unknown category', () => {
  assert.throws(() => random(['non_existing_12345']), /No excuses match/);
});

test('random() filters by single and multiple categories', () => {
  assert.ok(random(['backend']).text);
  assert.ok(random(['backend', 'db']).text);
});

test('all() returns a large array of excuses', () => {
  const list = all();
  assert.ok(list.length >= 150, 'Expected large excuse set');
  assert.strictEqual(list[0].index, 1);
});

test('all() has categories for every excuse', () => {
  for (const e of all()) {
    assert.ok(Array.isArray(e.categories));
    assert.ok(e.categories.length > 0);
  }
});

test('categories() includes expected categories', () => {
  const cats = categories();
  for (const c of ['backend', 'frontend', 'devops', 'ai', 'db', 'mobile']) {
    assert.ok(cats.includes(c), 'Missing category: ' + c);
  }
});
