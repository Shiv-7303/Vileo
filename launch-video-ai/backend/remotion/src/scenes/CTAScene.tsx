import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ActiveBackground, getUsableColor } from "../components/ActiveBackground";
import { PulseButton } from "../components/animations/PulseButton";
import { KineticText } from "../components/animations/KineticText";

interface CTASceneProps {
  headline: string;
  ctaText: string;
  brandColor?: string;
}

export const CTAScene: React.FC<CTASceneProps> = ({ headline, ctaText, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const usableColor = getUsableColor(brandColor);
  const btnOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const btnY = interpolate(frame, [25, 40], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <ActiveBackground brandColor={brandColor} variant="glow">
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 50, alignItems: "center", zIndex: 1 }}>
          <KineticText text={headline} brandColor={usableColor} fontSize={78} />
          <div style={{ opacity: btnOpacity, transform: `translateY(${btnY}px)` }}>
            <PulseButton text={ctaText} brandColor={usableColor} />
          </div>
        </div>
      </AbsoluteFill>
    </ActiveBackground>
  );
};
