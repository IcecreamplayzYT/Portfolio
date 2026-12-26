import { CHAPTER_LABELS } from "../data/portfolio";

type Props = {
  active: number;
  fill: number;
};

const IDS = [
  "intro",
  "antigrav-rpc",
  "starlit",
  "anti-nuke",
  "idroid",
  "site-416",
  "animations",
  "neodesigns",
  "about",
  "contact",
];

export function TimelineRail({ active, fill }: Props) {
  const jump = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${fill})` }} aria-hidden="true" />
      <aside className="rail" aria-label="Chapters">
        {CHAPTER_LABELS.map((label, i) => (
          <button
            key={label}
            type="button"
            className={active === i ? "on" : undefined}
            onClick={() => jump(IDS[i])}
            aria-current={active === i ? "true" : undefined}
          >
            <span>
              0{i} {label}
            </span>
            <i />
          </button>
        ))}
      </aside>
    </>
  );
}
