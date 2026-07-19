import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PricingPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Pricing coming soon</h1>
      <p className="max-w-sm text-muted-foreground">
        Linkshaper is free to use while we&apos;re in beta. Paid plans are on the way.
      </p>
      <Button render={<Link href="/login">Create your page</Link>} />
    </main>
  );
}
