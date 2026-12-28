import { useEffect, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

// Exact activity states, labels, and models from byrealice/antigravity-rpc (src/state.ts & docs/index.html)
const STATES = [
  { id: "coding", label: "Cookin Code", model: "Gemini 4 Neon" },
  { id: "thinking", label: "Brainstorming", model: "Gemini 4 Carbon" },
  { id: "planning", label: "Scheming", model: "Claude Opus 5.5" },
  { id: "searching", label: "Digging Around", model: "Gemini 4 Hydrogen" },
  { id: "swarm", label: "Swarm Mode", model: "Gemini 4 Hydrogen" },
  { id: "terminal", label: "Terminal Wizardry", model: "Gemini 4 Carbon" },
  { id: "idle", label: "Chillin", model: "Gemini 4 Hydrogen" },
  { id: "sleeping", label: "Catching Zzzs", model: "Gemini 4 Hydrogen" },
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
  const [showProject, setShowProject] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);

  const active = STATES.find((s) => s.id === state) ?? STATES[0];

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Rotate to "Working on antigrav-rpc" halfway through active states, then pick a random state at 8s.
  useEffect(() => {
    setShowProject(false);
    const projectTimer =
      state === "sleeping" || state === "idle"
        ? null
        : window.setTimeout(() => setShowProject(true), 4000);
    const nextTimer = window.setTimeout(() => {
      setState((prev) => pickOther(prev));
    }, 8000);
    return () => {
      if (projectTimer) window.clearTimeout(projectTimer);
      window.clearTimeout(nextTimer);
    };
  }, [state]);

  const copyCmd = () => {
    navigator.clipboard?.writeText(CMD).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const detailLine = showProject ? "Working on antigrav-rpc" : active.label;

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
                title={`${active.label} · ${active.model}`}
                width={86}
                height={86}
              />
              <div className="rpc__meta">
                <b>Antigravity</b>
                <div className="rpc__state">{detailLine}</div>
                <div className="rpc__model">{active.model}</div>
                <div className="rpc__time mono">{fmt(elapsed)} elapsed</div>
              </div>
            </div>
            <a
              className="rpc__btn"
              href="https://byrealice.github.io/antigravity-rpc/#install"
              target="_blank"
              rel="noopener noreferrer"
            >
              Install antigrav-rpc
            </a>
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
