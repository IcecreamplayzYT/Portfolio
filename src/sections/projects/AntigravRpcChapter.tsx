import { useEffect, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

const STATES = ["coding", "planning", "swarm", "idle"] as const;
const CMD = "npx antigrav-rpc@latest setup";

const fmt = (sec: number) => {
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
};

export function AntigravRpcChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [state, setState] = useState<(typeof STATES)[number]>("coding");
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const copyCmd = () => {
    navigator.clipboard?.writeText(CMD).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="antigrav-rpc" data-chapter className="chapter ch-rpc rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">02</div>
        <h2 className="title">
          <span className="mask">
            <span>antigrav-rpc</span>
          </span>
        </h2>
        <p className="sub">discord rich presence for antigravity and gemini cli.</p>

        <div className="piece rpc" data-interactive>
          <div className="rpc__card">
            <div className="rpc__head">playing antigravity</div>
            <div className="rpc__row">
              <div className="rpc__art" aria-hidden="true" />
              <div className="rpc__meta">
                <b>Antigravity</b>
                <span className="rpc__state">{state}</span>
                <div className="t mono">{fmt(elapsed)} elapsed</div>
              </div>
            </div>
          </div>

          <div className="rpc__tabs" role="tablist" aria-label="Presence state">
            {STATES.map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={state === s}
                className={state === s ? "on" : undefined}
                onClick={() => setState(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <button type="button" className="rpc__cmd" onClick={copyCmd}>
            <span>{CMD}</span>
            <em>{copied ? "copied" : "copy"}</em>
          </button>
        </div>

        <div className="links">
          <a
            className="ln"
            href="https://icecreamplayzyt.github.io/antigravity-rpc/"
            target="_blank"
            rel="noopener noreferrer"
          >
            live site <span>→</span>
          </a>
          <a
            className="ln"
            href="https://github.com/IcecreamplayzYT/antigravity-rpc"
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
