"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  changeUsername,
  checkUsernameAvailableForChange,
} from "@/app/(dashboard)/dashboard/settings/actions";

type Status = "idle" | "checking" | "available" | "unavailable" | "unchanged";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_format: "3-30 characters: lowercase letters, numbers, hyphens, underscores only",
  reserved: "This username is reserved",
  taken: "Username is taken",
  unknown: "Something went wrong, please try again",
};

export function UsernameForm({ currentUsername }: { currentUsername: string }) {
  const [username, setUsername] = useState(currentUsername);
  const [status, setStatus] = useState<Status>("unchanged");
  const [message, setMessage] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (username === currentUsername) {
      setStatus("unchanged");
      setMessage("");
      return;
    }

    setStatus("checking");
    const requestId = ++requestIdRef.current;
    clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      const result = await checkUsernameAvailableForChange(username);
      if (requestId !== requestIdRef.current) return;

      if (result.available) {
        setStatus("available");
        setMessage("Username is available");
      } else {
        setStatus("unavailable");
        setMessage(ERROR_MESSAGES[result.error ?? "unknown"]);
      }
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [username, currentUsername]);

  function handleConfirm() {
    startTransition(async () => {
      const result = await changeUsername(username);
      if (result?.error) {
        setStatus("unavailable");
        setMessage(ERROR_MESSAGES[result.error]);
        return;
      }
      setDialogOpen(false);
    });
  }

  return (
    <div className="flex max-w-md flex-col gap-2">
      <p className="text-sm font-medium">Username</p>
      <Input value={username} onChange={(event) => setUsername(event.target.value.toLowerCase())} />
      {message && (
        <p className={status === "available" ? "text-sm text-green-600" : "text-sm text-destructive"}>
          {message}
        </p>
      )}
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogTrigger
          render={
            <Button disabled={status !== "available" || isPending} className="w-fit">
              {isPending ? "Saving..." : "Save username"}
            </Button>
          }
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change your username?</AlertDialogTitle>
            <AlertDialogDescription>
              Your public page will move to linkshaper.com/{username}. The old link will stop
              working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>Confirm change</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
