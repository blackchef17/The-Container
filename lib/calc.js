import { SLOTS, TZ } from "./config";

export const N = (n) => "₦" + n.toLocaleString("en-NG");
export const price = (i, cfg) =>
  i.fixed === true ? i.p : i.c === "f" ? cfg.portion : i.p; // foods are always "per portion"
export const lines = (cart, cfg) =>
  cfg.items.filter((i) => cart[i.id] && i.on !== false);
export const count = (cart) => Object.values(cart).reduce((a, b) => a + b, 0);
export const summ = (cart, cfg) =>
  lines(cart, cfg)
    .map((i) => `${cart[i.id]} × ${i.n}`)
    .join(", ");
export const zoneFee = (z, cfg) =>
  (cfg.zones.find((x) => x[0] === z) || [0, 0])[1];
export const dl = (k) =>
  new Date(k + "T12:00:00Z").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

// The transaction: meal x deliveries, pre-order discount, delivery fee by area
export function calc(s, cfg) {
  const sub = lines(s.cart, cfg).reduce(
    (a, i) => a + price(i, cfg) * s.cart[i.id],
    0,
  );
  const pre = s.mode === "pre",
    m = pre ? s.days.length * s.slots.length : 1,
    gross = sub * m;
  const disc = pre ? Math.round((gross * cfg.discPct) / 100) : 0;
  const fee = s.ful === "delivery" ? zoneFee(s.zone, cfg) * m : 0;
  return { sub, pre, m, gross, disc, fee, total: gross - disc + fee };
}

export function invoice(s, no, c, cfg) {
  const D = "────────────────",
    del = s.ful === "delivery";
  return [
    "🧾 *THE CONTAINER · INVOICE*",
    `Order no: ${no}`,
    `Placed: ${new Date().toLocaleString("en-GB", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" })}`,
    D,
    "*CUSTOMER*",
    `Name: ${s.name}`,
    `Phone: ${s.phone}`,
    del ? `Deliver to: ${s.addr} (${s.zone}, Ilorin)` : "Pick up at the shop",
    s.note ? `Note: ${s.note}` : "",
    D,
    c.pre
      ? `⭐ *PRE-ORDER (${cfg.discPct}% OFF)*\nMeals: ${s.slots.map((k) => SLOTS[k].n + " " + SLOTS[k].t).join(", ")}\nDays (${s.days.length}): ${[...s.days].sort().map(dl).join(", ")}`
      : "*ORDER NOW*",
    D,
    `*ITEMS${c.pre ? " (per delivery)" : ""}*`,
    ...lines(s.cart, cfg).map(
      (i) =>
        `${s.cart[i.id]} × ${i.n}${i.c === "f" && i.fixed !== true ? " (portion)" : ""} — ${N(price(i, cfg) * s.cart[i.id])}`,
    ),
    D,
    `Meal subtotal: ${N(c.sub)}`,
    c.pre
      ? `× ${c.m} deliveries: ${N(c.gross)}\nPre-order discount (${cfg.discPct}%): −${N(c.disc)}`
      : "",
    del ? `Delivery fee (${s.zone}, estimate): ${N(c.fee)}` : "Pick up: free",
    `*TOTAL: ${N(c.total)}*`,
    D,
    "Payment: to be confirmed on WhatsApp. Thank you! 🙏",
  ]
    .filter((x) => x !== "")
    .join("\n");
}
