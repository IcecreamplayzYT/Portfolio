import { useEffect, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

// Exact activity states and Discord card labels from byrealice/antigravity-rpc (src/types.ts & src/state.ts)
const STATES = [
  { id: "coding", label: "Cookin Code" },
  { id: "thinking", label: "Brainstorming" },
  { id: "planning", label: "Scheming" },
  { id: "searching", label: "Digging Around" },
  { id: "swarm", label: "Swarm Mode" },
  { id: "terminal", label: "Terminal Wizardry" },
  { id: "idle", label: "Chillin" },
  { id: "sleeping", label: "Catching Zzzs" },
] as const;

type StateId = (typeof STATES)[number]["id"];

const CMD = "npm install -g https://github.com/byrealice/antigravity-rpc/releases/download/v1.5.4/antigrav-rpc-1.5.4.tgz && antigrav-rpc setup";

const fmt = (sec: number) => {
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
};

const pickOther = (current: StateId): StateId => {
  const pool = STATES.filter((s) => s.id !== current);
  return pool[Math.floor(Math.random() * pool.length)].id;
};

export function AntigravRpcChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [state, setState] = useState<StateId>("coding");
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);

  const active = STATES.find((s) => s.id === state) ?? STATES[0];

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Automatically switch to a random different state every 8s; resets whenever state changes manually.
  useEffect(() => {
    const id = window.setTimeout(() => {
      setState((prev) => pickOther(prev));
    }, 8000);
    return () => window.clearTimeout(id);
  }, [state]);

  const copyCmd = () => {
    navigator.clipboard?.writeText(CMD).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="antigrav-rpc" data-chapter className="chapter ch-rpc rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">01</div>
        <h2 className="title">
          <span className="mask">
            <span>antigrav-rpc</span>
          </span>
        </h2>
        <p className="sub">discord rich presence for antigravity and gemini cli.</p>

        <div className="piece rpc" data-interactive>
          <div className="rpc__card">
            <div className="rpc__head">Playing</div>
            <div className="rpc__row">
              <img
                className="rpc__sprite"
                key={active.id}
                src={`${import.meta.env.BASE_URL}sprites/gemini_${active.id}.gif`}
                alt={active.label}
                title={`${active.label} · Gemini`}
                width={96}
                height={96}
              />
              <div className="rpc__meta">
                <b>Antigravity</b>
                <div className="rpc__state">{active.label}</div>
                <div className="rpc__model">Gemini</div>
                <div className="t mono">{fmt(elapsed)} elapsed</div>
              </div>
            </div>
          </div>

          <div className="rpc__tabs" role="tablist" aria-label="Presence state">
            {STATES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={state === s.id}
                className={state === s.id ? "on" : undefined}
                onClick={() => setState(s.id)}
              >
                {s.id}
              </button>
            ))}
          </div>

          <button type="button" className="rpc__cmd" onClick={copyCmd}>
            <span>{CMD}</span>
            <em>{copied ? "copied" : "copy"}</em>
          </button>
        </div>

        <ul className="facts">
          <li>shows your live model, what you are doing, session time and weekly usage on your discord profile.</li>
          <li>windows tray app (AntigravityRPC.exe), or install with npm (node 18+) on windows, macos and linux.</li>
        </ul>

        <div className="links">
          <a
            className="ln"
            href="https://byrealice.github.io/antigravity-rpc/"
            target="_blank"
            rel="noopener noreferrer"
          >
            live site <span>→</span>
          </a>
          <a
            className="ln"
            href="https://github.com/byrealice/antigravity-rpc"
            target="_blank"
            rel="noopener noreferrer"
          >
            github <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
