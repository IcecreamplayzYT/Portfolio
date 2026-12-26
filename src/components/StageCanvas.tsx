import { useEffect, useRef } from "react";
import { PortfolioStage } from "../scene/PortfolioStage";

type Props = { progressRef: React.MutableRefObject<number> };

export function StageCanvas({ progressRef }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const failed = useRef(false);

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

    const onMove = (e: PointerEvent) => {
      stage.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    const onDown = (e: PointerEvent) => {
      // only pulse on empty space, not when clicking links/buttons
      if ((e.target as HTMLElement).closest("a,button,[data-interactive]")) return;
      stage.impulse();
    };
    let raf = 0;
    const tick = () => {
      stage.setScroll(progressRef.current, window.scrollY);
      raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      stage.dispose();
    };
  }, [progressRef]);

  return <canvas ref={ref} className="stage" aria-hidden="true" />;
}
