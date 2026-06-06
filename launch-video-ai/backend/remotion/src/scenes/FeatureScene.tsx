import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ActiveBackground } from "../components/ActiveBackground";
import { ScreenshotZoom } from "../components/animations/ScreenshotZoom";
import { theme } from "../theme";

interface FeatureSceneProps {
  headline: string;
  subtitle: string;
  screenshotPath?: string;
  brandColor?: string;
}

export const FeatureScene: React.FC<FeatureSceneProps> = ({ headline, subtitle, screenshotPath, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textProgress = spring({ fps, frame, config: { damping: 12 }, durationInFrames: 25 });
  const textX = interpolate(textProgress, [0, 1], [-40, 0]);
  const textOpacity = interpolate(textProgress, [0, 1], [0, 1]);

  const imgDelay = 10;
  const imgOpacity = interpolate(frame - imgDelay, [0, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const imgScale = interpolate(frame - imgDelay, [0, 20], [0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <ActiveBackground brandColor={brandColor} variant="dark">
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: 70, gap: 50 }}>
        {/* Left: Text */}
        <div style={{
          flex: 1, opacity: textOpacity, transform: `translateX(${textX}px)`,
          display: "flex", flexDirection: "column", gap: 16,
        }}>
          {/* Accent line */}
          <div style={{
            width: 50, height: 4, borderRadius: 4,
            backgroundColor: brandColor, boxShadow: `0 0 10px ${brandColor}88`,
          }} />
          <h1 style={{
            color: "#FFF", fontSize: 58, fontWeight: 800,
            fontFamily: theme.fontFamily, margin: 0, lineHeight: 1.15,
          }}>
            {headline}
          </h1>
          <p style={{
            color: "rgba(255,255,255,0.55)", fontSize: 28, fontWeight: 500,
            fontFamily: theme.fontFamily, margin: 0, lineHeight: 1.4,
          }}>
            {subtitle}
          </p>
        </div>

        {/* Right: Screenshot */}
        {screenshotPath && (
          <div style={{ flex: 1, opacity: imgOpacity, transform: `scale(${imgScale})`, display: "flex", justifyContent: "center" }}>
            <ScreenshotZoom src={screenshotPath} brandColor={brandColor} zoomStart={1} zoomEnd={1.15} focusX="50%" focusY="40%" />
          </div>
        )}
      </AbsoluteFill>
    </ActiveBackground>
  );
};
