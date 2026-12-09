import crypto from 'crypto';
import { db, dbError } from '@/lib/db';
import { getCfg } from '@/lib/cfg';
import { cleanOrder } from '@/lib/validate';
import { calc, lines, price, invoice } from '@/lib/calc';
import { guard, json, readJson, needOrigin, limit } from '@/lib/security';
export const dynamic = 'force-dynamic';

const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // no look-alike characters
const newNo = () => 'TC-' + Array.from({ length: 6 }, () => AL[crypto.randomInt(AL.length)]).join('');

// Public endpoint. Validates everything, recomputes the price on the server, builds the WhatsApp invoice,
// and records the order. If the database is down or full the customer can STILL order via WhatsApp.
export const POST = guard(async (req) => {
  needOrigin(req);
  await limit(req, 'order-min', 3, 60);
  await limit(req, 'order-hr', 15, 3600);
  const cfg = await getCfg(), s = cleanOrder(await readJson(req, 10000), cfg), c = calc(s, cfg), no = newNo();
  const text = invoice(s, no, c, cfg);
  let saved = true;
  try {
    await (await db()).collection('orders').insertOne({ no, at: new Date(), name: s.name, phone: s.phone, addr: s.addr, note: s.note, ful: s.ful, zone: s.zone, mode: c.pre ? 'pre' : 'now', slots: s.slots, days: s.days, items: lines(s.cart, cfg).map((i) => ({ n: i.n, q: s.cart[i.id], p: price(i, cfg) })), c, status: 'new', paid: false });
  } catch (e) { dbError(e); saved = false; console.error('ORDER NOT SAVED (still sent via WhatsApp):', e.message); }
  return json({ ok: true, no, text, saved });
});
