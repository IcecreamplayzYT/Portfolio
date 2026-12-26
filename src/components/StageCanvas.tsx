import { useEffect, useRef, useState } from "react";
import { PortfolioStage } from "../scene/PortfolioStage";
import { onStageEvent } from "../scene/stageEvents";

type Props = { progressRef: React.MutableRefObject<number> };

const ECLIPSE_WORD = "eclipse";
const SUN_WORD = "sun";

export function StageCanvas({ progressRef }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const failed = useRef(false);
  const [eclipsed, setEclipsed] = useState(false);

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

    const startEclipse = () => {
      stage.triggerEclipse();
      setEclipsed(true);
    };

    const stopEclipse = () => {
      stage.restoreSun();
      setEclipsed(false);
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

    // Easter egg #1: type "eclipse" to shut off the sun; type "sun" to bring it back
    let typed = "";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      typed = (typed + e.key.toLowerCase()).slice(-ECLIPSE_WORD.length);
      if (typed.endsWith(ECLIPSE_WORD)) {
        typed = "";
        startEclipse();
      } else if (typed.endsWith(SUN_WORD)) {
        typed = "";
        stopEclipse();
      }
    };

    const offEvents = onStageEvent((name) => {
      if (name === "eclipse") startEclipse();
      else if (name === "sun") stopEclipse();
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
      {eclipsed && (
        <div className="egg-note mono" role="status" aria-live="polite">
          who turned off the sun
        </div>
      )}
    </>
  );
}
