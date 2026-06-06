import { Sequence, Audio } from "remotion";
import React from "react";
import { ProblemScene } from "./scenes/ProblemScene";
import { GapScene } from "./scenes/GapScene";
import { OutcomeScene } from "./scenes/OutcomeScene";
import { RevealScene } from "./scenes/RevealScene";
import { CTAScene } from "./scenes/CTAScene";

export interface Scene {
  id: number;
  type: "problem" | "gap" | "outcome" | "reveal" | "cta";
  headline: string;
  old_ways?: string[];
  product_name?: string;
  tagline?: string;
  ctaText?: string;
  screenshotPath?: string;
  duration_seconds: number;
}

interface VideoProps {
  scenes: Scene[];
  brandColor?: string;
  voicePath?: string;
}

export const MainVideo: React.FC<VideoProps> = ({
  scenes = [],
  brandColor = "#6366F1",
  voicePath,
}) => {
  let currentOffset = 0;

  return (
    <div style={{ flex: 1, backgroundColor: "#000000" }}>
      {/* Dynamic Scenes Sequencing */}
      {scenes.map((scene, index) => {
        const fromFrame = currentOffset;
        const durationInFrames = Math.round(scene.duration_seconds * 30);
        currentOffset += durationInFrames;

        return (
          <Sequence
            key={scene.id || index}
            from={fromFrame}
            durationInFrames={durationInFrames}
          >
            {scene.type === "problem" && (
              <ProblemScene
                headline={scene.headline}
                brandColor={brandColor}
              />
            )}
            
            {scene.type === "gap" && (
              <GapScene
                headline={scene.headline}
                old_ways={scene.old_ways}
                brandColor={brandColor}
              />
            )}
            
            {scene.type === "outcome" && (
              <OutcomeScene
                headline={scene.headline}
                brandColor={brandColor}
              />
            )}
            
            {scene.type === "reveal" && (
              <RevealScene
                product_name={scene.product_name || ""}
                tagline={scene.tagline || ""}
                screenshotPath={scene.screenshotPath}
                brandColor={brandColor}
              />
            )}
            
            {scene.type === "cta" && (
              <CTAScene
                headline={scene.headline}
                ctaText={scene.ctaText || "Get Started"}
                brandColor={brandColor}
              />
            )}
          </Sequence>
        );
      })}

      {/* Voiceover Track */}
      {voicePath && (
        <Audio src={voicePath} volume={1.0} />
      )}
    </div>
  );
};
