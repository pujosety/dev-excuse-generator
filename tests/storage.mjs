import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { loadFavorites, saveFavorite, removeFavorite, listFavorites } from '../lib/storage.js';

const dir = path.join(os.homedir(), '.config', 'dev-excuse-generator');

test('storage loads empty favorites on first run', async () => {
  try { await fs.rm(dir, { recursive: true, force: true }); } catch { /* ignore */ }
  const favorites = await loadFavorites();
  assert.deepStrictEqual(favorites, {});
});

test('storage saves and loads favorites', async () => {
  await saveFavorite({ index: 1, text: 'Test excuse' });
  const favorites = await loadFavorites();
  assert.ok(favorites['1']);
  assert.strictEqual(favorites['1'].text, 'Test excuse');
});

test('storage lists favorites', async () => {
  await saveFavorite({ index: 1, text: 'Test' });
  const favs = await listFavorites();
  assert.strictEqual(favs.length, 1);
  assert.strictEqual(favs[0].index, 1);
});

test('storage removes favorites', async () => {
  await saveFavorite({ index: 1, text: 'Test' });
  await removeFavorite(1);
  const favs = await listFavorites();
  assert.strictEqual(favs.length, 0);
});
