import { useEffect, useRef, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

const TOOLS = ["Pen", "Select", "Line", "Rect", "Type", "Image", "Brush", "Eraser", "Fill", "Eyedropper"] as const;
const R = 18;

type P3 = [number, number, number];

// loft a car-ish body from cross sections
function sections(): P3[][] {
  const out: P3[][] = [];
  const N = 15;
  for (let i = 0; i < N; i++) {
    const x = (i / (N - 1)) * 2 - 1;
    const a = 0.82 * Math.pow(Math.max(1 - Math.pow(Math.abs(x), 5), 0), 0.5) + 0.04;
    const cabin = Math.exp(-Math.pow((x + 0.1) * 2.4, 2)) * 0.32;
    const b = 0.3 * Math.pow(Math.max(1 - Math.pow(Math.abs(x), 4), 0), 0.6) + 0.05 + cabin;
    const ring: P3[] = [];
    for (let k = 0; k <= 18; k++) {
      const th = (k / 18) * Math.PI;
      ring.push([x * 2.1, 0.1 + b * Math.sin(th), a * Math.cos(th)]);
    }
    out.push(ring);
  }
  return out;
}
const BODY = sections();

export function CoatroomChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const uvRef = useRef<HTMLCanvasElement>(null);
  const carRef = useRef<HTMLCanvasElement>(null);
  const ctrl = useRef({ u: 0.3, v: 0.4 });
  const [uv, setUv] = useState({ u: 0.3, v: 0.4 });
  const [tool, setTool] = useState<(typeof TOOLS)[number]>("Pen");

  useEffect(() => {
    const uvc = uvRef.current;
    const carc = carRef.current;
    if (!uvc || !carc) return;
    const uvx = uvc.getContext("2d");
    const cx = carc.getContext("2d");
    if (!uvx || !cx) return;
    let raf = 0;
    const size = (c: HTMLCanvasElement) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      return { w, h, dpr };
    };
    const stripeAngle = (x: number) => {
      const { u, v } = ctrl.current;
      return Math.min(Math.max(v * 1.4 + (u - 0.25) * Math.sin(x * Math.PI * 1.2) * 1.5, 0.1), 1.45);
    };

    const drawUV = () => {
      const { w, h, dpr } = size(uvc);
      uvx.setTransform(dpr, 0, 0, dpr, 0, 0);
      uvx.fillStyle = "#041b20";
      uvx.fillRect(0, 0, w, h);
      uvx.fillStyle = "#052228";
      uvx.fillRect(0, 0, w, R);
      uvx.fillRect(0, 0, R, h);
      uvx.strokeStyle = "rgba(47,230,206,0.12)";
      uvx.beginPath();
      for (let x = R; x < w; x += 24) { uvx.moveTo(x + 0.5, R); uvx.lineTo(x + 0.5, h); }
      for (let y = R; y < h; y += 24) { uvx.moveTo(R, y + 0.5); uvx.lineTo(w, y + 0.5); }
      uvx.stroke();
      const cw = w - R, ch = h - R;
      uvx.setLineDash([4, 5]);
      uvx.strokeStyle = "rgba(47,230,206,0.3)";
      uvx.beginPath();
      uvx.moveTo(R + cw / 2 + 0.5, R);
      uvx.lineTo(R + cw / 2 + 0.5, h);
      uvx.stroke();
      uvx.setLineDash([]);
      const { u, v } = ctrl.current;
      const X = (n: number) => R + n * cw;
      const Y = (n: number) => R + n * ch;
      for (const m of [false, true]) {
        const mu = (n: number) => (m ? 1 - n : n);
        uvx.strokeStyle = m ? "rgba(47,230,206,0.45)" : "#2fe6ce";
        uvx.lineWidth = m ? 1.25 : 2;
        uvx.beginPath();
        uvx.moveTo(X(mu(0.12)), Y(0.8));
        uvx.bezierCurveTo(X(mu(u)), Y(v), X(mu(0.46)), Y(0.68 - v * 0.35), X(mu(0.49)), Y(0.2));
        uvx.stroke();
        if (!m) {
          uvx.strokeStyle = "rgba(230,255,251,0.35)";
          uvx.lineWidth = 1;
          uvx.beginPath();
          uvx.moveTo(X(0.12), Y(0.8));
          uvx.lineTo(X(u), Y(v));
          uvx.stroke();
          uvx.fillStyle = "#e6fffb";
          uvx.beginPath();
          uvx.arc(X(u), Y(v), 4, 0, Math.PI * 2);
          uvx.fill();
        }
      }
    };

    const drawCar = (t: number) => {
      const { w, h, dpr } = size(carc);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.fillStyle = "#06151a";
      cx.fillRect(0, 0, w, h);
      const yaw = -0.7 + Math.sin(t * 0.0004) * 0.5;
      const pitch = 0.32;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const f = Math.min(w, h * 1.9) * 0.34;
      const proj = (p: P3): [number, number] => {
        const x1 = p[0] * cy - p[2] * sy;
        const z1 = p[0] * sy + p[2] * cy;
        const y2 = p[1] * cp - z1 * sp;
        const z2 = p[1] * sp + z1 * cp + 5.2;
        const k = 5.2 / z2;
        return [w / 2 + x1 * f * k, h * 0.6 - y2 * f * k];
      };
      cx.lineWidth = 1;
      cx.strokeStyle = "rgba(47,230,206,0.22)";
      for (const ring of BODY) {
        cx.beginPath();
        ring.forEach((p, i) => { const [a, b] = proj(p); if (i) cx.lineTo(a, b);
          else cx.moveTo(a, b); });
        cx.stroke();
      }
      for (let k = 0; k <= 18; k += 3) {
        cx.beginPath();
        BODY.forEach((ring, i) => { const [a, b] = proj(ring[k]); if (i) cx.lineTo(a, b);
          else cx.moveTo(a, b); });
        cx.stroke();
      }
      // livery stripe follows the UV curve, mirrored on both sides
      cx.strokeStyle = "#2fe6ce";
      cx.lineWidth = 2.5;
      for (const side of [1, -1]) {
        cx.beginPath();
        BODY.forEach((ring, i) => {
          const x = (i / (BODY.length - 1)) * 2 - 1;
          const k = Math.round((stripeAngle(x) / Math.PI) * 18);
          const p = ring[Math.min(18, Math.max(0, side === 1 ? k : 18 - k))];
          const [a, b] = proj(p);
          if (i) cx.lineTo(a, b);
          else cx.moveTo(a, b);
        });
        cx.stroke();
      }
    };

    const loop = (t: number) => {
      drawUV();
      drawCar(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const u = Math.min(Math.max((e.clientX - r.left - R) / Math.max(r.width - R, 1), 0.05), 0.48);
    const v = Math.min(Math.max((e.clientY - r.top - R) / Math.max(r.height - R, 1), 0.08), 0.92);
    ctrl.current = { u, v };
    setUv({ u, v });
  };

  return (
    <section id="coatroom" data-chapter className="chapter ch-coatroom rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">01</div>
        <h2 className="title">
          <span className="mask"><span>Coatroom</span></span>
        </h2>
        <p className="sub">native windows 3d &amp; 2d 4k automotive livery studio.</p>

        <div className="piece cr" data-interactive>
          <div className="cr__bar">
            <span className="cr__logo">Cr</span>
            <span className="mono">move over the uv canvas</span>
            <span className="mono">{uv.u.toFixed(2)}, {uv.v.toFixed(2)}</span>
          </div>
          <div className="cr__tools">
            {TOOLS.map((t) => (
              <button key={t} type="button" className={tool === t ? "on" : undefined} onClick={() => setTool(t)}>{t}</button>
            ))}
          </div>
          <div className="cr__split">
            <div>
              <span className="cr__tag mono">3d viewport</span>
              <canvas ref={carRef} className="cr__car" aria-label="Rotating wireframe body with livery stripe" />
            </div>
            <div>
              <span className="cr__tag mono">uv canvas, mirrored</span>
              <canvas ref={uvRef} className="cr__uv" onPointerMove={onMove} aria-label="Interactive UV bezier canvas" />
            </div>
          </div>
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
          <a className="ln" href="https://github.com/IcecreamplayzYT/Coatroom" target="_blank" rel="noopener noreferrer">
            github <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
