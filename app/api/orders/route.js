import crypto from "crypto";
import { db, dbError } from "@/lib/db";
import { getCfg } from "@/lib/cfg";
import { cleanOrder } from "@/lib/validate";
import { calc, lines, price, invoice, packSubtotal } from "@/lib/calc";
import { guard, json, readJson, needOrigin, limit } from "@/lib/security";
export const dynamic = "force-dynamic";

const AL = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alike characters
const newNo = () =>
  "TC-" +
  Array.from({ length: 6 }, () => AL[crypto.randomInt(AL.length)]).join("");

// Public endpoint. Validates everything, recomputes the price on the server, builds the WhatsApp invoice,
// and records the order. If the database is down or full the customer can STILL order via WhatsApp.
export const POST = guard(async (req) => {
  needOrigin(req);
  await limit(req, "order-min", 3, 60);
  await limit(req, "order-hr", 15, 3600);
  const cfg = await getCfg(),
    s = cleanOrder(await readJson(req, 10000), cfg),
    c = calc(s, cfg),
    no = newNo();
  const text = invoice(s, no, c, cfg);
  let saved = true;
  try {
    const packs = s.packs.map((pack, index) => ({
      pack: index + 1,
      subtotal: packSubtotal(pack, cfg),
      items: lines(pack.cart, cfg).map((i) => ({
        id: i.id,
        n: i.n,
        q: pack.cart[i.id],
        p: price(i, cfg),
        pricing: i.pricing || "portion",
      })),
    }));

    const items = packs.flatMap((pack) =>
      pack.items.map((item) => ({
        ...item,
        pack: pack.pack,
      })),
    );

    await (await db()).collection("orders").insertOne({
      no,
      at: new Date(),
      name: s.name,
      phone: s.phone,
      addr: s.addr,
      note: s.note,
      ful: s.ful,
      zone: s.zone,
      mode: c.pre ? "pre" : "now",
      slots: s.slots,
      days: s.days,
      packs,
      items,
      c,
      status: "new",
      paid: false,
    });
  } catch (e) {
    dbError(e);
    saved = false;
    console.error("ORDER NOT SAVED (still sent via WhatsApp):", e.message);
  }
  return json({ ok: true, no, text, saved });
});
