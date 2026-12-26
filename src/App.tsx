import { useEffect, useState } from "react";
import { StageCanvas } from "./components/StageCanvas";
import { TimelineRail } from "./components/TimelineRail";
import { TopNav } from "./components/TopNav";
import { useScrollTimeline } from "./hooks/useScrollTimeline";
import { AboutSection } from "./sections/AboutSection";
import { ContactSection } from "./sections/ContactSection";
import { HeroSection } from "./sections/HeroSection";
import { AnimationsChapter } from "./sections/projects/AnimationsChapter";
import { AntigravRpcChapter } from "./sections/projects/AntigravRpcChapter";
import { AntiNukeChapter } from "./sections/projects/AntiNukeChapter";
import { IdroidChapter } from "./sections/projects/IdroidChapter";
import { Site416Chapter } from "./sections/projects/Site416Chapter";
import { StarlitChapter } from "./sections/projects/StarlitChapter";

export function App() {
  const { progressRef, active, fill } = useScrollTimeline();
  const [fakeMode, setFakeMode] = useState(false);
  const name = fakeMode ? "fakeice" : "realice";

  useEffect(() => {
    document.title = name;
  }, [name]);

  return (
    <>
      <StageCanvas progressRef={progressRef} />
      <div className="grain" aria-hidden="true" />
      <TopNav name={name} onToggleFake={() => setFakeMode((f) => !f)} />
      <TimelineRail active={active} fill={fill} />
      <main>
        <HeroSection name={name} />
        <AntigravRpcChapter />
        <StarlitChapter />
        <AntiNukeChapter />
        <IdroidChapter />
        <Site416Chapter />
        <AnimationsChapter />
        <AboutSection />
        <ContactSection name={name} />
      </main>
    </>
  );
}
