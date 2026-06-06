import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const PerspectiveZoom: React.FC<{ src: string; brandColor: string }> = ({ src, brandColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 3D flip-in reveal
  const progress = spring({ fps, frame, config: { damping: 14, mass: 1 }, durationInFrames: 50 });
  const scale = interpolate(progress, [0, 1], [0.6, 1]);
  const rotateX = interpolate(progress, [0, 1], [30, 0]);
  const translateY = interpolate(progress, [0, 1], [150, 0]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  // After the flip, zoom into the screenshot
  const postZoom = interpolate(frame, [50, durationInFrames], [1, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const postPanY = interpolate(frame, [50, durationInFrames], [0, 15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{
      opacity,
      transform: `perspective(1200px) rotateX(${rotateX}deg) scale(${scale}) translateY(${translateY}px)`,
      width: "90%", maxWidth: 1400, height: 650,
      borderRadius: 24, overflow: "hidden",
      backgroundColor: "#111",
      border: "1px solid rgba(255,255,255,0.1)",
      boxShadow: `0 20px 60px -15px rgba(0,0,0,0.7), 0 0 40px ${brandColor}33`,
      position: "relative",
    }}>
      <div style={{
        height: 36, backgroundColor: "rgba(255,255,255,0.04)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", padding: "0 16px", gap: 8,
      }}>
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27C93F" }} />
      </div>
      <div style={{ overflow: "hidden", height: "calc(100% - 36px)" }}>
        <Img src={src} style={{
          width: "100%", height: "100%",
          objectFit: "cover", objectPosition: `50% ${postPanY}%`,
          transform: `scale(${postZoom})`,
          transformOrigin: `50% ${postPanY}%`,
        }} />
      </div>
    </div>
  );
};
