import { interpolate, useCurrentFrame, AbsoluteFill } from "remotion";
import React from "react";
import { theme } from "../theme";

interface CTASceneProps {
  headline: string;
  ctaText: string;
  brandColor?: string;
}

export const CTAScene: React.FC<CTASceneProps> = ({ headline, ctaText, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1]);
  
  // Create an interactive breathing pulse effect for the button
  const pulse = Math.sin(frame / 10) * 0.05 + 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ opacity, textAlign: "center", display: "flex", flexDirection: "column", gap: 60, alignItems: "center" }}>
        
        <h1 style={{ color: theme.text, fontSize: 85, fontFamily: theme.fontFamily, margin: 0, maxWidth: 1200, lineHeight: 1.2, fontWeight: 800 }}>
          {headline}
        </h1>

        {/* Highly attractive interactive CTA button */}
        <div style={{ 
            marginTop: 30,
            padding: "28px 80px", 
            backgroundColor: brandColor, 
            borderRadius: 100,
            color: "#FFF",
            fontSize: 45,
            fontWeight: "bold",
            fontFamily: theme.fontFamily,
            transform: `scale(${pulse})`,
            boxShadow: `0 0 40px ${brandColor}88, inset 0 2px 4px rgba(255,255,255,0.3)`,
            border: `1px solid rgba(255,255,255,0.2)`
        }}>
          {ctaText}
        </div>

      </div>
    </AbsoluteFill>
  );
};
