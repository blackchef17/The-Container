import { db } from '@/lib/db';
import { guard, audit } from '@/lib/security';
import { requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
// CSV cells starting with = + - @ can run as formulas in Excel, so they are neutralised
const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };

export const GET = guard(async (req) => {
  await requireAdmin(req);
  const rows = await (await db()).collection('orders').find({}, { projection: { _id: 0 } }).sort({ at: -1 }).limit(50000).toArray();
  const head = ['Order', 'Date', 'Name', 'Phone', 'Type', 'Delivery', 'Area', 'Address', 'Items', 'Subtotal', 'Discount', 'Delivery fee', 'Total', 'Status', 'Paid'];
  const csv = [head, ...rows.map((o) => [o.no, new Date(o.at).toISOString(), o.name, o.phone, o.mode, o.ful, o.zone, o.addr, o.items.map((i) => `${i.q}x ${i.n}`).join('; '), o.c.gross, o.c.disc, o.c.fee, o.c.total, o.status, o.paid ? 'yes' : 'no'])].map((r) => r.map(cell).join(',')).join('\n');
  await audit(req, 'export_csv', `${rows.length} orders`);
  return new Response('\uFEFF' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="orders.csv"', 'Cache-Control': 'no-store' } });
});
