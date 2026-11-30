import { Composition } from "remotion";
import { FPS, TOTAL_SECONDS } from "./song02/cues";
import { Song02 } from "./song02/Song02";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Song02"
    component={Song02}
    width={1080}
    height={1080}
    fps={FPS}
    durationInFrames={Math.round(TOTAL_SECONDS * FPS)}
  />
);
