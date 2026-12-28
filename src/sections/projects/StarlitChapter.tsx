import { useState } from "react";
import { useReveal } from "../../hooks/useReveal";

const PILLARS = [
  {
    id: "customizable",
    text: "make your profile truly yours with themes, colors, and layouts.",
  },
  {
    id: "discoverable",
    text: "get found by clients and collaborators looking for talent.",
  },
  {
    id: "shareable",
    text: "one link to share all your work across platforms.",
  },
] as const;

export function StarlitChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [idx, setIdx] = useState(0);
  const current = PILLARS[idx];

  return (
    <section id="starlit" data-chapter className="chapter ch-starlit rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">02</div>
        <h2 className="title">
          <span className="mask">
            <span>starlit</span>
          </span>
        </h2>
        <p className="sub">portfolio &amp; biolink platform for creators.</p>

        <div className="piece stl" data-interactive>
          <a
            className="stl__addr mono"
            href="https://starlit-bio.vercel.app/@realice"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>starlit-bio.vercel.app/@realice</span>
            <em>open →</em>
          </a>

          <div className="stl__tabs mono" role="tablist" aria-label="Starlit features">
            {PILLARS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={idx === i}
                className={idx === i ? "on" : undefined}
                onClick={() => setIdx(i)}
              >
                {p.id}
              </button>
            ))}
          </div>

          <p className="stl__note">{current.text}</p>
        </div>

        <ul className="facts">
          <li>founder and owner. built for creators to share their work under one link.</li>
          <li>customizable themes, colors and layouts, plus a public creator directory.</li>
        </ul>

        <div className="links">
          <a
            className="ln"
            href="https://starlit-bio.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            live site <span>→</span>
          </a>
          <a
            className="ln"
            href="https://starlit-bio.vercel.app/@realice"
            target="_blank"
            rel="noopener noreferrer"
          >
            @realice <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
