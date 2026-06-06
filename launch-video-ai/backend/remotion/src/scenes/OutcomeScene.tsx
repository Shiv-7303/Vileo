import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ActiveBackground } from "../components/ActiveBackground";
import { AnimatedCounter } from "../components/animations/AnimatedCounter";
import { theme } from "../theme";

interface OutcomeSceneProps {
  headline: string;
  brandColor?: string;
}

function darkenColor(hex: string, factor: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgb(${Math.round(r * factor)}, ${Math.round(g * factor)}, ${Math.round(b * factor)})`;
}

export const OutcomeScene: React.FC<OutcomeSceneProps> = ({ headline, brandColor = "#6366F1" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const textProgress = spring({ fps, frame, config: { damping: 12 }, durationInFrames: 25 });
  const scale = interpolate(textProgress, [0, 1], [0.85, 1]);
  const opacity = interpolate(textProgress, [0, 1], [0, 1]);

  const gridY = interpolate(frame, [0, durationInFrames], [0, -20]);
  const gradAngle = interpolate(frame, [0, durationInFrames], [135, 160]);
  const darkBrand = darkenColor(brandColor, 0.25);

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(${gradAngle}deg, ${darkBrand} 0%, ${brandColor} 50%, ${darkenColor(brandColor, 0.4)} 100%)`,
      justifyContent: "center", alignItems: "center", padding: 80, overflow: "hidden",
    }}>
      {/* Scrolling grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)`,
        backgroundSize: "60px 60px", transform: `translateY(${gridY}px)`,
      }} />

      {/* Vignette */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)" }} />

      <div style={{
        zIndex: 1, textAlign: "center", maxWidth: 1100,
        opacity, transform: `scale(${scale})`,
        display: "flex", flexDirection: "column", alignItems: "center", gap: 30,
      }}>
        <h1 style={{
          color: "#FFF", fontSize: 80, fontFamily: theme.fontFamily,
          margin: 0, lineHeight: 1.15, fontWeight: 800,
          textShadow: "0 4px 30px rgba(0,0,0,0.4)",
        }}>
          {headline}
        </h1>

        {/* Visual metric counters */}
        <div style={{ display: "flex", gap: 60, marginTop: 20 }}>
          {[{ val: 10, suf: "x", label: "Faster" }, { val: 99, suf: "%", label: "Uptime" }, { val: 24, suf: "/7", label: "Support" }].map((m, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <AnimatedCounter target={m.val} suffix={m.suf} brandColor="#FFF" fontSize={50} />
              <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 18, fontWeight: 600, fontFamily: theme.fontFamily }}>{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
