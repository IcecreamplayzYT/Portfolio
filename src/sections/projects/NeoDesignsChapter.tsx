import { useState } from "react";
import { useReveal } from "../../hooks/useReveal";

type RingProps = {
  label: string;
  pct: number;
  color?: string;
  onClick?: () => void;
};

// Matches AdminOverviewContainer.tsx CircularRing (96px, 5px stroke, #1f1f1f track, #ededed or #f5a623 arc)
function CircularRing({ label, pct, color = "#ededed", onClick }: RingProps) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);

  return (
    <button type="button" className="neo__cell" onClick={onClick}>
      <div className="neo__ring">
        <svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true">
          <circle cx="48" cy="48" r={r} fill="none" stroke="#1f1f1f" strokeWidth="5" />
          <circle
            cx="48"
            cy="48"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 48 48)"
          />
        </svg>
        <span className="neo__val mono">{pct}%</span>
      </div>
      <span className="neo__lbl">{label}</span>
    </button>
  );
}

const MEM_STEPS = [38, 64, 82, 24] as const;
const DISK_STEPS = [52, 71, 88, 34] as const;

export function NeoDesignsChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [memIdx, setMemIdx] = useState(0);
  const [diskIdx, setDiskIdx] = useState(0);
  const [maintenance, setMaintenance] = useState(false);

  const memPct = MEM_STEPS[memIdx];
  const diskPct = DISK_STEPS[diskIdx];
  const availPct = maintenance ? 67 : 100;

  return (
    <section id="neodesigns" data-chapter className="chapter ch-neo rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">07</div>
        <h2 className="title">
          <span className="mask">
            <span>NeoDesigns Panel</span>
          </span>
        </h2>
        <p className="sub">monochrome dark overhaul of pterodactyl&apos;s admin &amp; server panel.</p>

        <div className="piece neo" data-interactive>
          <div className="neo__bar">
            <div className="neo__title">
              <b>Node Capacity</b>
              <span className="mono">ui preview</span>
            </div>
            <button
              type="button"
              className={`neo__toggle mono${maintenance ? " on" : ""}`}
              onClick={() => setMaintenance((m) => !m)}
              aria-pressed={maintenance}
            >
              {maintenance ? "maintenance: on" : "maintenance: off"}
            </button>
          </div>

          <div className="neo__rings">
            <CircularRing
              label="Cluster Memory"
              pct={memPct}
              onClick={() => setMemIdx((i) => (i + 1) % MEM_STEPS.length)}
            />
            <CircularRing
              label="Cluster Disk"
              pct={diskPct}
              onClick={() => setDiskIdx((i) => (i + 1) % DISK_STEPS.length)}
            />
            <CircularRing
              label="Node Availability"
              pct={availPct}
              color={maintenance ? "#f5a623" : "#ededed"}
              onClick={() => setMaintenance((m) => !m)}
            />
          </div>
        </div>

        <ul className="facts">
          <li>rebuilt the pterodactyl admin ui in typescript and react with compatibility, performance and ui updates.</li>
          <li>black canvas, #0a0a0a panels, 1px #1f1f1f hairlines. no pill badges or nested cards.</li>
          <li>12 admin api controllers and multi-language rtl support.</li>
        </ul>

        <div className="links">
          <a
            className="ln"
            href="https://github.com/IcecreamplayzYT/Panel"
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
