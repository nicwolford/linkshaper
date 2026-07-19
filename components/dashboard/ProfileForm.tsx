"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemePicker } from "./ThemePicker";
import { updateProfile } from "@/app/(dashboard)/dashboard/settings/actions";
import type { Theme } from "@/lib/utils/theme";

const BIO_MAX = 150;
const DISPLAY_NAME_MAX = 50;

export function ProfileForm({
  displayName: initialDisplayName,
  bio: initialBio,
  theme: initialTheme,
}: {
  displayName: string;
  bio: string;
  theme: Theme;
}) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [bio, setBio] = useState(initialBio);
  const [theme, setTheme] = useState(initialTheme);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateProfile({ display_name: displayName, bio, theme });
      setStatus(result?.error ? "error" : "saved");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="display_name">Display name</Label>
        <Input
          id="display_name"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value.slice(0, DISPLAY_NAME_MAX))}
          maxLength={DISPLAY_NAME_MAX}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="bio">Bio</Label>
        <textarea
          id="bio"
          value={bio}
          onChange={(event) => setBio(event.target.value.slice(0, BIO_MAX))}
          maxLength={BIO_MAX}
          rows={3}
          className="rounded-md border bg-transparent px-3 py-2 text-sm"
        />
        <span className="self-end text-xs text-muted-foreground">
          {bio.length}/{BIO_MAX}
        </span>
      </div>

      <ThemePicker value={theme} onChange={setTheme} />

      {status === "saved" && <p className="text-sm text-green-600">Saved</p>}
      {status === "error" && (
        <p className="text-sm text-destructive">Something went wrong, please try again</p>
      )}

      <Button type="submit" disabled={isPending} className="w-fit">
        {isPending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
