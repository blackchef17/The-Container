"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { countPacks } from "@/lib/calc";
import { TopBar } from "@/components/ui";

export default function Details() {
  const { s, set, hydrated, cfg } = useStore(),
    r = useRouter(),
    [err, setErr] = useState("");
  useEffect(() => {
    if (hydrated && !countPacks(s.packs)) r.replace("/menu");
  }, [hydrated, s.packs]);
  const del = s.ful === "delivery";
  const next = () => {
    const p = s.phone.replace(/\D/g, "");
    const e =
      s.name.trim().length < 2
        ? "Please enter your name."
        : p.length < 10
          ? "Please enter a valid phone number."
          : del && s.addr.trim().length < 6
            ? "Please enter your full address or delivery location."
            : "";
    setErr(e);
    if (!e) r.push("/review");
  };
  return (
    <>
      <TopBar title="Your details" back="/cart" step="Step 2 of 3 · Details" />
      <div className="w">
        <div className="card">
          <label>
            Full name
            <input
              value={s.name}
              onChange={(e) => set({ name: e.target.value })}
              autoComplete="name"
              placeholder="e.g. Ada Okafor"
            />
          </label>
          <label>
            Phone number
            <input
              value={s.phone}
              onChange={(e) => set({ phone: e.target.value })}
              inputMode="tel"
              autoComplete="tel"
              placeholder="e.g. 0803 000 0000"
            />
          </label>
          {del ? (
            <label>
              Full address or delivery location ({s.zone || "Ilorin"})
              <textarea
                rows={3}
                value={s.addr}
                onChange={(e) => set({ addr: e.target.value })}
                placeholder="House number, street, landmark"
              />
            </label>
          ) : (
            <p className="hint">Pick up: {cfg.address}.</p>
          )}
          <label>
            Note for the kitchen (optional)
            <input
              value={s.note}
              onChange={(e) => set({ note: e.target.value })}
              placeholder="Less pepper, extra sauce..."
            />
          </label>
          {err && <div className="err">{err}</div>}
        </div>
        <div className="gap">
          <button className="btn b full" onClick={next}>
            Review order
          </button>
          <button
            className="btn full"
            style={{ background: "var(--card)" }}
            onClick={() => r.push("/cart")}
          >
            ← Back to cart
          </button>
        </div>
      </div>
    </>
  );
}
