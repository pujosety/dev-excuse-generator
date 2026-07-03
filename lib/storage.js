import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const home = os.homedir();
const dir = path.join(home, '.config', 'dev-excuse-generator');
const file = path.join(dir, 'favorites.json');

async function ensureFile() {
  try {
    await fs.mkdir(dir, { recursive: true });
    try { await fs.access(file); } catch { await fs.writeFile(file, '{}'); }
  } catch { /* ignore */ }
}

export async function loadFavorites() {
  await ensureFile();
  try {
    const raw = await fs.readFile(file, 'utf8');
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed;
  } catch { return {}; }
}

export async function saveFavorite(entry) {
  const favorites = await loadFavorites();
  favorites[entry.index] = entry;
  await fs.writeFile(file, JSON.stringify(favorites, null, 2));
  return entry;
}

export async function removeFavorite(index) {
  const favorites = await loadFavorites();
  delete favorites[index];
  await fs.writeFile(file, JSON.stringify(favorites, null, 2));
}

export async function listFavorites() {
  const favorites = await loadFavorites();
  return Object.values(favorites);
}
