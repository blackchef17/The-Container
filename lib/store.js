"use client";
import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const firstPack = () => ({ id: 1, cart: {} });

const init = {
  packs: [firstPack()],
  activePackId: 1,
  mode: "now",
  slots: ["lunch"],
  days: [],
  ful: "delivery",
  zone: "",
  name: "",
  phone: "",
  addr: "",
  note: "",
  demo: false,
  orderNo: "",
  waUrl: "",
  opened: false,
};

const KEEP = [
  "packs",
  "activePackId",
  "mode",
  "slots",
  "days",
  "ful",
  "zone",
  "name",
  "phone",
  "addr",
  "note",
  "orderNo",
  "waUrl",
  "opened",
];

export function StoreProvider({ cfg, children }) {
  const [s, setS] = useState(init);
  const [last, setLast] = useState(null);
  const [hydrated, setH] = useState(false);

  useEffect(() => {
    let l = null;
    let ses = null;

    try {
      l = JSON.parse(localStorage.getItem("tc_last") || "null");
      ses = JSON.parse(sessionStorage.getItem("tc_session") || "null");
    } catch {}

    setLast(l);

    // Keep existing customers' old cart when upgrading to packs.
    let packs =
      Array.isArray(ses?.packs) && ses.packs.length
        ? ses.packs
        : [{ id: 1, cart: ses?.cart || {} }];

    packs = packs.map((p, index) => ({
      id: Number.isInteger(p.id) ? p.id : index + 1,
      cart:
        p.cart && typeof p.cart === "object" && !Array.isArray(p.cart)
          ? p.cart
          : {},
    }));

    const activePackId = packs.some((p) => p.id === ses?.activePackId)
      ? ses.activePackId
      : packs[0].id;

    setS((p) => ({
      ...p,
      ...(l
        ? {
            name: l.name || "",
            phone: l.phone || "",
            addr: l.addr || "",
            zone: l.zone || "",
          }
        : {}),
      ...(ses || {}),
      packs,
      activePackId,
    }));

    setH(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    try {
      sessionStorage.setItem(
        "tc_session",
        JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, s[k]]))),
      );
    } catch {}
  }, [s, hydrated]);

  const set = (patch) =>
    setS((p) => ({
      ...p,
      ...(typeof patch === "function" ? patch(p) : patch),
    }));

  // Add or remove food from a particular pack.
  const qty = (id, d, packId) =>
    set((p) => {
      const targetId = packId ?? p.activePackId;

      return {
        packs: p.packs.map((pack) => {
          if (pack.id !== targetId) return pack;

          const n = (pack.cart[id] || 0) + d;
          const cart = { ...pack.cart };

          if (n > 0) cart[id] = n;
          else delete cart[id];

          return { ...pack, cart };
        }),
      };
    });

  // Create a new numbered pack and select it.
  const addPack = () =>
    set((p) => {
      const id = Math.max(0, ...p.packs.map((pack) => pack.id)) + 1;

      return {
        packs: [...p.packs, { id, cart: {} }],
        activePackId: id,
      };
    });

  // Remove a pack. The customer must always have at least one pack.
  const removePack = (id) =>
    set((p) => {
      if (p.packs.length <= 1) {
        return {
          packs: [{ id: 1, cart: {} }],
          activePackId: 1,
        };
      }

      const packs = p.packs.filter((pack) => pack.id !== id);

      return {
        packs,
        activePackId: p.activePackId === id ? packs[0].id : p.activePackId,
      };
    });

  const selectPack = (id) => set({ activePackId: id });

  const toggle = (key, v) =>
    set((p) => ({
      [key]: p[key].includes(v)
        ? p[key].filter((x) => x !== v)
        : [...p[key], v],
    }));

  const saveLast = () => {
    const combinedCart = {};

    for (const pack of s.packs) {
      for (const [id, q] of Object.entries(pack.cart)) {
        combinedCart[id] = (combinedCart[id] || 0) + q;
      }
    }

    const l = {
      cart: combinedCart,
      packs: s.packs,
      name: s.name,
      phone: s.phone,
      addr: s.addr,
      zone: s.zone,
    };

    try {
      localStorage.setItem("tc_last", JSON.stringify(l));
    } catch {}

    setLast(l);
  };

  const reset = () =>
    set({
      packs: [firstPack()],
      activePackId: 1,
      days: [],
      mode: "now",
      orderNo: "",
      waUrl: "",
      opened: false,
    });

  return (
    <Ctx.Provider
      value={{
        s,
        set,
        qty,
        toggle,
        addPack,
        removePack,
        selectPack,
        last,
        saveLast,
        reset,
        hydrated,
        cfg,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
