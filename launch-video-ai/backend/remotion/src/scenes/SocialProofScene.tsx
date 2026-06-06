import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

interface SocialProofSceneProps {
  headline: string;
  subtitle?: string;
  brandColor?: string;
}

export const SocialProofScene: React.FC<SocialProofSceneProps> = ({ headline, subtitle, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({ fps, frame, config: { damping: 12 }, durationInFrames: 25 });
  const scale = interpolate(progress, [0, 1], [0.85, 1]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  const subOpacity = interpolate(frame, [15, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 80, gap: 30 }}>
      {/* Quote marks */}
      <div style={{
        opacity: opacity * 0.3,
        color: brandColor,
        fontSize: 120,
        fontFamily: "Georgia, serif",
        lineHeight: 0.5,
        marginBottom: 10,
      }}>
        "
      </div>

      <h1 style={{
        opacity,
        transform: `scale(${scale})`,
        color: "#FFFFFF",
        fontSize: 60,
        fontWeight: 700,
        fontFamily: theme.fontFamily,
        margin: 0,
        textAlign: "center",
        maxWidth: 1000,
        lineHeight: 1.25,
        fontStyle: "italic",
      }}>
        {headline}
      </h1>

      {subtitle && (
        <p style={{
          opacity: subOpacity,
          color: brandColor,
          fontSize: 30,
          fontWeight: 600,
          fontFamily: theme.fontFamily,
          margin: 0,
          textAlign: "center",
          letterSpacing: 1,
        }}>
          — {subtitle}
        </p>
      )}
    </div>
  );
};
