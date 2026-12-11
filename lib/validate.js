import { lagosNow, getStatus } from "./lagos";
import { SLOTS } from "./config";

const bad = (m) => {
  throw Object.assign(new Error(m), { status: 400 });
};
// strips control characters and angle brackets, trims and caps length
export const clean = (v, max) => {
  if (v != null && typeof v !== "string") bad("Invalid input");
  return String(v ?? "")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F<>]/g, "")
    .trim()
    .slice(0, max);
};
const isDate = (d) => {
  if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = new Date(d + "T12:00:00Z");
  return !isNaN(t) && t.toISOString().slice(0, 10) === d;
};

// The server never trusts the browser: every field is re-checked and prices are recomputed from the database

export function cleanOrder(b, cfg) {
  const s = b?.s;
  if (!s || typeof s !== "object") bad("Invalid order");

  // Accept the old single-cart format as well as the new pack format.
  const incomingPacks = Array.isArray(s.packs)
    ? s.packs
    : [{ id: 1, cart: s.cart || {} }];

  if (!incomingPacks.length || incomingPacks.length > 20) {
    bad("Your order must have between 1 and 20 packs");
  }

  const packIds = new Set();
  let total = 0;

  const packs = incomingPacks.map((pack, index) => {
    if (
      !pack ||
      typeof pack !== "object" ||
      !Number.isInteger(pack.id) ||
      pack.id < 1
    ) {
      bad("Invalid pack");
    }

    if (packIds.has(pack.id)) bad("Duplicate pack");
    packIds.add(pack.id);

    if (
      !pack.cart ||
      typeof pack.cart !== "object" ||
      Array.isArray(pack.cart)
    ) {
      bad("Invalid pack items");
    }

    const cart = {};
    let packTotal = 0;

    for (const [id, q] of Object.entries(pack.cart)) {
      const it = cfg.items.find((i) => i.id === id);

      if (!it || it.on === false) {
        bad("An item in a pack is no longer available");
      }

      if (!Number.isInteger(q) || q < 1 || q > 50) {
        bad("Invalid quantity");
      }

      cart[id] = q;
      packTotal += q;
      total += q;
    }

    if (!packTotal)
      bad(`PACK ${index + 1} is empty. Add food or remove that pack.`);

    return { id: pack.id, cart };
  });

  if (!total || total > 100) bad("Your order is empty or too large");

  const mode = s.mode === "pre" ? "pre" : "now";
  const ful = s.ful === "pickup" ? "pickup" : "delivery";

  const name = clean(s.name, 60);
  if (name.length < 2) bad("Please enter your name");

  const phone = String(s.phone || "").replace(/[\s\-()]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) bad("Please enter a valid phone number");

  const addr = clean(s.addr, 200);
  const note = clean(s.note, 200);
  const zone = clean(s.zone, 40);

  if (ful === "delivery") {
    if (!cfg.zones.some((z) => z[0] === zone)) {
      bad("Please choose your delivery area");
    }
    if (addr.length < 6) bad("Please enter your delivery address");
  }

  const t = lagosNow();
  const st =
    process.env.DISABLE_HOURS_CHECK === "1"
      ? { preOpen: true, nowOpen: true }
      : getStatus(cfg, t);

  let slots = [];
  let days = [];

  if (mode === "pre") {
    if (!st.preOpen) bad("Pre-order is closed for today");

    slots = [...new Set(Array.isArray(s.slots) ? s.slots : [])];
    if (!slots.length || slots.length > 2 || slots.some((k) => !SLOTS[k])) {
      bad("Choose lunch and/or dinner");
    }

    days = [...new Set(Array.isArray(s.days) ? s.days : [])];
    if (!days.length || days.length > 31) bad("Choose your days");

    const mx = new Date(t.d + "T12:00:00Z");
    mx.setUTCDate(mx.getUTCDate() + 30);
    const max = mx.toISOString().slice(0, 10);

    if (days.some((d) => !isDate(d) || d < t.d || d > max)) {
      bad("Invalid pre-order day");
    }

    days.sort();
  } else if (!st.nowOpen) {
    bad(
      cfg.paused
        ? "We are taking a short break. Please try again soon."
        : "The kitchen is closed right now",
    );
  }

  return {
    packs,
    mode,
    slots,
    days,
    ful,
    zone: ful === "delivery" ? zone : "",
    name,
    phone,
    addr: ful === "delivery" ? addr : "",
    note,
  };
}

const IMG = /^\/(food\/[\w.-]{1,60}|api\/img\/[\w-]{1,30})(\?v=\d{1,15})?$/;
export function cleanCfg(b) {
  if (!b || typeof b !== "object") bad("Invalid settings");
  const num = (v, lo, hi, n) => {
    const x = Number(v);
    if (!Number.isFinite(x) || x < lo || x > hi) bad(`${n} is out of range`);
    return x;
  };
  const wa = String(b.wa || "").replace(/\D/g, "");
  if (wa.length < 10 || wa.length > 15)
    bad("WhatsApp number must include the country code, e.g. 2347036494061");
  const ids = new Set();
  const items = (Array.isArray(b.items) ? b.items : [])
    .slice(0, 60)
    .map((i) => {
      const id = String(i?.id || "");
      if (!/^[\w-]{1,30}$/.test(id) || ids.has(id))
        bad("Invalid or duplicate menu item");
      ids.add(id);
      const n = clean(i.n, 60);
      if (!n) bad("Every menu item needs a name");
      const img = String(i.img || "");
      if (img && !IMG.test(img)) bad("Invalid photo");
      return {
        id,
        c: ["f", "p", "d"].includes(i.c) ? i.c : "p",
        n,
        d: clean(i.d, 120),
        p: num(i.p ?? 0, 0, 1e6, "Item price"),
        pricing: ["portion", "plate", "item"].includes(i.pricing)
          ? i.pricing
          : "portion",
        img,
        e: clean(i.e, 8),
        on: i.on !== false,
      };
    });
  const names = new Set();
  const zones = (Array.isArray(b.zones) ? b.zones : [])
    .slice(0, 40)
    .map((z) => {
      const n = clean(z?.[0], 40);
      if (!n || names.has(n)) bad("Delivery areas need unique names");
      names.add(n);
      return [n, num(z[1], 0, 1e5, "Delivery fee")];
    });
  return {
    wa,
    phone: clean(b.phone, 30),
    address: clean(b.address, 200),
    portion: num(b.portion, 0, 1e5, "Portion price"),
    discPct: num(b.discPct, 0, 50, "Discount"),
    openH: num(b.openH, 0, 24, "Opening time"),
    closeH: num(b.closeH, 0, 24, "Closing time"),
    cutH: num(b.cutH, 0, 24, "Pre-order cut-off"),
    paused: !!b.paused,
    banner: clean(b.banner, 160),
    retentionDays: Math.round(num(b.retentionDays ?? 0, 0, 3650, "Retention")),
    zones,
    items,
  };
}
