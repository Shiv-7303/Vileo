import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// Detect if a hex color is too light for white text
function isLightColor(hex: string): boolean {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5;
}

// If brand color is too light, return a deep version
function getUsableColor(hex: string): string {
  if (isLightColor(hex)) {
    // Extract hue from hex and return a darker saturated version
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    // If it's basically white/gray, fall back to indigo
    if (Math.abs(r - g) < 30 && Math.abs(g - b) < 30) return "#6366F1";
    // Otherwise darken it significantly
    return `rgb(${Math.round(r * 0.3)}, ${Math.round(g * 0.3)}, ${Math.round(b * 0.3)})`;
  }
  return hex;
}

export const ActiveBackground: React.FC<{
  brandColor: string;
  children: React.ReactNode;
  variant?: "dark" | "glow" | "deep" | "brand";
}> = ({ brandColor, children, variant = "dark" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const usableColor = getUsableColor(brandColor);

  const angle = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const orbX = 50 + Math.cos(angle) * 15;
  const orbY = 50 + Math.sin(angle) * 10;

  let background = "";

  if (variant === "dark") {
    background = `
      radial-gradient(600px circle at ${orbX}% ${orbY}%, ${usableColor}40 0%, transparent 70%),
      linear-gradient(160deg, #0c0c18 0%, #06060e 50%, #0c0c18 100%)
    `;
  } else if (variant === "glow") {
    background = `
      radial-gradient(500px circle at ${orbX}% ${orbY}%, ${usableColor}55 0%, transparent 60%),
      radial-gradient(400px circle at ${100 - orbX}% ${100 - orbY}%, ${usableColor}30 0%, transparent 60%),
      linear-gradient(135deg, #0e0e20 0%, #080814 50%, #0e0e20 100%)
    `;
  } else if (variant === "brand") {
    background = `
      radial-gradient(700px circle at 50% 50%, ${usableColor}66 0%, transparent 65%),
      linear-gradient(160deg, #08080f 0%, #0a0a16 100%)
    `;
  } else if (variant === "deep") {
    background = `
      radial-gradient(500px circle at 30% 70%, ${usableColor}35 0%, transparent 60%),
      radial-gradient(500px circle at 70% 30%, ${usableColor}20 0%, transparent 60%),
      linear-gradient(180deg, #060610 0%, #0a0a1a 100%)
    `;
  }

  return (
    <AbsoluteFill style={{ background, overflow: "hidden" }}>
      {children}
    </AbsoluteFill>
  );
};

export { isLightColor, getUsableColor };
