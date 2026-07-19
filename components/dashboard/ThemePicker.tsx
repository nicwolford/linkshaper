"use client";

import { cn } from "@/lib/utils";
import {
  ACCENT_COLOR_PALETTE,
  type BackgroundStyle,
  type ButtonStyle,
  type Theme,
} from "@/lib/utils/theme";

const BACKGROUND_OPTIONS: BackgroundStyle[] = ["solid", "gradient"];
const BUTTON_STYLE_OPTIONS: ButtonStyle[] = ["rounded", "square", "pill"];

export function ThemePicker({
  value,
  onChange,
}: {
  value: Theme;
  onChange: (theme: Theme) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-sm font-medium">Accent color</p>
        <div className="flex gap-2">
          {ACCENT_COLOR_PALETTE.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Accent color ${color}`}
              onClick={() => onChange({ ...value, accent_color: color })}
              className={cn(
                "h-8 w-8 rounded-full ring-offset-2 ring-offset-background",
                value.accent_color === color && "ring-2 ring-foreground",
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Background</p>
        <div className="flex gap-2">
          {BACKGROUND_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onChange({ ...value, background: option })}
              className={cn(
                "rounded-md border px-3 py-1.5 text-sm capitalize",
                value.background === option && "border-foreground bg-muted",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Button style</p>
        <div className="flex gap-2">
          {BUTTON_STYLE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onChange({ ...value, button_style: option })}
              className={cn(
                "border px-3 py-1.5 text-sm capitalize",
                option === "rounded" && "rounded-md",
                option === "square" && "rounded-none",
                option === "pill" && "rounded-full",
                value.button_style === option && "border-foreground bg-muted",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
