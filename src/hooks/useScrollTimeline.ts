import { useEffect, useRef, useState } from "react";

// Tracks native scroll against [data-chapter] sections.
// progressRef: continuous 0..N-1 (for WebGL, no re-renders). active: index (state).
export function useScrollTimeline() {
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);
  const [fill, setFill] = useState(0);

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
      if (!els.length) return;
      const mid = window.innerHeight * 0.5;
      let p = 0;
      for (let i = 0; i < els.length; i++) {
        const r = els[i].getBoundingClientRect();
        if (r.top <= mid) {
          p = i + Math.min(Math.max((mid - r.top) / Math.max(r.height, 1), 0), 1);
        }
      }
      p = Math.min(Math.max(p - 0.5, 0), els.length - 1);
      progressRef.current = p;
      setActive((a) => (Math.round(p) !== a ? Math.round(p) : a));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setFill(max > 0 ? window.scrollY / max : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return { progressRef, active, fill };
}
