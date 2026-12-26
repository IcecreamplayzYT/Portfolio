import { useEffect, useRef, useState } from "react";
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

// Monochrome crescent + keyframe diamond mark for Moon Animator
function MoonAnimatorIcon() {
  return (
    <svg className="anm__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15.8 4.4A8.2 8.2 0 1 0 19.6 15.6 6.8 6.8 0 1 1 15.8 4.4Z"
        fill="currentColor"
      />
      <rect
        x="15.8"
        y="6.2"
        width="3.6"
        height="3.6"
        transform="rotate(45 17.6 8)"
        fill="currentColor"
      />
    </svg>
  );
}

// Monochrome Blender mark (clean 3-prong aperture silhouette)
function BlenderIcon() {
  return (
    <svg className="anm__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="13.5" cy="13.5" r="2.2" fill="currentColor" />
      <circle cx="13.5" cy="13.5" r="5.3" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M10.2 9.4 6.2 5.9M11.6 10.6H4.2M9.2 15.1 5.1 18.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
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

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let acc = frameRef.current;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc = (acc + dt * 30) % (MAX_FRAME + 1);
      const rounded = Math.round(acc);
      frameRef.current = rounded;
      setFrame(rounded);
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
            <span>Animations</span>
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
