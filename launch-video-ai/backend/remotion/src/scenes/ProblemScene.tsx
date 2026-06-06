import { interpolate, useCurrentFrame, AbsoluteFill } from "remotion";
import React from "react";
import { theme } from "../theme";

interface ProblemSceneProps {
  headline: string;
  brandColor?: string;
}

export const ProblemScene: React.FC<ProblemSceneProps> = ({ headline, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  
  // Dramatic fade in
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  // Slight zoom in for tension
  const scale = interpolate(frame, [0, 180], [0.95, 1.05], { extrapolateRight: "clamp" });

  // Create a very dark version of the brand color for the background glow
  const glowingBackground = `radial-gradient(circle at center, ${brandColor}22 0%, #000000 70%)`;

  return (
    <AbsoluteFill style={{ background: glowingBackground, backgroundColor: "#000000", justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ opacity, transform: `scale(${scale})`, textAlign: "center", display: "flex", flexDirection: "column", gap: 30 }}>
        
        {/* Tension-building text */}
        <h1 style={{ 
            color: theme.text, 
            fontSize: 90, 
            fontFamily: theme.fontFamily, 
            margin: 0, 
            lineHeight: 1.1,
            fontWeight: 800,
            textShadow: `0 0 40px ${brandColor}44`
        }}>
          {headline}
        </h1>
        
        <div style={{ width: 100, height: 6, backgroundColor: brandColor, margin: "0 auto", borderRadius: 10 }} />
        
      </div>
    </AbsoluteFill>
  );
};
