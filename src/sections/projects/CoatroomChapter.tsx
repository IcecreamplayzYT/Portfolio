import { useReveal } from "../../hooks/useReveal";

export function CoatroomChapter() {
  const sectionRef = useReveal<HTMLElement>();
  return (
    <section id="coatroom" data-chapter className="chapter ch-coatroom rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">01</div>
        <h2 className="title">
          <span className="mask"><span>Coatroom</span></span>
        </h2>
        <p className="sub">native windows 3d &amp; 2d 4k automotive livery studio.</p>

        <ul className="facts">
          <li>C++20, Direct3D 11, Dear ImGui. windows only.</li>
          <li>loads .obj and .fbx. 3D viewport synced with a 4096×4096 UV canvas.</li>
          <li>bezier pen, mirror preview, layers, 200-step undo.</li>
          <li>4K PNG export and a 1080p photo render (F12).</li>
          <li>offline by default. zero telemetry.</li>
          <li>latest release v1.3.0 adds FBX support.</li>
        </ul>

        <div className="links">
          <a className="ln" href="https://github.com/IcecreamplayzYT/Coatroom" target="_blank" rel="noopener noreferrer">
            github <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
