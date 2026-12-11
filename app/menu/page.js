"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useStatus } from "@/lib/time";
import { CATS, HEAD, fmtH } from "@/lib/config";
import { N } from "@/lib/calc";
import {
  Logo,
  CallBtn,
  Stat,
  ModeTiles,
  PackSelector,
  Row,
  CartBar,
  Welcome,
  Banner,
} from "@/components/ui";

export default function Menu() {
  const { s, set, cfg } = useStore(),
    st = useStatus(s.demo, cfg),
    [q, setQ] = useState(""),
    [cat, setCat] = useState("all");
  useEffect(() => {
    if (st.ready && s.mode === "pre" && !st.preOpen) set({ mode: "now" });
  }, [st.ready, st.preOpen, s.mode]);
  const its = cfg.items.filter(
    (i) =>
      (cat === "all" || i.c === cat) &&
      i.n.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="top mt">
        <div className="w">
          <div className="bar">
            <Logo />
            <CallBtn />
          </div>
          <div className="badges">
            <span className="bd y">Pick up & delivery in Ilorin</span>
            <span className="bd">
              <Stat st={st} />
            </span>
            <span className="bd">⭐ Pre-order −{cfg.discPct}%</span>
          </div>
          <input
            className="srch"
            placeholder="🔍  Search the menu"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search the menu"
          />
        </div>
      </div>
      <div className="w mw">
        <Banner />
        <ModeTiles st={st} />
        <PackSelector />
        {s.mode === "now" && !st.nowOpen && (
          <div className="note">
            🌙{" "}
            {st.paused
              ? "We are taking a short break and will be back soon."
              : `The kitchen is closed right now. We take orders from ${fmtH(cfg.openH)} to ${fmtH(cfg.closeH)}.`}{" "}
            You can still browse the menu.
          </div>
        )}
        <div className="chips">
          {Object.entries(CATS).map(([k, v]) => (
            <button
              key={k}
              className={"chip " + (cat === k ? "on" : "")}
              onClick={() => setCat(k)}
            >
              {v}
            </button>
          ))}
        </div>
        <Welcome />
        {!its.length && <p className="hint">Nothing matches that search.</p>}
        {["f", "p", "d"].map((c) => {
          const g = its.filter((i) => i.c === c);
          return g.length ? (
            <div key={c}>
              <h4 className="cl2">
                {HEAD[c]}
                {c === "f" ? ` · ${N(cfg.portion)} per portion` : ""}
              </h4>
              {g.map((i) => (
                <Row key={i.id} i={i} pre={s.mode === "pre"} />
              ))}
            </div>
          ) : null;
        })}
      </div>
      <CartBar st={st} />
    </>
  );
}
