import { useLondonTime } from "../hooks/useLondonTime";

export function TopNav() {
  const time = useLondonTime();

  return (
    <header className="nav">
      <a href="#intro" className="nav__mark">
        realice
      </a>
      <nav className="nav__links" aria-label="Primary">
        <a href="#coatroom">work</a>
        <a href="#about">about</a>
        <a href="#contact">contact</a>
      </nav>
      <span className="nav__time mono" aria-label="London local time">
        london {time}
      </span>
    </header>
  );
}
