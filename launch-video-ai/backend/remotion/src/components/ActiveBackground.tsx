import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const ActiveBackground: React.FC<{ brandColor: string; children: React.ReactNode; variant?: "dark" | "glow" | "brand" | "deep" }> = ({ brandColor, children, variant = "dark" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const angle = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const orbX = 50 + Math.cos(angle) * 15;
  const orbY = 50 + Math.sin(angle) * 10;

  let background = "";

  if (variant === "dark") {
    background = `
      radial-gradient(600px circle at ${orbX}% ${orbY}%, ${brandColor}40 0%, transparent 70%),
      linear-gradient(160deg, #0c0c18 0%, #06060e 50%, #0c0c18 100%)
    `;
  } else if (variant === "glow") {
    background = `
      radial-gradient(500px circle at ${orbX}% ${orbY}%, ${brandColor}55 0%, transparent 60%),
      radial-gradient(400px circle at ${100 - orbX}% ${100 - orbY}%, ${brandColor}30 0%, transparent 60%),
      linear-gradient(135deg, #0e0e20 0%, #080814 50%, #0e0e20 100%)
    `;
  } else if (variant === "brand") {
    background = `
      radial-gradient(700px circle at 50% 50%, ${brandColor}66 0%, transparent 65%),
      linear-gradient(160deg, #08080f 0%, #0a0a16 100%)
    `;
  } else if (variant === "deep") {
    background = `
      radial-gradient(500px circle at 30% 70%, ${brandColor}35 0%, transparent 60%),
      radial-gradient(500px circle at 70% 30%, ${brandColor}20 0%, transparent 60%),
      linear-gradient(180deg, #060610 0%, #0a0a1a 100%)
    `;
  }

  return (
    <AbsoluteFill style={{ background, overflow: "hidden" }}>
      {children}
    </AbsoluteFill>
  );
};
