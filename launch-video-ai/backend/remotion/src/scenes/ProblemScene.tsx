import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ActiveBackground } from "../components/ActiveBackground";
import { ScreenshotZoom } from "../components/animations/ScreenshotZoom";
import { theme } from "../theme";

interface ProblemSceneProps {
  headline: string;
  screenshotPath?: string;
  brandColor?: string;
}

export const ProblemScene: React.FC<ProblemSceneProps> = ({ headline, screenshotPath, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const textOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const textY = interpolate(frame, [0, 15], [25, 0], { extrapolateRight: "clamp" });

  return (
    <ActiveBackground brandColor={brandColor} variant="glow">
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 60 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 35 }}>
          <h1 style={{
            opacity: textOpacity, transform: `translateY(${textY}px)`,
            color: "#FFF", fontSize: 70, fontWeight: 800,
            fontFamily: theme.fontFamily, margin: 0,
            textAlign: "center", maxWidth: 1000, lineHeight: 1.15,
            textShadow: "0 4px 20px rgba(0,0,0,0.5)",
          }}>
            {headline}
          </h1>
          {screenshotPath && (
            <ScreenshotZoom src={screenshotPath} brandColor={brandColor} zoomStart={1.2} zoomEnd={1.5} focusY="20%" />
          )}
        </div>
      </AbsoluteFill>
    </ActiveBackground>
  );
};
