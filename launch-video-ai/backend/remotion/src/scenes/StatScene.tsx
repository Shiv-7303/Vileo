import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ActiveBackground, getUsableColor } from "../components/ActiveBackground";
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
  const usableColor = getUsableColor(brandColor);

  const subOpacity = interpolate(frame, [20, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subY = interpolate(frame, [20, 35], [15, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const numericMatch = number.match(/(\d+)/);
  const numericValue = numericMatch ? parseInt(numericMatch[1]) : 0;
  const suffix = number.replace(/\d+/, "");

  return (
    <ActiveBackground brandColor={brandColor} variant="brand">
      {/* Fill the entire space with content — no void areas */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 40 }}>
        <div style={{
          display: "flex", width: "100%", height: "100%",
          alignItems: "center", justifyContent: "center", gap: 80,
        }}>
          {/* Left side: Big number + subtitle */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <AnimatedCounter target={numericValue} suffix={suffix} brandColor={usableColor} fontSize={140} />
            <p style={{
              opacity: subOpacity, transform: `translateY(${subY}px)`,
              color: "#FFF", fontSize: 34, fontWeight: 600,
              fontFamily: theme.fontFamily, margin: 0,
              textAlign: "center", maxWidth: 500, lineHeight: 1.3,
            }}>
              {subtitle}
            </p>
          </div>

          {/* Right side: Bar chart filling the void */}
          <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <AnimatedBars
              values={[25, 50, numericValue > 100 ? 95 : Math.min(numericValue, 95)]}
              labels={["Before", "Average", "With Us"]}
              brandColor={usableColor}
            />
          </div>
        </div>
      </AbsoluteFill>
    </ActiveBackground>
  );
};
