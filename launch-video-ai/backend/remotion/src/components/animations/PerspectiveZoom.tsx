import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const PerspectiveZoom: React.FC<{ src: string; brandColor: string }> = ({ src, brandColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 3D reveal with spring
  const progress = spring({ fps, frame, config: { damping: 14, mass: 1 }, durationInFrames: 50 });
  
  const scale = interpolate(progress, [0, 1], [0.6, 1]);
  const rotateX = interpolate(progress, [0, 1], [30, 0]);
  const translateY = interpolate(progress, [0, 1], [150, 0]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  return (
    <div style={{
      opacity,
      transform: `perspective(1200px) rotateX(${rotateX}deg) scale(${scale}) translateY(${translateY}px)`,
      width: "90%",
      maxWidth: 1400,
      height: 700,
      borderRadius: 24,
      overflow: "hidden",
      backgroundColor: "#111",
      border: "1px solid rgba(255,255,255,0.1)",
      boxShadow: `0 20px 60px -15px rgba(0,0,0,0.7), 0 0 40px ${brandColor}33`,
      position: "relative",
    }}>
      {/* MacOS style bar */}
      <div style={{ height: 36, backgroundColor: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", padding: "0 16px", gap: 8 }}>
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27C93F" }} />
      </div>
      <Img src={src} style={{ width: "100%", height: "calc(100% - 36px)", objectFit: "cover", objectPosition: "top" }} />
    </div>
  );
};
