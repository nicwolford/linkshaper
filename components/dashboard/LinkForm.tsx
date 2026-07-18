"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { detectPlatform } from "@/lib/utils/detect-platform";
import { addLink } from "@/app/(dashboard)/dashboard/actions";
import { PLATFORM_LABELS } from "./platform-labels";

export function LinkForm({ disabled }: { disabled: boolean }) {
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const detected = url ? detectPlatform(url) : null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!url) return;

    startTransition(async () => {
      const result = await addLink(url, label);
      if (result?.error) {
        setError(
          result.error === "limit_reached"
            ? "You've reached your 10-link limit. Upgrade to add more."
            : "Something went wrong, please try again",
        );
        return;
      }
      setUrl("");
      setLabel("");
      setError(null);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-lg border p-4">
      <Input
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        placeholder="https://instagram.com/yourname"
        disabled={disabled || isPending}
      />
      <Input
        value={label}
        onChange={(event) => setLabel(event.target.value)}
        placeholder={
          detected ? `Label (defaults to ${PLATFORM_LABELS[detected]})` : "Label (optional)"
        }
        disabled={disabled || isPending}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={disabled || isPending || !url}>
        {isPending ? "Adding..." : "Add link"}
      </Button>
    </form>
  );
}
