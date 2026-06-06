import React from "react";
import { spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const KineticText: React.FC<{
  text: string;
  brandColor: string;
  highlightWord?: string;
  fontSize?: number;
}> = ({ text, brandColor, highlightWord, fontSize = 80 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");

  return (
    <div style={{
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      alignItems: "center",
      gap: 20,
      maxWidth: 1200,
    }}>
      {words.map((word, i) => {
        const delay = i * 5;
        const progress = spring({
          fps,
          frame: frame - delay,
          config: { damping: 10, stiffness: 100, mass: 0.6 },
        });
        const translateY = interpolate(progress, [0, 1], [60, 0]);
        const opacity = interpolate(frame - delay, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

        const isHighlight = highlightWord && word.toLowerCase().includes(highlightWord.toLowerCase());

        return (
          <span
            key={i}
            style={{
              opacity,
              transform: `translateY(${translateY}px)`,
              display: "inline-block",
              color: isHighlight ? brandColor : "#FFFFFF",
              textShadow: isHighlight
                ? `0 0 30px ${brandColor}, 0 4px 15px rgba(0,0,0,0.5)`
                : "0 4px 15px rgba(0,0,0,0.5)",
              fontSize,
              fontWeight: 800,
              fontFamily: "Inter, system-ui, sans-serif",
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
