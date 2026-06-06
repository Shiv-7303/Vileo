import { interpolate, useCurrentFrame, AbsoluteFill, Img } from "remotion";
import React from "react";
import { theme } from "../theme";

interface HeroSceneProps {
  headline: string;
  subtitle: string;
  screenshotPath?: string;
}

export const HeroScene: React.FC<HeroSceneProps> = ({ headline, subtitle, screenshotPath }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ opacity, textAlign: "center", display: "flex", flexDirection: "column", gap: 20 }}>
        <h1 style={{ color: theme.text, fontSize: 80, fontFamily: theme.fontFamily, margin: 0 }}>{headline}</h1>
        <p style={{ color: theme.textMuted, fontSize: 40, fontFamily: theme.fontFamily, margin: 0 }}>{subtitle}</p>
        
        {screenshotPath && (
          <div style={{ marginTop: 60, borderRadius: 24, overflow: "hidden", border: `2px solid ${theme.bgSecondary}` }}>
             <Img src={screenshotPath} style={{ width: 800, height: 450, objectFit: "cover" }} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};