import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

export const PulseButton: React.FC<{ text: string; brandColor: string }> = ({ text, brandColor }) => {
  const frame = useCurrentFrame();

  // Smooth breathing pulse
  const pulse = Math.sin(frame / 12) * 0.04 + 1;
  // Glow intensity oscillation
  const glowIntensity = Math.sin(frame / 15) * 10 + 40;

  return (
    <div style={{
      padding: "28px 80px",
      background: `linear-gradient(135deg, ${brandColor}, ${brandColor}dd)`,
      borderRadius: 100,
      color: "#FFFFFF",
      fontSize: 42,
      fontWeight: 800,
      fontFamily: "Inter, system-ui, sans-serif",
      letterSpacing: 1,
      transform: `scale(${pulse})`,
      boxShadow: `0 0 ${glowIntensity}px ${brandColor}, 0 0 ${glowIntensity * 2}px ${brandColor}66, inset 0 2px 0 rgba(255,255,255,0.2)`,
      border: "1px solid rgba(255,255,255,0.25)",
      textShadow: "0 2px 8px rgba(0,0,0,0.3)",
    }}>
      {text}
    </div>
  );
};
