import React from "react";
import { AbsoluteFill } from "remotion";
import { ActiveBackground } from "../components/ActiveBackground";
import { PerspectiveZoom } from "../components/animations/PerspectiveZoom";
import { SlideUp } from "../components/animations/SlideUp";
import { theme } from "../theme";

interface RevealSceneProps {
  product_name: string;
  tagline: string;
  screenshotPath?: string;
  brandColor?: string;
}

export const RevealScene: React.FC<RevealSceneProps> = ({ product_name, tagline, screenshotPath, brandColor = "#6366F1" }) => {
  return (
    <ActiveBackground brandColor={brandColor} variant="brand">
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 60 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 35, width: "100%", zIndex: 1 }}>
          <SlideUp delay={0}>
            <h1 style={{
              color: "#FFFFFF", fontSize: 68, fontFamily: theme.fontFamily,
              margin: 0, fontWeight: 800, textAlign: "center",
            }}>
              Meet{" "}
              <span style={{ color: brandColor, textShadow: `0 0 30px ${brandColor}88` }}>
                {product_name}
              </span>
            </h1>
          </SlideUp>
          <SlideUp delay={8}>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 32, fontFamily: theme.fontFamily, margin: 0, textAlign: "center" }}>
              {tagline}
            </p>
          </SlideUp>
          {screenshotPath && <PerspectiveZoom src={screenshotPath} brandColor={brandColor} />}
        </div>
      </AbsoluteFill>
    </ActiveBackground>
  );
};
