import { interpolate, useCurrentFrame, AbsoluteFill } from "remotion";
import React from "react";
import { theme } from "../theme";

interface BenefitSceneProps {
  headline: string;
  bullets: string[];
}

export const BenefitScene: React.FC<BenefitSceneProps> = ({ headline, bullets }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, justifyContent: "center", alignItems: "center", padding: 100 }}>
      <div style={{ opacity, width: "100%", maxWidth: 1000, display: "flex", flexDirection: "column", gap: 60 }}>
        
        <h1 style={{ color: theme.text, fontSize: 72, fontFamily: theme.fontFamily, margin: 0, textAlign: "center" }}>
          {headline}
        </h1>

        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          {bullets.map((bullet, idx) => {
            const bulletOpacity = interpolate(frame, [10 + idx * 10, 30 + idx * 10], [0, 1]);
            return (
              <div key={idx} style={{ opacity: bulletOpacity, display: "flex", gap: 20, alignItems: "center" }}>
                <div style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: theme.accent }} />
                <p style={{ color: theme.textMuted, fontSize: 40, fontFamily: theme.fontFamily, margin: 0 }}>
                  {bullet}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </AbsoluteFill>
  );
};