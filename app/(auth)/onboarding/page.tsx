"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkUsernameAvailability, claimUsername } from "@/app/(auth)/actions";

type Status = "idle" | "checking" | "available" | "unavailable";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_format: "3-30 characters: lowercase letters, numbers, hyphens, underscores only",
  reserved: "This username is reserved",
  taken: "Username is taken",
  unknown: "Something went wrong, please try again",
};

export default function OnboardingPage() {
  const [username, setUsername] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (!username) {
      setStatus("idle");
      setMessage("");
      return;
    }

    setStatus("checking");
    const requestId = ++requestIdRef.current;
    clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      const result = await checkUsernameAvailability(username);
      if (requestId !== requestIdRef.current) return; // stale response

      if (result.available) {
        setStatus("available");
        setMessage("Username is available");
      } else {
        setStatus("unavailable");
        setMessage(ERROR_MESSAGES[result.error ?? "unknown"]);
      }
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [username]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await claimUsername(username);
      if (result?.error) {
        setStatus("unavailable");
        setMessage(ERROR_MESSAGES[result.error]);
      }
    });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-semibold">Claim your username</h1>
      <form onSubmit={handleSubmit} className="flex w-full max-w-xs flex-col gap-2">
        <Input
          value={username}
          onChange={(event) => setUsername(event.target.value.toLowerCase())}
          placeholder="yourname"
          autoComplete="off"
          autoFocus
        />
        {message && (
          <p
            className={
              status === "available"
                ? "text-sm text-green-600"
                : "text-sm text-destructive"
            }
          >
            {message}
          </p>
        )}
        <Button type="submit" disabled={status !== "available" || isPending}>
          {isPending ? "Claiming..." : "Claim username"}
        </Button>
      </form>
      <p className="text-xs text-muted-foreground">
        linkshaper.com/{username || "yourname"}
      </p>
    </main>
  );
}
