import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
  brandColor: string;
  fontSize?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target, suffix = "", prefix = "", brandColor, fontSize = 120
}) => {
  const frame = useCurrentFrame();
  const value = Math.round(interpolate(frame, [0, 40], [0, target], { extrapolateRight: "clamp" }));

  return (
    <div style={{
      color: brandColor,
      fontSize,
      fontWeight: 900,
      fontFamily: "Inter, system-ui, sans-serif",
      letterSpacing: "-0.03em",
      textShadow: `0 0 40px ${brandColor}55`,
      tabularNums: true,
    } as any}>
      {prefix}{value.toLocaleString()}{suffix}
    </div>
  );
};
