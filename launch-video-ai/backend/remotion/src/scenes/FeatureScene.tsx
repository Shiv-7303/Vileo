import { interpolate, useCurrentFrame, AbsoluteFill, Img } from "remotion";
import React from "react";
import { theme } from "../theme";

interface FeatureSceneProps {
  headline: string;
  subtitle: string;
  screenshotPath?: string;
}

export const FeatureScene: React.FC<FeatureSceneProps> = ({ headline, subtitle, screenshotPath }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bgSecondary, justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ opacity, textAlign: "left", display: "flex", gap: 60, alignItems: "center" }}>
        
        {screenshotPath && (
          <div style={{ borderRadius: 24, overflow: "hidden", border: `2px solid ${theme.bg}`, flexShrink: 0 }}>
             <Img src={screenshotPath} style={{ width: 600, height: 600, objectFit: "cover" }} />
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <h1 style={{ color: theme.accent, fontSize: 60, fontFamily: theme.fontFamily, margin: 0 }}>{headline}</h1>
          <p style={{ color: theme.textMuted, fontSize: 36, fontFamily: theme.fontFamily, margin: 0, lineHeight: 1.4 }}>{subtitle}</p>
        </div>

      </div>
    </AbsoluteFill>
  );
};