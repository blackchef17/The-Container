import { db } from '@/lib/db';
import { getCfg } from '@/lib/cfg';
import { guard, json, readJson, needOrigin, audit, httpErr } from '@/lib/security';
import { requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
const DONE = { status: { $in: ['delivered', 'cancelled'] } };

// Storage meter: how full the database is, how many orders fit in the space left, and automatic clean-up
export const GET = guard(async (req) => {
  await requireAdmin(req);
  const d = await db(), cfg = await getCfg(), o = d.collection('orders');
  let purged = 0;
  if (cfg.retentionDays > 0) {
    purged = (await o.deleteMany({ ...DONE, at: { $lt: new Date(Date.now() - cfg.retentionDays * 864e5) } })).deletedCount;
    if (purged) await audit(req, 'auto_purge', `${purged} orders`);
  }
  const st = await d.command({ dbStats: 1 }), limitMB = Number(process.env.MONGO_STORAGE_LIMIT_MB) || 512;
  const usedMB = (st.dataSize + st.indexSize) / 1048576, orders = await o.estimatedDocumentCount();
  let avgKB = 1.5; try { const cs = await d.command({ collStats: 'orders' }); if (orders > 20 && cs.avgObjSize) avgKB = (cs.avgObjSize + 200) / 1024; } catch {}
  const oldest = await o.find({}, { projection: { at: 1 } }).sort({ at: 1 }).limit(1).toArray();
  return json({ usedMB: +usedMB.toFixed(2), limitMB, pct: +((usedMB / limitMB) * 100).toFixed(1), orders, images: await d.collection('images').estimatedDocumentCount(),
    roomForOrders: Math.max(0, Math.floor(((limitMB - usedMB) * 1024) / avgKB)), oldest: oldest[0]?.at || null, retentionDays: cfg.retentionDays, purged });
});
export const POST = guard(async (req) => {
  needOrigin(req); await requireAdmin(req);
  const b = await readJson(req, 500), days = Math.round(Number(b.days));
  if (b.action !== 'purge' || !Number.isFinite(days) || days < 30 || days > 3650) throw httpErr(400, 'Choose 30 days or more');
  const r = await (await db()).collection('orders').deleteMany({ ...DONE, at: { $lt: new Date(Date.now() - days * 864e5) } });
  await audit(req, 'manual_purge', `older than ${days}d: ${r.deletedCount}`);
  return json({ deleted: r.deletedCount });
});
