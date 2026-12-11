"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useStatus, dayList } from "@/lib/time";
import { N } from "@/lib/calc";
import { SLOTS, fmtH } from "@/lib/config";
import {
  Logo,
  CallBtn,
  Floats,
  Orb,
  Stat,
  Welcome,
  Footer,
  Banner,
} from "@/components/ui";

export default function Home() {
  const { s, set, toggle, cfg } = useStore();
  const st = useStatus(s.demo, cfg);
  const r = useRouter();
  const [showPre, setShowPre] = useState(false);

  const o = st.preOpen;
  const days = dayList(st.today);

  const orderNow = () => {
    set({ mode: "now" });
    r.push("/menu");
  };

  const startPreOrder = () => {
    set((p) => ({
      mode: "pre",
      days: p.days.length ? p.days : days.length ? [days[0].k] : [],
    }));
    setShowPre(true);
  };

  const continuePreOrder = () => {
    if (!s.days.length || !s.slots.length) return;
    setShowPre(false);
    r.push("/menu");
  };

  const tick = `PRE-ORDER AND SAVE ${cfg.discPct}% ✦ LUNCH 1–2PM ✦ DINNER 6–7PM ✦ ORDER NOW TILL ${fmtH(cfg.closeH).toUpperCase()} ✦ `;

  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cfg.address)}`;

  return (
    <div className="hm">
      <Floats />

      <div className="w">
        <div className="bar">
          <Logo />
          <CallBtn />
        </div>

        <Banner />

        <div className="hero">
          <Orb />
          <p className="ey">Fresh from the kitchen</p>
          <h1>Pasta, jollof and grills, hot to your door</h1>
          <p className="sub">
            Jollof, pasta, shawarma, wings and boba. Pick up or delivery across
            Ilorin.
          </p>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              width: "100%",
              maxWidth: 520,
              margin: "24px auto",
            }}
          >
            <button
              className="btn b"
              onClick={orderNow}
              style={{
                width: "100%",
                minHeight: 76,
                fontSize: 22,
                fontWeight: 800,
                borderRadius: 16,
              }}
            >
              ⚡ ORDER NOW
            </button>

            <button
              className="btn wh"
              disabled={!o}
              onClick={startPreOrder}
              style={{
                width: "100%",
                minHeight: 76,
                fontSize: 20,
                fontWeight: 800,
                borderRadius: 16,
              }}
            >
              ⭐ PRE-ORDER · SAVE {cfg.discPct}%
            </button>
          </div>

          <p className="sm">
            <Stat st={st} />
          </p>
        </div>

        {showPre && (
          <section className="pro">
            <h2>Plan your meals ahead ⭐</h2>
            <p className="hint">
              Choose the days and meal times you want. You can select Lunch,
              Dinner, or both.
            </p>

            <b>1. Choose your meal time</b>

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

            <div style={{ height: 18 }} />

            <b>2. Choose your days</b>

            <div className="chips" style={{ margin: "8px 0" }}>
              {[
                [1, "1 day"],
                [2, "2 days"],
                [7, "1 week"],
                [30, "1 month"],
              ].map(([n, label]) => (
                <button
                  key={n}
                  className="chip"
                  onClick={() =>
                    set({ days: days.slice(0, n).map((d) => d.k) })
                  }
                >
                  {label}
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
              {s.days.length} day(s) × {s.slots.length} meal(s) ={" "}
              {s.days.length * s.slots.length} deliveries
            </p>

            <div className="g">
              <button
                className="btn b"
                disabled={!s.days.length || !s.slots.length}
                onClick={continuePreOrder}
              >
                Continue to menu →
              </button>

              <button className="btn" onClick={() => setShowPre(false)}>
                Cancel
              </button>
            </div>
          </section>
        )}

        <Welcome />

        <section className="pro">
          <div className="ph2">
            <div className="stk">
              <span>{cfg.discPct}%</span>
              <small>OFF</small>
            </div>

            <div>
              <h2>Pre-order and save {cfg.discPct}% on every meal</h2>
              <p>Book ahead, choose your days, and we deliver right on time.</p>
            </div>
          </div>

          <div className="tix">
            {Object.values(SLOTS).map((x) => (
              <div className="tk" key={x.n}>
                <i>{x.e}</i>
                <b>{x.n}</b>
                <em>Delivered {x.t}</em>
              </div>
            ))}
          </div>

          <div className="plans">
            <span>1 day</span>
            <span>2 days</span>
            <span>1 week</span>
            <span>1 month</span>
          </div>

          <p className="eg">
            Jollof and chicken for a week?{" "}
            <b>
              You save{" "}
              {N(
                Math.round(((2 * cfg.portion + 1500) * 7 * cfg.discPct) / 100),
              )}
              .
            </b>
          </p>

          <div className={"cut " + (o ? "" : "off")}>
            <div className="ct">
              <span>
                {o
                  ? `Pre-order closes at ${fmtH(cfg.cutH)} daily`
                  : "Pre-order is closed for today"}
              </span>

              <b>
                {o ? (
                  <>
                    <u>{st.left}</u> left
                  </>
                ) : (
                  "Opens again at 12:00am"
                )}
              </b>
            </div>

            <div className="trk">
              <i style={{ width: `${o ? st.pct : 100}%` }} />
            </div>
          </div>

          <button className="btn b full" disabled={!o} onClick={startPreOrder}>
            Start a pre-order
          </button>

          <p className="alt">
            Need it today?{" "}
            <button className="lnk" onClick={orderNow}>
              Order now
            </button>
            , we take orders {fmtH(cfg.openH)} to {fmtH(cfg.closeH)}.
          </p>
        </section>

        <section className="card visit">
          <img src="/shop.jpg" alt="The Container shop front" />

          <div>
            <h2>Come say hi</h2>
            <p>📍 {cfg.address}</p>
            <p>
              🕗 Orders {fmtH(cfg.openH)} to {fmtH(cfg.closeH)} daily
            </p>

            <a
              className="btn"
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginTop: 8 }}
            >
              Get directions
            </a>
          </div>
        </section>

        <div className="mq">
          <div>{tick.repeat(8)}</div>
        </div>

        <Footer />
      </div>
    </div>
  );
}
