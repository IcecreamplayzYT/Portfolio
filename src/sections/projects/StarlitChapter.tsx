import { useReveal } from "../../hooks/useReveal";

export function StarlitChapter() {
  const sectionRef = useReveal<HTMLElement>();

  return (
    <section id="starlit" data-chapter className="chapter ch-starlit rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">02</div>
        <h2 className="title">
          <span className="mask">
            <span>Starlit</span>
          </span>
        </h2>
        <p className="sub">currently down.</p>

        <div className="piece stl" aria-label="Starlit offline status">
          <div className="stl__meta mono">
            <span>starlit</span>
            <span>offline / standby</span>
          </div>
          <div className="stl__line" aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}
