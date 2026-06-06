import { interpolate, useCurrentFrame, AbsoluteFill, Sequence } from "remotion";
import React from "react";
import { theme } from "../theme";

interface GapSceneProps {
  headline: string;
  old_ways?: string[];
  brandColor?: string;
}

export const GapScene: React.FC<GapSceneProps> = ({ headline, old_ways = [], brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  
  // Fade in the headline
  const headlineOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ width: "100%", maxWidth: 1000, display: "flex", flexDirection: "column", gap: 60 }}>
        
        <h1 style={{ opacity: headlineOpacity, color: theme.textMuted, fontSize: 60, fontFamily: theme.fontFamily, margin: 0, textAlign: "center" }}>
          {headline}
        </h1>

        <div style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "center" }}>
          {old_ways.map((way, idx) => {
            // Stagger the appearance of each "old way"
            const startFrame = 20 + idx * 20;
            const itemOpacity = interpolate(frame, [startFrame, startFrame + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            
            // Strike-through animation for dramatic effect
            const strikeProgress = interpolate(frame, [startFrame + 15, startFrame + 30], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

            return (
              <div key={idx} style={{ opacity: itemOpacity, position: "relative", display: "inline-block" }}>
                <p style={{ color: theme.textDim, fontSize: 50, fontFamily: theme.fontFamily, margin: 0, fontWeight: "bold" }}>
                  {way}
                </p>
                {/* Red strike-through to show it's failing/bad */}
                <div style={{
                  position: "absolute",
                  top: "50%",
                  left: 0,
                  height: 6,
                  width: `${strikeProgress}%`,
                  backgroundColor: "#EF4444",
                  transform: "translateY(-50%)",
                  borderRadius: 3
                }} />
              </div>
            );
          })}
        </div>

      </div>
    </AbsoluteFill>
  );
};
