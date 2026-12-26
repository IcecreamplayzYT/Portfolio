import { useEffect, useRef, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

const COLS = 150;
const ROWS = 150; // 22,500 dots, one per server

export function AntiNukeChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -999, y: -999 });
  const [near, setNear] = useState(0);

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    let raf = 0;
    let lastCount = -1;
    const loop = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const sx = w / COLS, sy = h / ROWS;
      const { x: mx, y: my } = mouse.current;
      const rad = Math.min(w, h) * 0.22;
      let count = 0;
      for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
          const x = (j + 0.5) * sx, y = (i + 0.5) * sy;
          const d = Math.hypot(x - mx, y - my);
          const k = d < rad ? 1 - d / rad : 0;
          if (k > 0) count++;
          ctx.fillStyle = k > 0 ? `rgba(236,238,241,${0.35 + k * 0.65})` : "rgba(236,238,241,0.16)";
          const r = 0.55 + k * 0.9;
          ctx.fillRect(x - r / 2, y - r / 2, r, r);
        }
      }
      if (count !== lastCount) { lastCount = count; setNear(count); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onLeave = () => { mouse.current = { x: -999, y: -999 }; };

  return (
    <section id="anti-nuke" data-chapter className="chapter ch-anb rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">06</div>
        <h2 className="title">
          <span className="mask"><span>Anti Nuke Bot</span></span>
        </h2>
        <p className="sub">discord server protection.</p>

        <div className="piece anb" data-interactive>
          <canvas ref={canvasRef} className="anb__field" onPointerMove={onMove} onPointerLeave={onLeave} aria-label="22,500 dots, one for each server" />
          <div className="anb__lbl mono">
            <span>1 dot = 1 server. 22,500 dots.</span>
            <span>{near ? `${near.toLocaleString("en-GB")} under cursor` : "move over it"}</span>
          </div>
        </div>

        <ul className="facts">
          <li>i manage it.</li>
          <li>22.5k servers.</li>
          <li>2m users.</li>
        </ul>

        <div className="links">
          <a className="ln" href="https://discord.gg/R8jdmteT7X" target="_blank" rel="noopener noreferrer">
            discord <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
