import { useState } from "react";
import { useReveal } from "../../hooks/useReveal";

const CONTROLLERS = [
  { name: "DatabaseHostController", path: "AdminApi/DatabaseHostController.php" },
  { name: "LocationController", path: "AdminApi/LocationController.php" },
  { name: "MountController", path: "AdminApi/MountController.php" },
  { name: "EggController", path: "AdminApi/EggController.php" },
  { name: "ApiKeyController", path: "AdminApi/ApiKeyController.php" },
] as const;

export function NeoDesignsChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [selected, setSelected] = useState(0);

  return (
    <section id="neodesigns" data-chapter className="chapter ch-neo rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">04</div>
        <h2 className="title">
          <span className="mask">
            <span>NeoDesigns Panel</span>
          </span>
        </h2>
        <p className="sub">monochrome dark overhaul of pterodactyl&apos;s admin &amp; server panel.</p>

        <div className="piece neo" data-interactive>
          <div className="neo__head mono">
            <span>/admin</span>
            <span>app/Http/Controllers</span>
          </div>
          {CONTROLLERS.map((ctrl, i) => (
            <button
              key={ctrl.name}
              type="button"
              className={`neo__row${selected === i ? " on" : ""}`}
              onClick={() => setSelected(i)}
            >
              <span>{ctrl.name}</span>
              <span className="mono">{ctrl.path}</span>
            </button>
          ))}
        </div>

        <div className="links">
          <a
            className="ln"
            href="https://github.com/IcecreamplayzYT/Panel"
            target="_blank"
            rel="noopener noreferrer"
          >
            github <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
