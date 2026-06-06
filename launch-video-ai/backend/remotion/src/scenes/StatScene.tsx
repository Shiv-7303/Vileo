import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ActiveBackground } from "../components/ActiveBackground";
import { AnimatedCounter } from "../components/animations/AnimatedCounter";
import { AnimatedBars } from "../components/animations/AnimatedBars";
import { theme } from "../theme";

interface StatSceneProps {
  number: string;
  subtitle: string;
  brandColor?: string;
}

export const StatScene: React.FC<StatSceneProps> = ({ number, subtitle, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const subOpacity = interpolate(frame, [20, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subY = interpolate(frame, [20, 35], [15, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Extract numeric value for counter animation
  const numericMatch = number.match(/(\d+)/);
  const numericValue = numericMatch ? parseInt(numericMatch[1]) : 0;
  const suffix = number.replace(/\d+/, "");

  return (
    <ActiveBackground brandColor={brandColor} variant="brand">
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 60 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>

          {/* Animated counter */}
          <AnimatedCounter target={numericValue} suffix={suffix} brandColor={brandColor} fontSize={130} />

          <p style={{
            opacity: subOpacity, transform: `translateY(${subY}px)`,
            color: "#FFF", fontSize: 36, fontWeight: 600,
            fontFamily: theme.fontFamily, margin: 0,
            textAlign: "center", maxWidth: 800, lineHeight: 1.3,
          }}>
            {subtitle}
          </p>

          {/* Mini bar chart visual below */}
          <div style={{ marginTop: 20 }}>
            <AnimatedBars
              values={[30, 55, numericValue > 100 ? 90 : numericValue]}
              labels={["Before", "Average", "With Us"]}
              brandColor={brandColor}
            />
          </div>
        </div>
      </AbsoluteFill>
    </ActiveBackground>
  );
};
