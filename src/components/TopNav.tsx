import { useEffect, useRef, useState } from "react";
import { useLondonTime } from "../hooks/useLondonTime";
import { attachLiquidGlassNav } from "../lib/liquidGlassNav";
import { dispatchStageEvent } from "../scene/stageEvents";

type Props = {
  name: string;
  onToggleFake: () => void;
};

const fmtElapsed = (sec: number) => {
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
};

export function TopNav({ name, onToggleFake }: Props) {
  const time = useLondonTime();
  const glassRef = useRef<HTMLDivElement>(null);

  // Easter egg #2: click "realice" 5x -> site-wide fakeice + goofy wobbly wireframe space
  const markClicks = useRef<number[]>([]);

  // Easter egg #4: click london clock 3x -> live "wasted HH:MM:SS here" counter
  const clockClicks = useRef<number[]>([]);
  const [goofyClock, setGoofyClock] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const el = glassRef.current;
    if (!el) return;
    return attachLiquidGlassNav(el);
  }, []);

  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const onMarkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const now = Date.now();
    markClicks.current = [...markClicks.current.filter((t) => now - t < 5000), now];
    if (markClicks.current.length >= 2) {
      e.preventDefault();
    }
    if (markClicks.current.length >= 5) {
      markClicks.current = [];
      onToggleFake();
      dispatchStageEvent("wireframe");
    }
  };

  const onClockClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const now = Date.now();
    clockClicks.current = [...clockClicks.current.filter((t) => now - t < 4000), now];
    if (e.detail >= 3 || clockClicks.current.length >= 3) {
      clockClicks.current = [];
      setGoofyClock((m) => !m);
    }
  };

  return (
    <header className="nav">
      <div ref={glassRef} className="nav__glass" aria-hidden="true" />
      <a href="#intro" className="nav__mark" onClick={onMarkClick}>
        {name}
      </a>
      <nav className="nav__links" aria-label="Primary">
        <a href="#antigrav-rpc">work</a>
        <a href="#about">about</a>
        <a href="#contact">contact</a>
      </nav>
      <button
        type="button"
        className="nav__time mono"
        onClick={onClockClick}
        aria-label={goofyClock ? "Time spent on this page" : "London local time"}
      >
        {goofyClock ? `wasted ${fmtElapsed(elapsed)} here` : `london ${time}`}
      </button>
    </header>
  );
}
