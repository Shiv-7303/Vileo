import { interpolate, useCurrentFrame, AbsoluteFill, Img, spring, useVideoConfig } from "remotion";
import React from "react";
import { theme } from "../theme";

interface RevealSceneProps {
  product_name: string;
  tagline: string;
  screenshotPath?: string;
  brandColor?: string;
}

export const RevealScene: React.FC<RevealSceneProps> = ({ product_name, tagline, screenshotPath, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  // High impact zoom-in reveal
  const scale = spring({ frame, fps, config: { damping: 14, mass: 0.8 }, durationInFrames: 40 });
  const mappedScale = interpolate(scale, [0, 1], [0.8, 1]);
  const opacity = interpolate(frame, [0, 15], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bgSecondary, justifyContent: "center", alignItems: "center", padding: 60 }}>
      <div style={{ opacity, transform: `scale(${mappedScale})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 40, width: "100%" }}>
        
        {/* Intro Text */}
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 10 }}>
          <h1 style={{ color: theme.text, fontSize: 70, fontFamily: theme.fontFamily, margin: 0, fontWeight: 800 }}>
            Meet <span style={{ color: brandColor }}>{product_name}</span>
          </h1>
          <p style={{ color: theme.textMuted, fontSize: 35, fontFamily: theme.fontFamily, margin: 0 }}>
            {tagline}
          </p>
        </div>
        
        {/* Advanced Rounded Box for Screenshot */}
        {screenshotPath && (
          <div style={{
            width: "90%",
            maxWidth: 1400,
            height: 700,
            borderRadius: 32,
            overflow: "hidden",
            backgroundColor: "#000",
            border: `1px solid rgba(255,255,255,0.1)`,
            boxShadow: `0 30px 80px -20px ${brandColor}66, 0 0 0 1px rgba(255,255,255,0.05)`,
            position: "relative"
          }}>
            {/* Top MacOS style bar for aesthetic */}
            <div style={{ height: 40, backgroundColor: "rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", padding: "0 20px", gap: 8 }}>
                <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
                <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
                <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27C93F" }} />
            </div>
            {/* The actual image */}
             <Img src={screenshotPath} style={{ width: "100%", height: "calc(100% - 40px)", objectFit: "cover", objectPosition: "top" }} />
          </div>
        )}

      </div>
    </AbsoluteFill>
  );
};
