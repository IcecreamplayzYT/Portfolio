import { useEffect, useRef } from "react";

type Props = { name: string };

export function HeroSection({ name }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => ref.current?.classList.add("in"));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section id="intro" data-chapter className="chapter hero rv" ref={ref}>
      <div className="chapter__inner">
        <h1 className="hero__name">
          <span className="mask">
            <span>{name}</span>
          </span>
        </h1>
        <p className="hero__line">
          uk developer &amp; r6 animator. i build systems bridges, web apps and bots.
        </p>
      </div>
      <div className="hero__cue" aria-hidden="true">
        <i />
        <span>scroll</span>
      </div>
    </section>
  );
}
