import { useReveal } from "../../hooks/useReveal";

export function StarlitChapter() {
  const sectionRef = useReveal<HTMLElement>();

  return (
    <section id="starlit" data-chapter className="chapter ch-starlit rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">02</div>
        <h2 className="title">
          <span className="mask">
            <span>starlit</span>
          </span>
        </h2>
        <p className="sub">creative portfolio &amp; profile platform. currently down.</p>

        <div className="piece stl" aria-label="Starlit offline status">
          <div className="stl__meta mono">
            <span>starlit profiles</span>
            <span>offline / standby</span>
          </div>
          <div className="stl__line" aria-hidden="true">
            <span />
          </div>
        </div>

        <ul className="facts">
          <li>built for showcasing creative work.</li>
          <li>role: developer.</li>
          <li>site is currently down.</li>
        </ul>
      </div>
    </section>
  );
}
