import { useState } from "react";
import { useReveal } from "../../hooks/useReveal";

export function AntiNukeChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [cursor, setCursor] = useState(0.5);

  // Build a smooth hairline waveform that reacts to pointer sweep across the frame.
  const points: string[] = [];
  const samples = 64;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = t * 520;
    const dist = Math.abs(t - cursor);
    const env = Math.exp(-dist * dist * 42);
    const y = 60 + Math.sin(t * Math.PI * 10) * (4 + env * 34) * Math.sin(t * Math.PI);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setCursor(Math.min(Math.max((e.clientX - r.left) / Math.max(r.width, 1), 0), 1));
  };

  return (
    <section id="anti-nuke" data-chapter className="chapter ch-anb rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">06</div>
        <h2 className="title">
          <span className="mask">
            <span>Anti Nuke Bot</span>
          </span>
        </h2>
        <p className="sub">discord server protection.</p>

        <div className="piece" data-interactive>
          <svg
            className="wave"
            viewBox="0 0 520 120"
            preserveAspectRatio="none"
            onPointerMove={onMove}
            aria-label="Interactive waveform"
          >
            <line className="wave__base" x1="0" y1="60" x2="520" y2="60" strokeWidth="1" />
            <polyline className="wave__line" points={points.join(" ")} strokeWidth="1.5" />
          </svg>
        </div>

        <ul className="facts">
          <li>i manage it.</li>
          <li>22.5k servers.</li>
          <li>2m users.</li>
        </ul>

        <div className="links">
          <a
            className="ln"
            href="https://discord.gg/R8jdmteT7X"
            target="_blank"
            rel="noopener noreferrer"
          >
            discord <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
