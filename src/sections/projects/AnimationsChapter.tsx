import { useEffect, useId, useRef, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

const MAX_FRAME = 60;
const EASINGS = ["cubic", "quad", "back", "linear"] as const;
type Easing = (typeof EASINGS)[number];

type Track = {
  bone: string;
  frames: number[];
};

// Standard Roblox R6 rig parts
const TRACKS: Track[] = [
  { bone: "Torso", frames: [0, 14, 30, 46, 60] },
  { bone: "Head", frames: [0, 18, 36, 60] },
  { bone: "Left Arm", frames: [0, 12, 26, 44, 60] },
  { bone: "Right Arm", frames: [0, 16, 32, 48, 60] },
  { bone: "Left Leg", frames: [0, 20, 40, 60] },
  { bone: "Right Leg", frames: [0, 10, 30, 50, 60] },
];

// Official Moon Animator square-framed crescent silhouette in pure monochrome
function MoonAnimatorIcon() {
  const maskId = useId();
  return (
    <svg className="anm__icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="64" height="64" fill="black" />
          <circle cx="34.5" cy="31.5" r="20.5" fill="white" />
          <circle cx="42.5" cy="23.5" r="18.2" fill="black" />
        </mask>
      </defs>
      <rect x="4" y="4" width="56" height="56" stroke="currentColor" strokeWidth="4.6" />
      <rect x="9" y="9" width="46" height="46" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

// Official Blender icon geometry (Simple Icons) in pure monochrome
function BlenderIcon() {
  return (
    <svg className="anm__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.51 13.214c.046-.8.438-1.506 1.03-2.006a3.424 3.424 0 0 1 2.212-.79c.85 0 1.631.3 2.211.79.592.5.983 1.206 1.028 2.005.045.823-.285 1.586-.865 2.153a3.389 3.389 0 0 1-2.374.938 3.393 3.393 0 0 1-2.376-.938c-.58-.567-.91-1.33-.865-2.152M7.35 14.831c.006.314.106.922.256 1.398a7.372 7.372 0 0 0 1.593 2.757 8.227 8.227 0 0 0 2.787 2.001 8.947 8.947 0 0 0 3.66.76 8.964 8.964 0 0 0 3.657-.772 8.285 8.285 0 0 0 2.785-2.01 7.428 7.428 0 0 0 1.592-2.762 6.964 6.964 0 0 0 .25-3.074 7.123 7.123 0 0 0-1.016-2.779 7.764 7.764 0 0 0-1.852-2.043h.002L13.566 2.55l-.02-.015c-.492-.378-1.319-.376-1.86.002-.547.382-.609 1.015-.123 1.415l-.001.001 3.126 2.543-9.53.01h-.013c-.788.001-1.545.518-1.695 1.172-.154.665.38 1.217 1.2 1.22V8.9l4.83-.01-8.62 6.617-.034.025c-.813.622-1.075 1.658-.563 2.313.52.667 1.625.668 2.447.004L7.414 14s-.069.52-.063.831zm12.09 1.741c-.97.988-2.326 1.548-3.795 1.55-1.47.004-2.827-.552-3.797-1.538a4.51 4.51 0 0 1-1.036-1.622 4.282 4.282 0 0 1 .282-3.519 4.702 4.702 0 0 1 1.153-1.371c.942-.768 2.141-1.183 3.396-1.185 1.256-.002 2.455.41 3.398 1.175.48.391.87.854 1.152 1.367a4.28 4.28 0 0 1 .522 1.706 4.236 4.236 0 0 1-.239 1.811 4.54 4.54 0 0 1-1.035 1.626" />
    </svg>
  );
}

export function AnimationsChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const sheetRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(14);
  const frameRef = useRef(14);
  const [playing, setPlaying] = useState(false);
  const [easing, setEasing] = useState<Easing>("cubic");
  const [selected, setSelected] = useState<{ bone: string; f: number }>({ bone: "Torso", f: 14 });
  const dragging = useRef(false);

  const updateFrame = (next: number) => {
    frameRef.current = next;
    setFrame(next);
  };

  // Play once to MAX_FRAME and stop (no looping).
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let acc = frameRef.current >= MAX_FRAME ? 0 : frameRef.current;
    if (acc === 0 && frameRef.current >= MAX_FRAME) {
      frameRef.current = 0;
      setFrame(0);
    }
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc = Math.min(MAX_FRAME, acc + dt * 30);
      const rounded = Math.round(acc);
      frameRef.current = rounded;
      setFrame(rounded);
      if (acc >= MAX_FRAME) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const scrubFromClientX = (clientX: number) => {
    const el = sheetRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const t = Math.min(Math.max((clientX - r.left) / Math.max(r.width, 1), 0), 1);
    updateFrame(Math.round(t * MAX_FRAME));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragging.current = true;
    setPlaying(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    scrubFromClientX(e.clientX);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const cycleEasing = () => {
    setEasing((cur) => EASINGS[(EASINGS.indexOf(cur) + 1) % EASINGS.length]);
  };

  const onKeyClick = (bone: string, f: number) => {
    setPlaying(false);
    updateFrame(f);
    setSelected({ bone, f });
    cycleEasing();
  };

  const playheadPct = (frame / MAX_FRAME) * 100;

  return (
    <section id="animations" data-chapter className="chapter ch-anim rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">06</div>
        <h2 className="title">
          <span className="mask">
            <span>animations</span>
          </span>
        </h2>
        <p className="sub">freelance r6 animator. 4 years of experience in moon animator and blender.</p>

        <div className="piece anm" data-interactive>
          <div className="anm__tools">
            <span className="anm__tool">
              <MoonAnimatorIcon />
              <span>Moon Animator</span>
            </span>
            <span className="anm__tool">
              <BlenderIcon />
              <span>Blender</span>
            </span>
            <span className="anm__rig mono">R6</span>
          </div>

          <div className="anm__bar mono">
            <button type="button" className="anm__play" onClick={() => setPlaying((p) => !p)}>
              {playing ? "pause" : "play"}
            </button>
            <span>{String(frame).padStart(2, "0")}f / {MAX_FRAME}f</span>
            <button type="button" className="anm__ease" onClick={cycleEasing}>
              ease: {easing}
            </button>
          </div>

          <div className="anm__grid">
            <div className="anm__bones mono">
              {TRACKS.map((t) => {
                const hit = t.frames.some((kf) => Math.abs(kf - frame) <= 1);
                return (
                  <div key={t.bone} className={hit ? "lit" : undefined}>
                    {t.bone}
                  </div>
                );
              })}
            </div>

            <div
              ref={sheetRef}
              className="anm__sheet"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              role="slider"
              aria-label="R6 animation keyframe timeline"
              aria-valuemin={0}
              aria-valuemax={MAX_FRAME}
              aria-valuenow={frame}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  setPlaying(false);
                  updateFrame(Math.min(MAX_FRAME, frameRef.current + 1));
                } else if (e.key === "ArrowLeft") {
                  setPlaying(false);
                  updateFrame(Math.max(0, frameRef.current - 1));
                } else if (e.key === " ") {
                  e.preventDefault();
                  setPlaying((p) => !p);
                }
              }}
            >
              <div className="anm__playhead" style={{ left: `${playheadPct}%` }} aria-hidden="true" />
              {TRACKS.map((t) => (
                <div key={t.bone} className="anm__row">
                  {t.frames.map((kf) => {
                    const active = Math.abs(kf - frame) <= 1;
                    const isSel = selected.bone === t.bone && selected.f === kf;
                    return (
                      <button
                        key={kf}
                        type="button"
                        className={`anm__kf${active ? " on" : ""}${isSel ? " sel" : ""}`}
                        style={{ left: `${(kf / MAX_FRAME) * 100}%` }}
                        onClick={() => onKeyClick(t.bone, kf)}
                        aria-label={`${t.bone} keyframe ${kf}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="anm__foot mono">
            <span>{selected.bone.toLowerCase()} @ {selected.f}f</span>
            <span>drag timeline or click keys</span>
          </div>
        </div>

        <div className="links">
          <a
            className="ln"
            href="https://www.youtube.com/@RealiceYT"
            target="_blank"
            rel="noopener noreferrer"
          >
            youtube <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
