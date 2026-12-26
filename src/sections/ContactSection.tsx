import { useRef, useState } from "react";
import { EMAIL, SOCIALS } from "../data/portfolio";
import { useReveal } from "../hooks/useReveal";

type Props = { name: string };

export function ContactSection({ name }: Props) {
  const ref = useReveal<HTMLElement>();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  const onCopy = () => {
    navigator.clipboard?.writeText(EMAIL).catch(() => {});
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setCopied(false);
    requestAnimationFrame(() => {
      setCopied(true);
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    });
  };

  return (
    <>
      <section id="contact" data-chapter className="chapter rv" ref={ref}>
        <div className="chapter__inner">
          <div className="idx">08</div>
          <h2 className="title">
            <span className="mask">
              <span>contact</span>
            </span>
          </h2>

          <div className="contact__mail">
            <a className="contact__addr" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            <button
              type="button"
              className={`copy mono${copied ? " done" : ""}`}
              onClick={onCopy}
            >
              <span className="copy__label">{copied ? "copied" : "copy email"}</span>
            </button>
          </div>

          <div className="socials">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                className="ln"
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.label} <span>→</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="foot mono">
        <span>{name}</span>
        <span>uk</span>
      </footer>
    </>
  );
}
