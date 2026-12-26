import { useState } from "react";
import { useReveal } from "../../hooks/useReveal";

const MODES = [
  {
    id: "telephony",
    left: "Phone.app",
    mid: "ikernel",
    right: "Android",
    note: "hooks MobilePhone dial requests to bridge Phone.app calls to Android.",
  },
  {
    id: "dual-sim",
    left: "Status Bar",
    mid: "ikernel",
    right: "Android",
    note: "publishes Dual-SIM status bar info from stock Android telephony.",
  },
  {
    id: "photos",
    left: "Photos",
    mid: "ikernel",
    right: "MediaStore",
    note: "syncs photos through Android MediaStore.",
  },
] as const;

export function IdroidChapter() {
  const sectionRef = useReveal<HTMLElement>();
  const [idx, setIdx] = useState(0);
  const mode = MODES[idx];

  return (
    <section id="idroid" data-chapter className="chapter ch-idroid rv" ref={sectionRef}>
      <div className="chapter__inner">
        <div className="idx">04</div>
        <h2 className="title">
          <span className="mask">
            <span>iDroid</span>
          </span>
        </h2>
        <p className="sub">fork of tiann/iDroid, which runs ios on android. my part: phone.app dial forwarding, telephony call bridge, dual-sim status bar info and mediastore photos sync.</p>

        <div className="piece dr" data-interactive>
          <div className="dr__path mono">
            <span className="dr__node lit">{mode.left}</span>
            <span className="dr__wire" aria-hidden="true" />
            <span className="dr__node lit">{mode.mid}</span>
            <span className="dr__wire w2" aria-hidden="true" />
            <span className="dr__node lit">{mode.right}</span>
          </div>

          <div className="dr__tabs mono" role="tablist" aria-label="iDroid bridge">
            {MODES.map((m, i) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={idx === i}
                className={idx === i ? "on" : undefined}
                onClick={() => setIdx(i)}
              >
                {m.id}
              </button>
            ))}
          </div>

          <p className="dr__note">{mode.note}</p>
        </div>

        <div className="links">
          <a
            className="ln"
            href="https://github.com/IcecreamplayzYT/iDroid"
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
