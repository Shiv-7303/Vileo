import { registerRoot, Composition, getInputProps } from "remotion";
import React from "react";
import { MainVideo, Scene } from "./Video";

const Root: React.FC = () => {
  // Retrieve properties passed from Python compositor CLI call
  const props = getInputProps() as { scenes?: Scene[]; voicePath?: string };
  const scenes = props.scenes || [];
  
  // Calculate total duration in frames at 30 fps
  const totalFrames = scenes.reduce(
    (sum, scene) => sum + Math.round((scene.duration_seconds || 5) * 30),
    0
  ) || 150; // Fallback to 5 seconds (150 frames) if props are empty during initial scan

  return (
    <Composition
      id="LaunchVideo"
      component={MainVideo}
      durationInFrames={totalFrames}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        scenes: [] as Scene[],
        voicePath: "",
      }}
    />
  );
};

registerRoot(Root);
