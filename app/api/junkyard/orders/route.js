import { db } from '@/lib/db';
import { lagosNow } from '@/lib/lagos';
import { guard, json, readJson, needOrigin, audit, httpErr } from '@/lib/security';
import { requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
const STATUS = ['new', 'confirmed', 'cooking', 'ready', 'delivered', 'cancelled'];

export const GET = guard(async (req) => {
  await requireAdmin(req);
  const u = new URL(req.url), all = u.searchParams.get('status') === 'all', page = Math.min(200, Math.max(1, parseInt(u.searchParams.get('page')) || 1));
  const c = (await db()).collection('orders'), q = all ? {} : { status: { $nin: ['delivered', 'cancelled'] } };
  const orders = await c.find(q, { projection: { _id: 0 } }).sort({ at: -1 }).skip((page - 1) * 50).limit(50).toArray();
  const total = await c.countDocuments(q), start = new Date(lagosNow().d + 'T00:00:00+01:00');
  const td = await c.aggregate([{ $match: { at: { $gte: start }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, n: { $sum: 1 }, sales: { $sum: '$c.total' } } }]).toArray();
  return json({ orders, total, page, stats: { today: td[0]?.n || 0, sales: td[0]?.sales || 0, new: await c.countDocuments({ status: 'new' }) } });
});
export const PATCH = guard(async (req) => {
  needOrigin(req); await requireAdmin(req);
  const b = await readJson(req, 1000), set = {};
  if (typeof b.no !== 'string' || !/^TC-[A-Z0-9]{6}$/.test(b.no)) throw httpErr(400, 'Invalid order');
  if (b.status !== undefined) { if (!STATUS.includes(b.status)) throw httpErr(400, 'Invalid status'); set.status = b.status; }
  if (b.paid !== undefined) set.paid = b.paid === true;
  if (!Object.keys(set).length) throw httpErr(400, 'Nothing to update');
  const r = await (await db()).collection('orders').updateOne({ no: b.no }, { $set: set });
  if (!r.matchedCount) throw httpErr(404, 'Order not found');
  await audit(req, 'order_updated', `${b.no} ${JSON.stringify(set)}`);
  return json({ ok: true });
});
