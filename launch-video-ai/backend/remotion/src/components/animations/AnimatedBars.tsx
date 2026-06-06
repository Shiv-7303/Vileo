import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface AnimatedBarsProps {
  values: number[];
  labels: string[];
  brandColor: string;
}

export const AnimatedBars: React.FC<AnimatedBarsProps> = ({ values, labels, brandColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const maxVal = Math.max(...values, 1);

  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 30, height: 300, justifyContent: "center" }}>
      {values.map((val, i) => {
        const delay = i * 8;
        const progress = spring({ fps, frame: frame - delay, config: { damping: 12, mass: 0.8 }, durationInFrames: 35 });
        const height = interpolate(progress, [0, 1], [0, (val / maxVal) * 250]);
        const opacity = interpolate(progress, [0, 0.3], [0, 1]);

        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity }}>
            <div style={{
              fontSize: 22, fontWeight: 700, color: "#FFF",
              fontFamily: "Inter, system-ui, sans-serif",
            }}>
              {val}%
            </div>
            <div style={{
              width: 70, height, borderRadius: 8,
              background: `linear-gradient(to top, ${brandColor}, ${brandColor}aa)`,
              boxShadow: `0 0 20px ${brandColor}44`,
            }} />
            <div style={{
              fontSize: 16, fontWeight: 500, color: "rgba(255,255,255,0.5)",
              fontFamily: "Inter, system-ui, sans-serif",
              textAlign: "center", maxWidth: 90,
            }}>
              {labels[i]}
            </div>
          </div>
        );
      })}
    </div>
  );
};
