import { useReveal } from "../../hooks/useReveal";

export function AntiNukeChapter() {
  const sectionRef = useReveal<HTMLElement>();

  return (
    <section id="anti-nuke" data-chapter className="chapter ch-anb rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">03</div>
        <h2 className="title">
          <span className="mask">
            <span>Anti Nuke Bot</span>
          </span>
        </h2>
        <p className="sub">discord server protection. i manage it.</p>

        <div className="piece anb2">
          <div className="anb2__row">
            <b>22.5k</b>
            <span>servers</span>
          </div>
          <div className="anb2__row">
            <b>2m</b>
            <span>users</span>
          </div>
        </div>

        <div className="links">
          <a className="ln" href="https://discord.gg/R8jdmteT7X" target="_blank" rel="noopener noreferrer">
            discord <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
