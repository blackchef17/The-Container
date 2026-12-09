import { db } from '@/lib/db';
import { guard, json, readJson, needOrigin, limit, httpErr } from '@/lib/security';
export const dynamic = 'force-dynamic';

// Needs BOTH the order number and the last 4 digits of the phone, so order numbers cannot be guessed or enumerated
export const POST = guard(async (req) => {
  needOrigin(req);
  await limit(req, 'track', 20, 600);
  const b = await readJson(req, 500);
  const no = typeof b.no === 'string' ? b.no.trim().toUpperCase().slice(0, 16) : '';
  const l4 = typeof b.last4 === 'string' ? b.last4.replace(/\D/g, '').slice(-4) : '';
  if (!/^TC-[A-Z0-9]{6}$/.test(no) || l4.length !== 4) throw httpErr(404, 'Order not found');
  const o = await (await db()).collection('orders').findOne({ no }, { projection: { _id: 0, status: 1, ful: 1, mode: 1, paid: 1, phone: 1 } });
  if (!o || !String(o.phone).endsWith(l4)) throw httpErr(404, 'Order not found');
  return json({ status: o.status, ful: o.ful, mode: o.mode, paid: !!o.paid });
});
