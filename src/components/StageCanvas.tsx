import { useEffect, useRef, useState } from "react";
import { PortfolioStage } from "../scene/PortfolioStage";
import { onStageEvent } from "../scene/stageEvents";

type Props = { progressRef: React.MutableRefObject<number> };

const ECLIPSE_WORD = "eclipse";

export function StageCanvas({ progressRef }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const failed = useRef(false);
  const [eclipseNote, setEclipseNote] = useState(false);
  const noteTimer = useRef<number | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let stage: PortfolioStage;
    try {
      stage = new PortfolioStage(canvas);
    } catch {
      failed.current = true;
      canvas.style.display = "none";
      return;
    }

    const triggerEclipseWithNote = () => {
      stage.triggerEclipse();
      setEclipseNote(true);
      if (noteTimer.current) window.clearTimeout(noteTimer.current);
      noteTimer.current = window.setTimeout(() => setEclipseNote(false), 7600);
    };

    const onMove = (e: PointerEvent) => {
      stage.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    const isInteractiveTarget = (el: EventTarget | null) =>
      el instanceof HTMLElement && Boolean(el.closest("a,button,header,aside,[data-interactive]"));

    const onDown = (e: PointerEvent) => {
      if (isInteractiveTarget(e.target)) return;
      stage.impulse(0.8);
    };

    // Easter egg #3: double-click empty space -> chaotic meteor burst + bouncy hyper-spin
    const onDblClick = (e: MouseEvent) => {
      if (isInteractiveTarget(e.target)) return;
      stage.triggerMeteorShower();
    };

    // Easter egg #1: type "eclipse" anywhere -> shuts off the sun + goofy wobbling ring + deadpan caption
    let typed = "";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      typed = (typed + e.key.toLowerCase()).slice(-ECLIPSE_WORD.length);
      if (typed === ECLIPSE_WORD) {
        typed = "";
        triggerEclipseWithNote();
      }
    };

    const offEvents = onStageEvent((name) => {
      if (name === "eclipse") triggerEclipseWithNote();
      else if (name === "wireframe") stage.toggleWireframe();
      else if (name === "meteor") stage.triggerMeteorShower();
      else if (name === "declassify") stage.triggerBoing();
    });

    let raf = 0;
    const tick = () => {
      stage.setScroll(progressRef.current, window.scrollY);
      raf = requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("dblclick", onDblClick);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      if (noteTimer.current) window.clearTimeout(noteTimer.current);
      offEvents();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("dblclick", onDblClick);
      window.removeEventListener("keydown", onKeyDown);
      stage.dispose();
    };
  }, [progressRef]);

  return (
    <>
      <canvas ref={ref} className="stage" aria-hidden="true" />
      {eclipseNote && (
        <div className="egg-note mono" role="status" aria-live="polite">
          who turned off the sun
        </div>
      )}
    </>
  );
}
