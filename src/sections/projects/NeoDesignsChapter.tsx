import { useState } from "react";
import { useReveal } from "../../hooks/useReveal";

const PAGES = ["overview", "settings", "databases", "locations", "nests", "mounts", "nodes", "servers", "users"] as const;

export function NeoDesignsChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [page, setPage] = useState<(typeof PAGES)[number]>("overview");
  const [modal, setModal] = useState(false);

  return (
    <section id="neodesigns" data-chapter className="chapter ch-neo rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">04</div>
        <h2 className="title">
          <span className="mask"><span>NeoDesigns Panel</span></span>
        </h2>
        <p className="sub">monochrome dark overhaul of pterodactyl&apos;s admin &amp; server panel.</p>

        <div className="piece nx" data-interactive>
          <aside className="nx__side">
            {PAGES.map((p) => (
              <button key={p} type="button" className={page === p ? "on" : undefined} onClick={() => setPage(p)}>{p}</button>
            ))}
          </aside>
          <div className="nx__main">
            <header className="nx__head">
              <div>
                <h3>{page}</h3>
                <span className="mono">/admin{page === "overview" ? "" : `/${page}`}</span>
              </div>
              <button type="button" className="nx__btn" onClick={() => setModal(true)}>open modal</button>
            </header>
            <div className="nx__rows" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={`${page}${i}`} style={{ animationDelay: `${i * 50}ms` }}>
                  <i style={{ width: `${34 + ((i * 17 + page.length * 7) % 40)}%` }} />
                  <i style={{ width: `${10 + ((i * 11 + page.length * 5) % 16)}%` }} />
                </div>
              ))}
            </div>
            {modal && (
              <div className="nx__scrim" onClick={() => setModal(false)}>
                <div className="nx__modal" onClick={(e) => e.stopPropagation()}>
                  <h4>frosted modal</h4>
                  <p>black/60 scrim with backdrop blur. panel at 90% with blur, white/10 border.</p>
                  <button type="button" className="nx__btn" onClick={() => setModal(false)}>close</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <ul className="facts">
          <li>black canvas, #0a0a0a panels, 1px #1f1f1f hairlines.</li>
          <li>no pill badges. no cards inside cards.</li>
          <li>built on pterodactyl. the admin ui is a react spa.</li>
        </ul>

        <div className="links">
          <a className="ln" href="https://github.com/IcecreamplayzYT/Panel" target="_blank" rel="noopener noreferrer">
            github <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
