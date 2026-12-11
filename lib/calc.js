import { SLOTS, TZ } from "./config";

export const N = (n) => "₦" + Number(n || 0).toLocaleString("en-NG");

export const price = (i, cfg) => (i.pricing === "portion" ? cfg.portion : i.p);

export const lines = (cart = {}, cfg) =>
  cfg.items.filter((i) => cart?.[i.id] && i.on !== false);

export const count = (cart = {}) =>
  Object.values(cart || {}).reduce((a, b) => a + b, 0);

export const countPacks = (packs = []) =>
  packs.reduce((total, pack) => total + count(pack.cart), 0);

export const combinedCart = (packs = []) => {
  const cart = {};

  for (const pack of packs) {
    for (const [id, quantity] of Object.entries(pack.cart || {})) {
      cart[id] = (cart[id] || 0) + quantity;
    }
  }

  return cart;
};

export const summ = (cart = {}, cfg) =>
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

// Calculate the subtotal for one pack.
export const packSubtotal = (pack, cfg) =>
  lines(pack.cart, cfg).reduce(
    (total, i) => total + price(i, cfg) * pack.cart[i.id],
    0,
  );

// Calculate the combined order, including all packs.
export function calc(s, cfg) {
  const packs = s.packs?.length ? s.packs : [{ id: 1, cart: s.cart || {} }];

  const packTotals = packs.map((pack) => ({
    id: pack.id,
    sub: packSubtotal(pack, cfg),
  }));

  const sub = packTotals.reduce((total, pack) => total + pack.sub, 0);

  const pre = s.mode === "pre";
  const m = pre ? s.days.length * s.slots.length : 1;
  const gross = sub * m;
  const disc = pre ? Math.round((gross * cfg.discPct) / 100) : 0;
  const fee = s.ful === "delivery" ? zoneFee(s.zone, cfg) * m : 0;

  return {
    sub,
    packTotals,
    pre,
    m,
    gross,
    disc,
    fee,
    total: gross - disc + fee,
  };
}

export function invoice(s, no, c, cfg) {
  const D = "────────────────";
  const del = s.ful === "delivery";

  const packs = s.packs?.length ? s.packs : [{ id: 1, cart: s.cart || {} }];

  const packLines = packs.flatMap((pack, index) => {
    const items = lines(pack.cart, cfg);

    if (!items.length) return [];

    const subtotal = packSubtotal(pack, cfg);

    return [
      `*PACK ${index + 1}*`,
      ...items.map(
        (i) =>
          `${pack.cart[i.id]} × ${i.n} (per ${i.pricing || "portion"}) — ${N(price(i, cfg) * pack.cart[i.id])}`,
      ),
      `Pack subtotal: ${N(subtotal)}`,
      "",
    ];
  });

  return [
    "🧾 *THE CONTAINER · INVOICE*",
    `Order no: ${no}`,
    `Placed: ${new Date().toLocaleString("en-GB", {
      timeZone: TZ,
      dateStyle: "medium",
      timeStyle: "short",
    })}`,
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
    ...packLines,
    D,
    `Combined meal subtotal: ${N(c.sub)}`,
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
