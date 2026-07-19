"use client";

import { createClient } from "@/lib/supabase/client";
import type { ButtonStyle } from "@/lib/utils/theme";

const BUTTON_STYLE_CLASSES: Record<ButtonStyle, string> = {
  rounded: "rounded-lg",
  square: "rounded-none",
  pill: "rounded-full",
};

export function LinkButton({
  id,
  url,
  label,
  accentColor,
  buttonStyle,
}: {
  id: string;
  url: string;
  label: string;
  accentColor: string;
  buttonStyle: ButtonStyle;
}) {
  async function handleClick() {
    // Fire-and-forget: doesn't preventDefault, so the browser's default
    // navigation proceeds immediately regardless of this promise. Supabase's
    // query builder is lazy and only sends the request once awaited/then'd.
    const supabase = createClient();
    try {
      await supabase.rpc("increment_link_click", { link_id: id });
    } catch {
      // Click tracking failures shouldn't affect the visitor.
    }
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`flex w-full items-center justify-center px-4 py-3 text-center font-medium text-white shadow-sm transition-transform hover:scale-[1.02] ${BUTTON_STYLE_CLASSES[buttonStyle]}`}
      style={{ backgroundColor: accentColor }}
    >
      {label}
    </a>
  );
}
