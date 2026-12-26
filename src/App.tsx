import { StageCanvas } from "./components/StageCanvas";
import { TimelineRail } from "./components/TimelineRail";
import { TopNav } from "./components/TopNav";
import { useScrollTimeline } from "./hooks/useScrollTimeline";
import { AboutSection } from "./sections/AboutSection";
import { ContactSection } from "./sections/ContactSection";
import { HeroSection } from "./sections/HeroSection";
import { AntigravRpcChapter } from "./sections/projects/AntigravRpcChapter";
import { AntiNukeChapter } from "./sections/projects/AntiNukeChapter";
import { CoatroomChapter } from "./sections/projects/CoatroomChapter";
import { IdroidChapter } from "./sections/projects/IdroidChapter";
import { NeoDesignsChapter } from "./sections/projects/NeoDesignsChapter";
import { Site416Chapter } from "./sections/projects/Site416Chapter";

export function App() {
  const { progressRef, active, fill } = useScrollTimeline();

  return (
    <>
      <StageCanvas progressRef={progressRef} />
      <div className="grain" aria-hidden="true" />
      <TopNav />
      <TimelineRail active={active} fill={fill} />
      <main>
        <HeroSection />
        <CoatroomChapter />
        <AntigravRpcChapter />
        <IdroidChapter />
        <NeoDesignsChapter />
        <Site416Chapter />
        <AntiNukeChapter />
        <AboutSection />
        <ContactSection />
      </main>
    </>
  );
}
