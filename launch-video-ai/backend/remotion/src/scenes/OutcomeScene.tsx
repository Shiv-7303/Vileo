import { interpolate, useCurrentFrame, AbsoluteFill, spring, useVideoConfig } from "remotion";
import React from "react";
import { theme } from "../theme";

interface OutcomeSceneProps {
  headline: string;
  brandColor?: string;
}

export const OutcomeScene: React.FC<OutcomeSceneProps> = ({ headline, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  // Spring up animation
  const moveUp = spring({ frame, fps, config: { damping: 12 }, durationInFrames: 30 });
  const translateY = interpolate(moveUp, [0, 1], [50, 0]);
  const opacity = interpolate(frame, [0, 15], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: brandColor, justifyContent: "center", alignItems: "center", padding: 80 }}>
      {/* Light gradient overlay for premium feel */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(0,0,0,0.2) 100%)" }} />
      
      <div style={{ opacity, transform: `translateY(${translateY}px)`, zIndex: 1, textAlign: "center", maxWidth: 1200 }}>
        
        <h1 style={{ 
            color: "#FFFFFF", 
            fontSize: 80, 
            fontFamily: theme.fontFamily, 
            margin: 0, 
            lineHeight: 1.2,
            fontWeight: 800,
            textShadow: "0 4px 20px rgba(0,0,0,0.15)"
        }}>
          {headline}
        </h1>
        
      </div>
    </AbsoluteFill>
  );
};
