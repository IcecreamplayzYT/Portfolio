import { useEffect, useRef, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

export function CoatroomChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctrlRef = useRef({ u: 0.34, v: 0.32 });
  const [uv, setUv] = useState({ u: 0.34, v: 0.32 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = "#041b20";
      ctx.fillRect(0, 0, w, h);

      // UV rulers (top & left)
      const r = 18;
      ctx.fillStyle = "#052228";
      ctx.fillRect(0, 0, w, r);
      ctx.fillRect(0, 0, r, h);
      ctx.strokeStyle = "rgba(47, 230, 206, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, r + 0.5);
      ctx.lineTo(w, r + 0.5);
      ctx.moveTo(r + 0.5, 0);
      ctx.lineTo(r + 0.5, h);
      for (let x = r; x < w; x += 24) {
        ctx.moveTo(x + 0.5, r - 5);
        ctx.lineTo(x + 0.5, r);
      }
      for (let y = r; y < h; y += 24) {
        ctx.moveTo(r - 5, y + 0.5);
        ctx.lineTo(r, y + 0.5);
      }
      ctx.stroke();

      // center symmetry axis (u = 0.5)
      const cw = w - r;
      const ch = h - r;
      const midX = r + cw * 0.5;
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = "rgba(47, 230, 206, 0.25)";
      ctx.beginPath();
      ctx.moveTo(midX + 0.5, r);
      ctx.lineTo(midX + 0.5, h);
      ctx.stroke();
      ctx.setLineDash([]);

      const { u, v } = ctrlRef.current;
      const toX = (nu: number) => r + nu * cw;
      const toY = (nv: number) => r + nv * ch;

      // primary cubic bezier (left) + mirrored (1 - u)
      const drawCurve = (mirror: boolean) => {
        const mu = (val: number) => (mirror ? 1 - val : val);
        const x0 = toX(mu(0.12));
        const y0 = toY(0.8);
        const cx1 = toX(mu(u));
        const cy1 = toY(v);
        const cx2 = toX(mu(0.46));
        const cy2 = toY(0.68 - v * 0.35);
        const x1 = toX(mu(0.49));
        const y1 = toY(0.2);

        ctx.strokeStyle = mirror ? "rgba(47, 230, 206, 0.42)" : "#2fe6ce";
        ctx.lineWidth = mirror ? 1.25 : 2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
        ctx.stroke();

        if (!mirror) {
          ctx.strokeStyle = "rgba(230, 255, 251, 0.35)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(cx1, cy1);
          ctx.stroke();

          ctx.fillStyle = "#e6fffb";
          ctx.beginPath();
          ctx.arc(cx1, cy1, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      drawCurve(false);
      drawCurve(true);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [uv]);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const u = Math.min(Math.max((e.clientX - rect.left - 18) / Math.max(rect.width - 18, 1), 0.05), 0.48);
    const v = Math.min(Math.max((e.clientY - rect.top - 18) / Math.max(rect.height - 18, 1), 0.08), 0.92);
    ctrlRef.current = { u, v };
    setUv({ u, v });
  };

  return (
    <section id="coatroom" data-chapter className="chapter ch-coatroom rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">01</div>
        <h2 className="title">
          <span className="mask">
            <span>Coatroom</span>
          </span>
        </h2>
        <p className="sub">native windows 3d &amp; 2d 4k automotive livery studio.</p>

        <div className="piece cr" data-interactive>
          <div className="cr__bar">
            <span className="cr__logo">Cr</span>
            <span className="mono">uv mirror</span>
            <span className="mono">
              {uv.u.toFixed(2)}, {uv.v.toFixed(2)}
            </span>
          </div>
          <canvas
            ref={canvasRef}
            className="cr__canvas"
            onPointerMove={onMove}
            aria-label="Interactive Coatroom UV Bezier mirror canvas"
          />
        </div>

        <ul className="facts">
          <li>C++20, Direct3D 11, Dear ImGui. windows only.</li>
          <li>loads .obj and .fbx. 3D viewport synced with a 4096×4096 UV canvas.</li>
          <li>bezier pen, mirror preview, layers, 200-step undo.</li>
          <li>4K PNG export and a 1080p photo render (F12).</li>
          <li>offline by default. zero telemetry.</li>
          <li>latest release v1.3.0 adds FBX support.</li>
        </ul>

        <div className="links">
          <a
            className="ln"
            href="https://github.com/IcecreamplayzYT/Coatroom"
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
