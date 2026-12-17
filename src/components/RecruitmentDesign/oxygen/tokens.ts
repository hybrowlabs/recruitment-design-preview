/**
 * Oxygen design tokens (design preview only).
 * Refines the existing portal tokens in tailwind.config.ts: same brand hue family,
 * shades adjusted so every text/background pair passes WCAG AA.
 * Mirrored to oxygen.tokens.json for engineering.
 */

export const colors = {
  primary: {
    50: "#EEF4FF", 100: "#E0EAFF", 200: "#C7D7FE", 300: "#A4BCFD", 400: "#8098F9",
    500: "#6172F3", 600: "#444CE7", 700: "#3538CD", 800: "#2D31A6", 900: "#2D3282",
  },
  secondary: {
    50: "#F4F3FF", 100: "#EBE9FE", 200: "#D9D6FE", 300: "#BDB4FE", 400: "#9B8AFB",
    500: "#7A5AF8", 600: "#6938EF", 700: "#5925DC", 800: "#4A1FB8", 900: "#3E1C96",
  },
  gray: {
    25: "#FAFAFB", 50: "#F4F5F7", 100: "#EAECEF", 200: "#D9DCE1", 300: "#C1C6CE",
    400: "#989DA5", 500: "#757575", 600: "#5E6166", 700: "#414347", 800: "#2F3136", 900: "#26282D",
  },
  success: { 50: "#EDFCF2", 100: "#D3F8DF", 500: "#16B364", 600: "#099250", 700: "#067647", 800: "#095C37" },
  warning: { 50: "#FFF8E6", 100: "#FDEFD3", 500: "#EAAA2E", 600: "#C58F27", 700: "#8A5F0E", 800: "#7A5818" },
  error: { 50: "#FDECEE", 100: "#F8D3D7", 500: "#BF2734", 600: "#A0212C", 700: "#8A1C26", 800: "#63141B" },
  info: { 50: "#E0F2FE", 100: "#C7E4FD", 500: "#0EA5E9", 600: "#0284C7", 700: "#026AA2", 800: "#075985" },
} as const;

export const semantic = {
  light: {
    "app-bg": "#F8F7FF",
    surface: "#FFFFFF",
    "surface-raised": "#FFFFFF",
    "surface-sunken": "#F4F5F7",
    border: "#E4E7EA",
    "border-strong": "#C1C6CE",
    "text-primary": "#1B2124",
    "text-secondary": "#3D3D3D",
    "text-muted": "#5E6166",
    "text-disabled": "#A1A3A4",
    "text-link": "#026AA2",
    "text-brand": "#444CE7",
    "focus-ring": "#6172F3",
    "action-bg": "#6172F3",
    "action-bg-hover": "#444CE7",
    "action-fg": "#FFFFFF",
    "table-head": "#E4E7EA",
    "segment-bg": "#D9DCE1",
  },
  dark: {
    "app-bg": "#12131A",
    surface: "#1B1D27",
    "surface-raised": "#232634",
    "surface-sunken": "#151720",
    border: "#2F3345",
    "border-strong": "#454B63",
    "text-primary": "#F4F5F7",
    "text-secondary": "#D9DCE1",
    "text-muted": "#A9AFBD",
    "text-disabled": "#6B7184",
    "text-link": "#7CD4FD",
    "text-brand": "#A4BCFD",
    "focus-ring": "#8098F9",
    "action-bg": "#6172F3",
    "action-bg-hover": "#444CE7",
    "action-fg": "#FFFFFF",
    "table-head": "#151720",
    "segment-bg": "#151720",
  },
} as const;

export const typography = {
  fontFamily: { ui: '"Reddit Sans", system-ui, sans-serif', mono: "Inconsolata, ui-monospace, monospace" },
  scale: {
    display: { size: 32, line: 40, weight: 700 },
    h1: { size: 24, line: 32, weight: 700 },
    h2: { size: 20, line: 28, weight: 600 },
    h3: { size: 16, line: 24, weight: 600 },
    "body-lg": { size: 16, line: 24, weight: 400 },
    body: { size: 14, line: 20, weight: 400 },
    "body-strong": { size: 14, line: 20, weight: 600 },
    small: { size: 13, line: 18, weight: 400 },
    caption: { size: 12, line: 16, weight: 500 },
  },
} as const;

export const spacing = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 } as const;
export const radius = { sm: 6, md: 8, lg: 12, xl: 16, full: 9999 } as const;
export const elevation = {
  xs: "0 1px 2px rgba(16,24,40,.06)",
  sm: "0 1px 3px rgba(16,24,40,.10), 0 1px 2px rgba(16,24,40,.06)",
  md: "0 4px 8px -2px rgba(16,24,40,.10), 0 2px 4px -2px rgba(16,24,40,.06)",
  lg: "0 12px 16px -4px rgba(16,24,40,.10), 0 4px 6px -2px rgba(16,24,40,.05)",
  xl: "0 24px 48px -12px rgba(16,24,40,.18)",
} as const;
export const motion = {
  duration: { fast: "100ms", base: "160ms", slow: "240ms" },
  easing: { standard: "cubic-bezier(.2,0,0,1)", enter: "cubic-bezier(0,0,.2,1)", exit: "cubic-bezier(.4,0,1,1)" },
} as const;
export const zIndex = { base: 0, sticky: 10, drawer: 40, modal: 50, toast: 60, tooltip: 70 } as const;
export const breakpoints = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 } as const;

/* ---------- Recruitment status system ----------
 * Colour + icon + label. Never colour alone. fg/bg pairs are checked for AA (>= 4.5:1)
 * by the contrast table on the style-guide page. */
export type StatusTone = "neutral" | "info" | "brand" | "purple" | "success" | "warning" | "danger";

export const toneStyles: Record<StatusTone, { fg: string; bg: string; dot: string }> = {
  neutral: { fg: "#414347", bg: "#EAECEF", dot: "#757575" },
  info: { fg: "#026AA2", bg: "#E0F2FE", dot: "#0EA5E9" },
  brand: { fg: "#3538CD", bg: "#EEF4FF", dot: "#6172F3" },
  purple: { fg: "#5925DC", bg: "#F4F3FF", dot: "#7A5AF8" },
  success: { fg: "#067647", bg: "#EDFCF2", dot: "#16B364" },
  warning: { fg: "#8A5F0E", bg: "#FFF8E6", dot: "#EAAA2E" },
  danger: { fg: "#A0212C", bg: "#FDECEE", dot: "#BF2734" },
};

export type StatusIcon =
  | "dot" | "search" | "star" | "calendar" | "file" | "send" | "check" | "badge" | "x" | "pause" | "undo"
  | "clock" | "edit" | "lock" | "alert" | "ban";

export interface StatusDef { label: string; tone: StatusTone; icon: StatusIcon }

export const pipelineStages: Record<string, StatusDef> = {
  Applied: { label: "Applied", tone: "neutral", icon: "dot" },
  Screening: { label: "Screening", tone: "info", icon: "search" },
  Shortlisted: { label: "Shortlisted", tone: "brand", icon: "star" },
  "Interview round 1": { label: "Interview round 1", tone: "purple", icon: "calendar" },
  "Interview round 2": { label: "Interview round 2", tone: "purple", icon: "calendar" },
  "Pre-offer": { label: "Pre-offer", tone: "warning", icon: "file" },
  Offer: { label: "Offer", tone: "brand", icon: "send" },
  "Offer accepted": { label: "Offer accepted", tone: "success", icon: "check" },
  Joined: { label: "Joined", tone: "success", icon: "badge" },
  Rejected: { label: "Rejected", tone: "danger", icon: "x" },
  "On hold": { label: "On hold", tone: "warning", icon: "pause" },
  Withdrawn: { label: "Withdrawn", tone: "neutral", icon: "undo" },
};

export const documentStatuses: Record<string, StatusDef> = {
  Draft: { label: "Draft", tone: "neutral", icon: "edit" },
  "Pending approval": { label: "Pending approval", tone: "warning", icon: "clock" },
  Approved: { label: "Approved", tone: "success", icon: "check" },
  Open: { label: "Open", tone: "info", icon: "dot" },
  "On hold": { label: "On hold", tone: "warning", icon: "pause" },
  Closed: { label: "Closed", tone: "neutral", icon: "lock" },
  Cancelled: { label: "Cancelled", tone: "danger", icon: "ban" },
};

export const slaStatuses: Record<string, StatusDef> = {
  "On track": { label: "On track", tone: "success", icon: "check" },
  "At risk": { label: "At risk", tone: "warning", icon: "clock" },
  Breached: { label: "Breached", tone: "danger", icon: "alert" },
};
