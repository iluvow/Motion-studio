import { Composition } from "remotion";
import { calculateLyricMetadata, LyricEdit } from "./lyric/LyricEdit";
import type { LyricEditProps } from "./lyric/types";

// Same edit, two canvases: 9:16 for Shorts/Reels/TikTok and 1:1, which the lyric-edit
// field research found to dominate top-performing TikTok edits (A/B it).
export const RemotionRoot: React.FC = () => {
  const defaults: LyricEditProps = { song: "driving-ambition" };
  return (
    <>
      <Composition
        id="LyricEdit"
        component={LyricEdit}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={300}
        defaultProps={defaults}
        calculateMetadata={calculateLyricMetadata}
      />
      <Composition
        id="LyricEditSquare"
        component={LyricEdit}
        width={1080}
        height={1080}
        fps={30}
        durationInFrames={300}
        defaultProps={defaults}
        calculateMetadata={calculateLyricMetadata}
      />
    </>
  );
};
