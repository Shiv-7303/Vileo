import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ActiveBackground } from "../components/ActiveBackground";
import { theme } from "../theme";

interface ProblemSceneProps {
  headline: string;
  screenshotPath?: string;
  brandColor?: string;
}

export const ProblemScene: React.FC<ProblemSceneProps> = ({ headline, screenshotPath, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const textOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const textY = interpolate(frame, [0, 15], [25, 0], { extrapolateRight: "clamp" });

  // DRAMATIC zoom-in: start showing full page, zoom deep into a specific section
  const bgScale = interpolate(frame, [0, durationInFrames], [1, 2.5]);
  // Pan focus point: starts centered, drifts to top-left (hero area of most websites)
  const panX = interpolate(frame, [0, durationInFrames], [50, 30]);
  const panY = interpolate(frame, [0, durationInFrames], [30, 15]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {screenshotPath && (
        <>
          <Img src={screenshotPath} style={{
            position: "absolute", width: "100%", height: "100%",
            objectFit: "cover", objectPosition: `${panX}% ${panY}%`,
            transform: `scale(${bgScale})`,
            transformOrigin: `${panX}% ${panY}%`,
          }} />
          {/* Dark overlay for text readability */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.8) 50%, rgba(0,0,0,0.9) 100%)",
          }} />
        </>
      )}

      {!screenshotPath && <ActiveBackground brandColor={brandColor} variant="glow"><div /></ActiveBackground>}

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80, zIndex: 1 }}>
        <h1 style={{
          opacity: textOpacity, transform: `translateY(${textY}px)`,
          color: "#FFF", fontSize: 78, fontWeight: 800,
          fontFamily: theme.fontFamily, margin: 0,
          textAlign: "center", maxWidth: 1100, lineHeight: 1.15,
          textShadow: "0 4px 30px rgba(0,0,0,0.8)",
        }}>
          {headline}
        </h1>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
