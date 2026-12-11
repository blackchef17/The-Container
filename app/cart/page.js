"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useStatus, dayList } from "@/lib/time";
import { SLOTS, fmtH } from "@/lib/config";
import {
  N,
  calc,
  lines,
  zoneFee,
  price,
  countPacks,
  packSubtotal,
} from "@/lib/calc";
import { TopBar, ModeTiles, Row, Receipt } from "@/components/ui";

export default function Cart() {
  const { s, set, qty, toggle, addPack, removePack, selectPack, cfg } =
    useStore();

  const st = useStatus(s.demo, cfg);
  const r = useRouter();

  useEffect(() => {
    if (st.ready && s.mode === "pre" && !st.preOpen) {
      set({ mode: "now" });
    }
  }, [st.ready, st.preOpen, s.mode]);

  const packs = s.packs || [];
  const totalItems = countPacks(packs);
  const c = calc(s, cfg);
  const pre = c.pre;
  const del = s.ful === "delivery";
  const days = dayList(st.today);

  if (!totalItems) {
    return (
      <>
        <TopBar title="Your cart" back="/menu" />
        <div className="w">
          <div className="card">
            <h2>Your cart is empty</h2>
            <p className="hint">Add something tasty first.</p>
            <Link className="btn" href="/menu">
              Browse the menu
            </Link>
          </div>
        </div>
      </>
    );
  }

  const closed = !pre && !st.nowOpen;
  const allPacksFilled =
    packs.length > 0 && packs.every((pack) => countPacks([pack]) > 0);

  const ok =
    !closed &&
    allPacksFilled &&
    (!pre || (s.days.length && s.slots.length)) &&
    (!del || zoneFee(s.zone, cfg) > 0);

  const activePack = packs.find((p) => p.id === s.activePackId) || packs[0];

  const ups = cfg.items
    .filter((i) => i.c !== "f" && i.on !== false && !activePack?.cart[i.id])
    .slice(0, 4);

  const save = Math.round((c.sub * cfg.discPct) / 100);

  return (
    <>
      <TopBar title="Your cart" back="/menu" step="Step 1 of 3 · Cart" />

      <div className="w">
        <div className="card">
          <h3>Your food packs</h3>
          <p className="hint">Each pack has its own food and subtotal.</p>

          {packs.map((pack, index) => {
            const items = lines(pack.cart, cfg);
            const subtotal = packSubtotal(pack, cfg);
            const selected = pack.id === s.activePackId;

            return (
              <div key={pack.id} className="card">
                <div className="r">
                  <b>PACK {index + 1}</b>
                  <b>{N(subtotal)}</b>
                </div>

                <button
                  className={"chip " + (selected ? "on" : "")}
                  onClick={() => selectPack(pack.id)}
                >
                  {selected ? "Currently selected" : "Select this pack"}
                </button>

                {items.length ? (
                  items.map((i) => (
                    <Row
                      key={i.id}
                      i={i}
                      small
                      packId={pack.id}
                      total={price(i, cfg) * pack.cart[i.id]}
                      qtyLine={`${pack.cart[i.id]} × ${i.n} (per ${i.pricing || "portion"})`}
                    />
                  ))
                ) : (
                  <p className="hint">
                    This pack is empty. Select it and add food from the menu.
                  </p>
                )}

                {packs.length > 1 && (
                  <button className="btn" onClick={() => removePack(pack.id)}>
                    Remove PACK {index + 1}
                  </button>
                )}
              </div>
            );
          })}

          <div className="g">
            <button className="btn b" onClick={addPack}>
              + Add another pack
            </button>
            <Link className="btn" href="/menu">
              Add or change food
            </Link>
          </div>
        </div>

        {!!ups.length && (
          <div className="ups">
            <b>
              Goes well with · PACK{" "}
              {packs.findIndex((p) => p.id === activePack?.id) + 1}
            </b>
            <div className="chips">
              {ups.map((i) => (
                <button
                  key={i.id}
                  className="chip"
                  onClick={() => qty(i.id, 1, activePack.id)}
                >
                  {i.e || "🍽️"} {i.n} +{N(price(i, cfg))}
                </button>
              ))}
            </div>
          </div>
        )}

        {!pre && st.preOpen && save > 0 && (
          <div className="nudge">
            <span style={{ fontSize: 26 }}>⭐</span>
            <p>
              Pre-order this and save <b>{N(save)}</b> on every delivery.
            </p>
            <button className="btn" onClick={() => set({ mode: "pre" })}>
              Switch
            </button>
          </div>
        )}

        <div className="card">
          <b className="sf">When do you want it?</b>
          <div style={{ height: 10 }} />
          <ModeTiles st={st} />

          {pre && (
            <>
              <div style={{ height: 14 }} />
              <p className="hint">Delivered lunch 1pm–2pm, dinner 6pm–7pm</p>
              <b>Meal</b>

              <div className="seg">
                {Object.entries(SLOTS).map(([k, v]) => (
                  <button
                    key={k}
                    className={"chip " + (s.slots.includes(k) ? "on" : "")}
                    onClick={() => toggle("slots", k)}
                  >
                    {v.e} {v.n}
                    <br />
                    <small>{v.t}</small>
                  </button>
                ))}
              </div>

              <b>Pick your days</b>
              <div className="chips" style={{ margin: "8px 0" }}>
                {[
                  [1, "1 day"],
                  [2, "2 days"],
                  [7, "1 week"],
                  [30, "1 month"],
                ].map(([n, l]) => (
                  <button
                    key={n}
                    className="chip"
                    onClick={() =>
                      set({ days: days.slice(0, n).map((d) => d.k) })
                    }
                  >
                    {l}
                  </button>
                ))}
              </div>

              <div className="dg">
                {days.map((d) => (
                  <button
                    key={d.k}
                    className={"dy " + (s.days.includes(d.k) ? "on" : "")}
                    onClick={() => toggle("days", d.k)}
                  >
                    {d.w}
                    <b>{d.n}</b>
                    {d.m}
                  </button>
                ))}
              </div>

              <p className="hint">
                {s.days.length} day(s) × {s.slots.length} meal(s) = {c.m}{" "}
                deliveries
              </p>
            </>
          )}
        </div>

        <div className="card">
          <b className="sf">How should we get it to you?</b>

          <div className="opt2">
            <button
              className={"op " + (del ? "on" : "")}
              onClick={() => set({ ful: "delivery" })}
            >
              <i>🛵</i>
              <b>Delivery</b>
              <span>Fee depends on your area</span>
            </button>

            <button
              className={"op " + (del ? "" : "on")}
              onClick={() => set({ ful: "pickup" })}
            >
              <i>🏪</i>
              <b>Pick up</b>
              <span>Free, ready when you arrive</span>
            </button>
          </div>

          {del && (
            <label className="area">
              <b>Your area in Ilorin</b>
              <select
                value={s.zone}
                onChange={(e) => set({ zone: e.target.value })}
              >
                <option value="">Choose your area</option>
                {cfg.zones.map((z) => (
                  <option key={z[0]} value={z[0]}>
                    {z[0]} · {N(z[1])}
                  </option>
                ))}
              </select>
              <small>We confirm the final delivery fee on WhatsApp.</small>
            </label>
          )}

          <div className="route">
            {del ? (
              <>
                <div className="stop">
                  <i>📦</i>The Container
                  <br />
                  Tanke
                </div>
                <div className="road">
                  <span>🛵</span>
                </div>
                <div className="stop">
                  <i>📍</i>You
                  <br />
                  address next
                </div>
              </>
            ) : (
              <div className="stop big">
                <i>📍</i>
                <span>{cfg.address}</span>
              </div>
            )}
          </div>
        </div>

        <Receipt c={c} />

        {closed && (
          <div className="note">
            🌙{" "}
            {st.paused
              ? "We are taking a short break."
              : `The kitchen is closed right now (orders ${fmtH(cfg.openH)}–${fmtH(cfg.closeH)}).`}{" "}
            Pre-order opens again at 12am if you want to book ahead.
          </div>
        )}

        <button
          className="btn b full"
          disabled={!ok}
          onClick={() => r.push("/details")}
        >
          Continue · {N(c.total)}
        </button>

        {!ok && !closed && (
          <p className="hint">
            {!allPacksFilled
              ? "Every pack needs at least one food item. Add food or remove the empty pack."
              : del && !zoneFee(s.zone, cfg)
                ? "Choose your area in Ilorin to see the delivery fee."
                : "Choose at least one meal and one day."}
          </p>
        )}
      </div>
    </>
  );
}
