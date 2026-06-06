import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface CrossedListProps {
  items: string[];
  brandColor: string;
}

export const CrossedList: React.FC<CrossedListProps> = ({ items, brandColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
      {items.map((item, i) => {
        const delay = 10 + i * 15;
        const textProgress = spring({ fps, frame: frame - delay, config: { damping: 12 }, durationInFrames: 20 });
        const textOpacity = interpolate(textProgress, [0, 1], [0, 1]);
        const textX = interpolate(textProgress, [0, 1], [-40, 0]);

        // Strike line draws AFTER text appears
        const strikeDelay = delay + 15;
        const strikeWidth = interpolate(frame - strikeDelay, [0, 12], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

        // After strike, text dims
        const dimOpacity = frame > strikeDelay + 12 ? 0.4 : 1;

        return (
          <div key={i} style={{
            opacity: textOpacity * dimOpacity,
            transform: `translateX(${textX}px)`,
            position: "relative",
            padding: "14px 40px",
            borderRadius: 12,
            backgroundColor: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}>
            <span style={{
              color: "#FFF", fontSize: 32, fontWeight: 600,
              fontFamily: "Inter, system-ui, sans-serif",
            }}>
              {item}
            </span>
            {/* Red strike-through line */}
            <div style={{
              position: "absolute", top: "50%", left: "5%",
              height: 3, width: `${strikeWidth * 0.9}%`,
              backgroundColor: "#EF4444",
              transform: "translateY(-50%)",
              borderRadius: 3,
              boxShadow: "0 0 8px #EF444466",
            }} />
          </div>
        );
      })}
    </div>
  );
};
