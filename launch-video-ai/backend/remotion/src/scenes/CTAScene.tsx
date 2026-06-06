import { interpolate, useCurrentFrame, AbsoluteFill } from "remotion";
import React from "react";
import { theme } from "../theme";

interface CTASceneProps {
  headline: string;
  ctaText: string;
}

export const CTAScene: React.FC<CTASceneProps> = ({ headline, ctaText }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bgSecondary, justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ opacity, textAlign: "center", display: "flex", flexDirection: "column", gap: 40, alignItems: "center" }}>
        
        <h1 style={{ color: theme.text, fontSize: 80, fontFamily: theme.fontFamily, margin: 0, maxWidth: 1000, lineHeight: 1.2 }}>
          {headline}
        </h1>

        <div style={{ 
            marginTop: 20,
            padding: "24px 60px", 
            backgroundColor: theme.accent, 
            borderRadius: 100,
            color: "#FFF",
            fontSize: 40,
            fontWeight: "bold",
            fontFamily: theme.fontFamily
        }}>
          {ctaText}
        </div>

      </div>
    </AbsoluteFill>
  );
};