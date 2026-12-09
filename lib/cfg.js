import { db, dbError } from './db';
import { DEFAULT_CFG } from './config';
let cache = { at: 0, v: null };   // 10s cache so the database is not hit on every page view
// If the database is down or full, the website still works with the defaults / last known settings.
export async function getCfg(fresh = false) {
  if (!fresh && cache.v && Date.now() - cache.at < 10000) return cache.v;
  try { const s = await (await db()).collection('config').findOne({ _id: 'cfg' }); const { _id, ...rest } = s || {}; if (rest.zones) rest.zones = rest.zones.map((z) => [z.n, z.f]); cache = { at: Date.now(), v: { ...DEFAULT_CFG, ...rest } }; }
  catch (e) { dbError(e); if (!cache.v) cache = { at: Date.now() - 5000, v: DEFAULT_CFG }; }
  return cache.v;
}
export async function saveCfg(cfg) {
  await (await db()).collection('config').replaceOne({ _id: 'cfg' }, { _id: 'cfg', ...cfg, zones: cfg.zones.map(([n, f]) => ({ n, f })) }, { upsert: true });   // stored as objects (no nested arrays)
  cache = { at: Date.now(), v: { ...DEFAULT_CFG, ...cfg } };
}
