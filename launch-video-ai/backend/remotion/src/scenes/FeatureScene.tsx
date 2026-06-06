import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ActiveBackground } from "../components/ActiveBackground";
import { theme } from "../theme";

interface FeatureSceneProps {
  headline: string;
  subtitle: string;
  screenshotPath?: string;
  brandColor?: string;
}

export const FeatureScene: React.FC<FeatureSceneProps> = ({ headline, subtitle, screenshotPath, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const textProgress = spring({ fps, frame, config: { damping: 12 }, durationInFrames: 25 });
  const textX = interpolate(textProgress, [0, 1], [-30, 0]);
  const textOpacity = interpolate(textProgress, [0, 1], [0, 1]);

  const imgOpacity = interpolate(frame, [8, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  
  // Dramatic zoom-in on the right screenshot: zooms into a feature area
  const imgScale = interpolate(frame, [8, durationInFrames], [1, 1.8]);
  const imgPanY = interpolate(frame, [8, durationInFrames], [20, 40]);

  return (
    <ActiveBackground brandColor={brandColor} variant="dark">
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: 70, gap: 50 }}>
        {/* Left: Text */}
        <div style={{
          flex: 1, opacity: textOpacity, transform: `translateX(${textX}px)`,
          display: "flex", flexDirection: "column", gap: 16,
        }}>
          <div style={{ width: 50, height: 4, borderRadius: 4, backgroundColor: brandColor }} />
          <h1 style={{
            color: "#FFF", fontSize: 55, fontWeight: 800,
            fontFamily: theme.fontFamily, margin: 0, lineHeight: 1.15,
          }}>
            {headline}
          </h1>
          <p style={{
            color: "rgba(255,255,255,0.55)", fontSize: 26, fontWeight: 500,
            fontFamily: theme.fontFamily, margin: 0, lineHeight: 1.4,
          }}>
            {subtitle}
          </p>
        </div>

        {/* Right: Screenshot with zoom-in motion graphic */}
        {screenshotPath && (
          <div style={{
            flex: 1, opacity: imgOpacity,
            borderRadius: 16, overflow: "hidden", height: 450,
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 15px 40px rgba(0,0,0,0.5)",
          }}>
            <Img src={screenshotPath} style={{
              width: "100%", height: "100%",
              objectFit: "cover",
              objectPosition: `50% ${imgPanY}%`,
              transform: `scale(${imgScale})`,
              transformOrigin: `50% ${imgPanY}%`,
            }} />
          </div>
        )}
      </AbsoluteFill>
    </ActiveBackground>
  );
};
