"use client";

import { useState, useTransition } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { uploadAvatar } from "@/app/(dashboard)/dashboard/settings/actions";

const MAX_DIMENSION = 512;
const MAX_INPUT_BYTES = 5 * 1024 * 1024;

function cropAndResizeToSquare(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      const size = Math.min(image.width, image.height);
      const sourceX = (image.width - size) / 2;
      const sourceY = (image.height - size) / 2;
      const outputSize = Math.min(size, MAX_DIMENSION);

      const canvas = document.createElement("canvas");
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Canvas not supported"));
        return;
      }

      ctx.drawImage(image, sourceX, sourceY, size, size, 0, 0, outputSize, outputSize);
      URL.revokeObjectURL(objectUrl);

      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Failed to encode image"))),
        "image/jpeg",
        0.9,
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Couldn't load image"));
    };

    image.src = objectUrl;
  });
}

export function AvatarUpload({ currentAvatarUrl }: { currentAvatarUrl: string | null }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentAvatarUrl);
  const [pendingBlob, setPendingBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_INPUT_BYTES) {
      setError("Image must be smaller than 5MB");
      return;
    }

    try {
      const blob = await cropAndResizeToSquare(file);
      setPendingBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
      setError(null);
    } catch {
      setError("Couldn't process that image, try another file");
    }
  }

  function handleUpload() {
    if (!pendingBlob) return;

    startTransition(async () => {
      const formData = new FormData();
      formData.append("avatar", pendingBlob, "avatar.jpg");
      const result = await uploadAvatar(formData);
      if (result?.error) {
        setError("Upload failed, please try again");
        return;
      }
      setPendingBlob(null);
    });
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar className="h-16 w-16">
        <AvatarImage src={previewUrl ?? undefined} alt="Avatar" />
        <AvatarFallback>?</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-2">
        <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm" />
        {error && <p className="text-sm text-destructive">{error}</p>}
        {pendingBlob && (
          <Button size="sm" onClick={handleUpload} disabled={isPending} className="w-fit">
            {isPending ? "Uploading..." : "Save avatar"}
          </Button>
        )}
      </div>
    </div>
  );
}
