import { Sequence, Audio } from "remotion";
import React from "react";
import { HeroScene } from "./scenes/HeroScene";
import { FeatureScene } from "./scenes/FeatureScene";
import { BenefitScene } from "./scenes/BenefitScene";
import { CTAScene } from "./scenes/CTAScene";

export interface Scene {
  id: number;
  type: "hero" | "feature" | "benefit" | "cta";
  headline: string;
  subtitle?: string;
  bullets?: string[];
  ctaText?: string;
  screenshotPath?: string;
  duration_seconds: number;
}

interface MainVideoProps {
  scenes: Scene[];
  voicePath?: string;
}

export const MainVideo: React.FC<MainVideoProps> = ({
  scenes = [],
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
            {scene.type === "hero" && (
              <HeroScene
                headline={scene.headline}
                subtitle={scene.subtitle || ""}
                screenshotPath={scene.screenshotPath}
              />
            )}
            {scene.type === "feature" && (
              <FeatureScene
                headline={scene.headline}
                subtitle={scene.subtitle || ""}
                screenshotPath={scene.screenshotPath}
              />
            )}
            {scene.type === "benefit" && (
              <BenefitScene
                headline={scene.headline}
                bullets={scene.bullets || []}
              />
            )}
            {scene.type === "cta" && (
              <CTAScene
                headline={scene.headline}
                ctaText={scene.ctaText || "Get Started"}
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
