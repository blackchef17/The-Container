"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { N, calc, countPacks, summ, price } from "@/lib/calc";
import { fmtH } from "@/lib/config";

export function Logo() {
  return (
    <Link href="/" className="logo lb" aria-label="The Container home">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g
          className="st"
          fill="none"
          stroke="#ffd91a"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <path d="M34 6c-6 8 6 12 0 22" />
          <path d="M50 2c-6 8 6 12 0 22" />
          <path d="M66 6c-6 8 6 12 0 22" />
        </g>
        <path fill="#ffd91a" d="M6 46 28 36 50 44 72 36 94 46 50 60z" />
        <path fill="#ffd91a" d="M12 52 46 66V98L12 84z" />
        <path fill="#ffd91a" d="M88 52 54 66V98L88 84z" />
      </svg>
      <b className="sf">The Container</b>
    </Link>
  );
}
export const CallBtn = () => {
  const { cfg } = useStore();
  return (
    <a className="pill" href={`tel:+${cfg.wa}`}>
      📞 Call
    </a>
  );
};
export function TopBar({ title, back, step }) {
  return (
    <div className="top">
      <div className="w">
        <div className="bar">
          <Link className="ib" href={back} aria-label="Back">
            ←
          </Link>
          <b>{title}</b>
          <CallBtn />
        </div>
        {step && (
          <p className="hint" style={{ color: "#fff" }}>
            {step}
          </p>
        )}
      </div>
    </div>
  );
}
export function Floats() {
  const em = ["🍗", "🍔", "🍝", "🌶️", "🍛", "🧋", "🌯", "🍟"];
  return (
    <div
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden="true"
    >
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="fl"
          style={{
            "--l": `${(i * 6.4 + 3) % 96}%`,
            "--t": `${9 + (i % 5) * 2}s`,
            "--d": `-${(i * 1.4).toFixed(1)}s`,
          }}
        >
          {em[i % 8]}
        </span>
      ))}
    </div>
  );
}
export const Orb = () => (
  <div className="orb">
    <div className="ring">
      <div className="pt">
        <img src="/food/jollof.jpg" alt="Jollof rice and chicken" />
      </div>
    </div>
    <div className="sat">
      {[
        ["0deg", "pasta"],
        ["120deg", "wrap"],
        ["240deg", "boba"],
      ].map(([a, n]) => (
        <span key={a} style={{ "--a": a }}>
          <i>
            <img src={`/food/${n}.jpg`} alt="" />
          </i>
        </span>
      ))}
    </div>
  </div>
);
export function Banner() {
  const { cfg } = useStore();
  return cfg.banner ? <div className="note">📣 {cfg.banner}</div> : null;
}
export function Stat({ st }) {
  const { cfg } = useStore();
  if (!st.ready) return null;
  if (st.paused)
    return (
      <>
        <span className="dot r" />
        Taking a short break
      </>
    );
  return st.nowOpen ? (
    <>
      <span className="dot g" />
      Open now · orders till {fmtH(cfg.closeH)}
    </>
  ) : (
    <>
      <span className="dot r" />
      Closed · opens {fmtH(cfg.openH)}
    </>
  );
}
export function ModeTiles({ st }) {
  const { s, set, cfg } = useStore();
  return (
    <div className="mt2">
      <button
        className={"mtl " + (s.mode === "now" ? "on" : "")}
        onClick={() => set({ mode: "now" })}
      >
        <i>⚡</i>
        <b>Order now</b>
        <span>
          {st.nowOpen
            ? `Open till ${fmtH(cfg.closeH)}`
            : st.paused
              ? "Paused for now"
              : `Closed · opens ${fmtH(cfg.openH)}`}
        </span>
      </button>
      <button
        className={"mtl " + (s.mode === "pre" ? "on" : "")}
        disabled={!st.preOpen}
        onClick={() => set({ mode: "pre" })}
      >
        <i>⭐</i>
        <b>Pre-order · save {cfg.discPct}%</b>
        <span>
          {st.preOpen ? (
            <>
              Closes {fmtH(cfg.cutH)} · <u>{st.left}</u>
            </>
          ) : (
            "Closed today · back at 12am"
          )}
        </span>
      </button>
    </div>
  );
}

export function PackSelector() {
  const { s, addPack, removePack, selectPack } = useStore();

  return (
    <div className="card">
      <b className="sf">Who is each pack for?</b>
      <p className="hint">Choose a pack before adding food to it.</p>

      <div className="chips">
        {s.packs.map((pack, index) => (
          <button
            key={pack.id}
            className={"chip " + (s.activePackId === pack.id ? "on" : "")}
            onClick={() => selectPack(pack.id)}
          >
            PACK {index + 1}
          </button>
        ))}
      </div>

      <div className="g">
        <button className="btn b" onClick={addPack}>
          + Add pack
        </button>

        {s.packs.length > 1 && (
          <button className="btn" onClick={() => removePack(s.activePackId)}>
            Remove selected pack
          </button>
        )}
      </div>

      <p className="hint">
        Adding food now will put it in PACK{" "}
        {s.packs.findIndex((p) => p.id === s.activePackId) + 1}.
      </p>
    </div>
  );
}

export function Ctl({ id, packId }) {
  const { s, qty } = useStore();
  const pack = s.packs.find((p) => p.id === (packId ?? s.activePackId));
  const q = pack?.cart[id] || 0;

  return q ? (
    <div className="st2">
      <button onClick={() => qty(id, -1, packId)} aria-label="Remove one">
        −
      </button>
      <b>{q}</b>
      <button onClick={() => qty(id, 1, packId)} aria-label="Add one">
        +
      </button>
    </div>
  ) : (
    <button className="ad" onClick={() => qty(id, 1, packId)} aria-label="Add">
      +
    </button>
  );
}

// Menu row (shows price) and cart row (shows line total)

export function Row({ i, pre, small, qtyLine, total, packId }) {
  const { cfg } = useStore();
  const p = price(i, cfg);
  const off = i.on === false;

  return (
    <div className={"it" + (off ? " off" : "")}>
      <div className={"ph" + (small ? " sm" : "")}>
        <div className="pc">
          {i.img ? <img src={i.img} alt={i.n} loading="lazy" /> : i.e || "🍽️"}
        </div>
      </div>

      <div className="in">
        <b>{i.n}</b>
        <span>{qtyLine || i.d}</span>
        <em>
          {small ? (
            N(total)
          ) : pre ? (
            <>
              <s style={{ opacity: 0.55 }}>{N(p)}</s>{" "}
              {N(Math.round((p * (100 - cfg.discPct)) / 100))}
            </>
          ) : (
            N(p)
          )}
          {!small && i.pricing ? ` / ${i.pricing}` : ""}
        </em>
      </div>

      {off ? (
        <span className="so">Sold out</span>
      ) : (
        <Ctl id={i.id} packId={packId} />
      )}
    </div>
  );
}

export function CartBar({ st }) {
  const { s, cfg } = useStore();
  const r = useRouter();
  const n = countPacks(s.packs);

  if (!n) return null;

  const c = calc(s, cfg);
  const t = Math.round(
    (c.sub * (s.mode === "pre" ? 100 - cfg.discPct : 100)) / 100,
  );
  const closed = s.mode === "now" && !st.nowOpen;

  return (
    <div id="cb">
      <button className="cbar" onClick={() => r.push("/cart")}>
        <span className="n">{n}</span>
        <span>
          From
          <br />
          <b>The Container</b>
        </span>
        <b>{closed ? "Closed · view cart" : `View cart · ${N(t)}`}</b>
      </button>
    </div>
  );
}

const RW = ({ l, v, x = "" }) => (
  <div className={"rw " + x}>
    <span>{l}</span>
    <i />
    <b>{v}</b>
  </div>
);
export function Receipt({ c }) {
  const { s, cfg } = useStore(),
    d = s.ful === "delivery";
  return (
    <div className="rcpt">
      <div className="rh">
        <b className="sf">Your receipt</b>
        <span>📦 The Container</span>
      </div>
      <RW l={"Your meal" + (c.pre ? " (per delivery)" : "")} v={N(c.sub)} />
      {c.pre && (
        <>
          <RW l={`× ${c.m} deliver${c.m === 1 ? "y" : "ies"}`} v={N(c.gross)} />
          <RW
            l={`🎉 Pre-order discount (${cfg.discPct}%)`}
            v={"−" + N(c.disc)}
            x="sv"
          />
        </>
      )}
      <RW
        l={
          d
            ? "Delivery" +
              (s.zone ? " · " + s.zone : "") +
              (c.m > 1 ? " × " + c.m : "")
            : "Pick up"
        }
        v={d ? (c.fee ? N(c.fee) : "Pick area") : "Free"}
      />
      <div className="gt">
        <span>Total</span>
        <b className="sf">{N(c.total)}</b>
      </div>
      {c.disc > 0 && <p className="sv2">You save {N(c.disc)} with pre-order</p>}
      {d && (
        <p className="sv2" style={{ fontWeight: 500, fontSize: 12 }}>
          Delivery fee is an estimate. Final fee confirmed on WhatsApp.
        </p>
      )}
      <div className="bc" />
    </div>
  );
}

export function Welcome() {
  const { s, set, last, cfg } = useStore();
  const r = useRouter();

  if (!last || countPacks(s.packs) || !summ(last.cart, cfg)) return null;

  const go = (to) => {
    const packs =
      Array.isArray(last.packs) && last.packs.length
        ? last.packs
        : [{ id: 1, cart: { ...last.cart } }];

    set({
      packs,
      activePackId: packs[0].id,
    });

    r.push(to);
  };

  return (
    <div className="card wb">
      <b>Welcome back{last.name ? `, ${last.name.split(" ")[0]}` : ""} 👋</b>
      <p className="hint">Last time you ordered: {summ(last.cart, cfg)}</p>
      <div className="g">
        <button className="btn b" onClick={() => go("/cart")}>
          Order the same
        </button>
        <button className="btn" onClick={() => go("/menu")}>
          Change order
        </button>
      </div>
    </div>
  );
}

export function Footer() {
  const { s, set, cfg } = useStore();
  return (
    <div className="ft">
      <b>The Container</b>
      <br />
      📞 {cfg.phone} (WhatsApp)
      <br />
      📍 {cfg.address}
      <br />
      Instagram: thecontainer.ng · TikTok: The container
      <br />
      <Link href="/track" style={{ textDecoration: "underline" }}>
        Track your order
      </Link>
      <br />
      {process.env.NODE_ENV !== "production" && (
        <button onClick={() => set({ demo: !s.demo })}>
          {s.demo
            ? "Dev: hours forced open (tap to reset)"
            : "Dev: simulate opening hours"}
        </button>
      )}
    </div>
  );
}
