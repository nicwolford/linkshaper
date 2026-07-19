"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";

export function ShareCard({ profileUrl }: { profileUrl: string }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    QRCode.toDataURL(profileUrl, { width: 240, margin: 1 }).then((dataUrl) => {
      if (!cancelled) setQrDataUrl(dataUrl);
    });

    return () => {
      cancelled = true;
    };
  }, [profileUrl]);

  function handleDownload() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = "linkshaper-qr.png";
    link.click();
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">Share your page</p>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-muted-foreground underline underline-offset-4"
        >
          {profileUrl.replace(/^https?:\/\//, "")}
        </a>
      </div>

      <div className="flex flex-col items-center gap-2">
        {qrDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrDataUrl} alt="QR code linking to your page" className="h-32 w-32" />
        ) : (
          <div className="h-32 w-32 animate-pulse rounded bg-muted" />
        )}
        <Button size="sm" variant="outline" disabled={!qrDataUrl} onClick={handleDownload}>
          Download PNG
        </Button>
      </div>
    </div>
  );
}
