import React from "react";
import { semantic, elevation, radius } from "./tokens";

export type OxygenTheme = "light" | "dark";

/** Scopes the Oxygen CSS variables (from tokens.ts) to a subtree. */
export const OxygenRoot: React.FC<{
  theme?: OxygenTheme;
  className?: string;
  children: React.ReactNode;
}> = ({ theme = "light", className = "", children }) => {
  const style: Record<string, string> = {};
  Object.entries(semantic[theme]).forEach(([k, v]) => (style[`--oxy-${k}`] = v));
  Object.entries(elevation).forEach(([k, v]) => (style[`--oxy-shadow-${k}`] = v));
  Object.entries(radius).forEach(([k, v]) => (style[`--oxy-radius-${k}`] = `${v}px`));
  return (
    <div
      data-oxygen-theme={theme}
      style={style as React.CSSProperties}
      className={`font-brand text-[14px] leading-5 text-[var(--oxy-text-secondary)] ${className}`}
    >
      {children}
    </div>
  );
};
