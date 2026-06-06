import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ActiveBackground } from "../components/ActiveBackground";
import { CrossedList } from "../components/animations/CrossedList";
import { theme } from "../theme";

interface GapSceneProps {
  headline: string;
  old_ways?: string[];
  brandColor?: string;
}

export const GapScene: React.FC<GapSceneProps> = ({ headline, old_ways = [], brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const headOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <ActiveBackground brandColor={brandColor} variant="deep">
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 45, alignItems: "center" }}>
          <h1 style={{
            opacity: headOpacity,
            color: "#FFF", fontSize: 55, fontWeight: 700,
            fontFamily: theme.fontFamily, margin: 0, textAlign: "center",
            textShadow: "0 2px 15px rgba(0,0,0,0.5)",
          }}>
            {headline}
          </h1>
          <CrossedList items={old_ways} brandColor={brandColor} />
        </div>
      </AbsoluteFill>
    </ActiveBackground>
  );
};
