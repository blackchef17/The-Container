"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import {
  N,
  calc,
  countPacks,
  lines,
  dl,
  price,
  packSubtotal,
} from "@/lib/calc";
import { SLOTS } from "@/lib/config";
import { TopBar, Receipt } from "@/components/ui";

export default function Review() {
  const { s, set, saveLast, hydrated, cfg } = useStore();
  const rt = useRouter();
  const c = calc(s, cfg);
  const del = s.ful === "delivery";

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (hydrated && !countPacks(s.packs)) rt.replace("/menu");
  }, [hydrated, s.packs]);

  const send = async () => {
    if (busy) return;

    setBusy(true);
    setErr("");

    try {
      const { packs, mode, slots, days, ful, zone, name, phone, addr, note } =
        s;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          s: {
            packs,
            mode,
            slots,
            days,
            ful,
            zone,
            name,
            phone,
            addr,
            note,
          },
        }),
      });

      const j = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          j.error || "Could not place your order. Please try again.",
        );
      }

      saveLast();

      set({
        orderNo: j.no,
        waUrl: `https://wa.me/${cfg.wa}?text=${encodeURIComponent(j.text)}`,
        opened: false,
      });

      rt.push("/done");
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };

  return (
    <>
      <TopBar title="Review" back="/details" step="Step 3 of 3 · Confirm" />

      <div className="w">
        <div className="card inv">
          <h2>Invoice</h2>

          <div className="r">
            <span className="k">Name</span>
            <b>{s.name}</b>
          </div>

          <div className="r">
            <span className="k">Phone</span>
            <b>{s.phone}</b>
          </div>

          <div className="r">
            <span className="k">{del ? "Deliver to" : "Pick up"}</span>
            <b style={{ textAlign: "right" }}>
              {del ? `${s.addr} (${s.zone})` : "At the shop"}
            </b>
          </div>

          {c.pre && (
            <>
              <hr />
              <div className="r">
                <span className="k">⭐ Pre-order</span>
                <b>
                  {s.slots
                    .map((k) => `${SLOTS[k].e} ${SLOTS[k].n} ${SLOTS[k].t}`)
                    .join(", ")}
                </b>
              </div>

              <div className="r">
                <span className="k">Days ({s.days.length})</span>
                <b style={{ textAlign: "right" }}>
                  {[...s.days].sort().map(dl).join(", ")}
                </b>
              </div>
            </>
          )}

          <hr />

          {s.packs.map((pack, index) => {
            const items = lines(pack.cart, cfg);
            const subtotal = packSubtotal(pack, cfg);

            return (
              <div key={pack.id}>
                <h3>PACK {index + 1}</h3>

                {items.map((i) => (
                  <div className="r" key={i.id}>
                    <span>
                      {pack.cart[i.id]} × {i.n} (per {i.pricing || "portion"})
                    </span>
                    <b>{N(price(i, cfg) * pack.cart[i.id])}</b>
                  </div>
                ))}

                <div className="r">
                  <b>Pack subtotal</b>
                  <b>{N(subtotal)}</b>
                </div>

                <hr />
              </div>
            );
          })}

          <div className="r">
            <b>Combined meal subtotal</b>
            <b>{N(c.sub)}</b>
          </div>
        </div>

        <Receipt c={c} />

        {err && <div className="err">{err}</div>}

        <div className="gap">
          <button className="btn b full" disabled={busy} onClick={send}>
            {busy ? "Placing your order…" : "Place order on WhatsApp"}
          </button>

          <button
            className="btn full"
            style={{ background: "var(--card)" }}
            onClick={() => rt.push("/details")}
          >
            ← Back
          </button>
        </div>
      </div>
    </>
  );
}
