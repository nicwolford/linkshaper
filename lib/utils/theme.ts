export type BackgroundStyle = "solid" | "gradient";
export type ButtonStyle = "rounded" | "square" | "pill";

export type Theme = {
  accent_color: string;
  background: BackgroundStyle;
  button_style: ButtonStyle;
};

export const DEFAULT_THEME: Theme = {
  accent_color: "#000000",
  background: "solid",
  button_style: "rounded",
};

export const ACCENT_COLOR_PALETTE = [
  "#000000",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#ef4444",
  "#f97316",
  "#10b981",
  "#06b6d4",
];

const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
const BACKGROUND_STYLES: BackgroundStyle[] = ["solid", "gradient"];
const BUTTON_STYLES: ButtonStyle[] = ["rounded", "square", "pill"];

export function mergeTheme(partial: Partial<Theme> | null | undefined): Theme {
  const accent_color =
    partial?.accent_color && HEX_COLOR_PATTERN.test(partial.accent_color)
      ? partial.accent_color
      : DEFAULT_THEME.accent_color;

  const background =
    partial?.background && BACKGROUND_STYLES.includes(partial.background)
      ? partial.background
      : DEFAULT_THEME.background;

  const button_style =
    partial?.button_style && BUTTON_STYLES.includes(partial.button_style)
      ? partial.button_style
      : DEFAULT_THEME.button_style;

  return { accent_color, background, button_style };
}
