import { Sequence, Audio } from "remotion";
import React from "react";
import { ActiveBackground } from "./components/ActiveBackground";
import { ProblemScene } from "./scenes/ProblemScene";
import { GapScene } from "./scenes/GapScene";
import { OutcomeScene } from "./scenes/OutcomeScene";
import { RevealScene } from "./scenes/RevealScene";
import { CTAScene } from "./scenes/CTAScene";
import { StatScene } from "./scenes/StatScene";
import { FeatureScene } from "./scenes/FeatureScene";
import { SocialProofScene } from "./scenes/SocialProofScene";

export interface Scene {
  id: number;
  type: string;
  headline?: string;
  subtitle?: string;
  old_ways?: string[];
  product_name?: string;
  tagline?: string;
  ctaText?: string;
  number?: string;
  screenshotPath?: string;
  duration_seconds: number;
}

interface VideoProps {
  scenes: Scene[];
  brandColor?: string;
  voicePath?: string;
}

const bgVariants = ["dark", "glow", "deep", "brand"] as const;

export const MainVideo: React.FC<VideoProps> = ({
  scenes = [],
  brandColor = "#6366F1",
  voicePath,
}) => {
  let currentOffset = 0;

  // Find the screenshot path from any scene that has it (set by compositor)
  const screenshotPath = scenes.find(s => s.screenshotPath)?.screenshotPath || "";

  return (
    <div style={{ flex: 1, backgroundColor: "#000" }}>
      {scenes.map((scene, index) => {
        const fromFrame = currentOffset;
        const durationInFrames = Math.round(scene.duration_seconds * 30);
        currentOffset += durationInFrames;

        const bgVariant = bgVariants[index % bgVariants.length];

        return (
          <Sequence key={scene.id || index} from={fromFrame} durationInFrames={durationInFrames}>

            {scene.type === "hook" && (
              <ActiveBackground brandColor={brandColor} variant="glow">
                <div style={{
                  width: "100%", height: "100%",
                  display: "flex", justifyContent: "center", alignItems: "center", padding: 80,
                }}>
                  <h1 style={{
                    color: "#FFF", fontSize: 90, fontWeight: 900,
                    fontFamily: "Inter, system-ui, sans-serif",
                    textAlign: "center", maxWidth: 1100, lineHeight: 1.1,
                    textShadow: `0 0 40px ${brandColor}66, 0 4px 20px rgba(0,0,0,0.5)`,
                  }}>
                    {scene.headline}
                  </h1>
                </div>
              </ActiveBackground>
            )}

            {scene.type === "problem" && (
              <ProblemScene headline={scene.headline || ""} screenshotPath={screenshotPath} brandColor={brandColor} />
            )}

            {scene.type === "stat" && (
              <StatScene number={scene.number || ""} subtitle={scene.subtitle || ""} brandColor={brandColor} />
            )}

            {scene.type === "gap" && (
              <GapScene headline={scene.headline || ""} old_ways={scene.old_ways} brandColor={brandColor} />
            )}

            {scene.type === "feature" && (
              <FeatureScene
                headline={scene.headline || ""}
                subtitle={scene.subtitle || ""}
                screenshotPath={screenshotPath}
                brandColor={brandColor}
              />
            )}

            {scene.type === "outcome" && (
              <OutcomeScene headline={scene.headline || ""} brandColor={brandColor} />
            )}

            {scene.type === "social_proof" && (
              <ActiveBackground brandColor={brandColor} variant="deep">
                <SocialProofScene headline={scene.headline || ""} subtitle={scene.subtitle} brandColor={brandColor} />
              </ActiveBackground>
            )}

            {scene.type === "reveal" && (
              <RevealScene
                product_name={scene.product_name || ""}
                tagline={scene.tagline || ""}
                screenshotPath={scene.screenshotPath || screenshotPath}
                brandColor={brandColor}
              />
            )}

            {scene.type === "cta" && (
              <CTAScene headline={scene.headline || ""} ctaText={scene.ctaText || "Get Started"} brandColor={brandColor} />
            )}

          </Sequence>
        );
      })}

      {voicePath && <Audio src={voicePath} volume={1.0} />}
    </div>
  );
};
