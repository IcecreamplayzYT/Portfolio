import { useRef, useState } from "react";
import { useReveal } from "../../hooks/useReveal";
import { dispatchStageEvent } from "../../scene/stageEvents";

const DIVISIONS = [
  "Code of Ethics",
  "Code of Law",
  "Keycard Clearances",
  "Class-D Designation Registry",
  "SSF Handbooks & Commands",
  "Foreign Affairs Division",
  "Site Directorate",
  "Public Teams & Roleplay Credits",
  "Hitchhiker's Guide to OCs",
] as const;

export function Site416Chapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const pulsedRef = useRef(false);

  const openCount = DIVISIONS.filter((d) => open[d]).length;
  const allOpen = openCount === DIVISIONS.length;

  const toggle = (name: string) => {
    setOpen((prev) => {
      const next = { ...prev, [name]: !prev[name] };
      const count = DIVISIONS.filter((d) => next[d]).length;
      if (count === DIVISIONS.length && !pulsedRef.current) {
        pulsedRef.current = true;
        dispatchStageEvent("declassify");
      }
      return next;
    });
  };

  return (
    <section id="site-416" data-chapter className="chapter ch-416 rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">05</div>
        <h2 className="title">
          <span className="mask">
            <span>site-416 wiki</span>
          </span>
        </h2>
        <p className="sub">unofficial archival wiki for the site-416 roleplay community.</p>

        <div className="piece dossier" data-interactive>
          <div className="dossier__label">
            <span>site-416</span>
            <span>hover or click to read</span>
          </div>
          <ul>
            {DIVISIONS.map((name, i) => (
              <li key={name}>
                <span className="mono">0{i + 1}</span>
                <button
                  type="button"
                  className={`redact${open[name] ? " open" : ""}`}
                  onClick={() => toggle(name)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
          {allOpen && (
            <div className="dossier__cleared mono">
              [clearance level 5: you really clicked all 9 of those huh]
            </div>
          )}
        </div>

        <div className="links">
          <a
            className="ln"
            href="https://site416-wiki.github.io/"
            target="_blank"
            rel="noopener noreferrer"
          >
            live wiki <span>→</span>
          </a>
          <a
            className="ln"
            href="https://github.com/site416-wiki/site416-wiki.github.io"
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
