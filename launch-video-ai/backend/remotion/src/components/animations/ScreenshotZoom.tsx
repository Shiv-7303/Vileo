import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface ScreenshotZoomProps {
  src: string;
  brandColor: string;
  zoomStart?: number;
  zoomEnd?: number;
  focusX?: string;
  focusY?: string;
}

export const ScreenshotZoom: React.FC<ScreenshotZoomProps> = ({
  src, brandColor,
  zoomStart = 1, zoomEnd = 1.4,
  focusX = "50%", focusY = "30%"
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [zoomStart, zoomEnd]);
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{
      opacity,
      width: "85%", maxWidth: 1200, height: 550,
      borderRadius: 20, overflow: "hidden",
      border: "1px solid rgba(255,255,255,0.1)",
      boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 30px ${brandColor}22`,
      position: "relative",
    }}>
      <div style={{
        height: 32, backgroundColor: "rgba(255,255,255,0.04)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", padding: "0 14px", gap: 7,
      }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
        <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
        <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#27C93F" }} />
      </div>
      <div style={{ overflow: "hidden", height: "calc(100% - 32px)" }}>
        <Img src={src} style={{
          width: "100%", height: "100%",
          objectFit: "cover", objectPosition: `${focusX} ${focusY}`,
          transform: `scale(${scale})`,
          transformOrigin: `${focusX} ${focusY}`,
        }} />
      </div>
    </div>
  );
};
