import { useReveal } from "../hooks/useReveal";

export function AboutSection() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="about" data-chapter className="chapter rv" ref={ref}>
      <div className="chapter__inner">
        <div className="idx">07</div>
        <h2 className="title">
          <span className="mask">
            <span>about</span>
          </span>
        </h2>
        <p className="about__body">
          uk developer &amp; r6 animator building whatever catches my interest,{" "}
          <span>from systems bridges to web apps and bots.</span>
        </p>
      </div>
    </section>
  );
}
