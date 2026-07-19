import Link from "next/link";
import { Button } from "@/components/ui/button";

function PhoneMockup() {
  return (
    <div className="flex w-56 flex-col gap-3 rounded-[2rem] border bg-card p-6 shadow-sm">
      <div className="mx-auto h-14 w-14 rounded-full bg-muted" />
      <div className="mx-auto h-3 w-24 rounded-full bg-muted" />
      <div className="mt-2 flex flex-col gap-2">
        <div className="h-9 rounded-lg bg-primary/80" />
        <div className="h-9 rounded-lg bg-muted" />
        <div className="h-9 rounded-lg bg-muted" />
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-6 py-20 text-center sm:py-28">
      <div className="flex flex-col items-center gap-4">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          One link for everything you make
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Create a single page for all your social profiles, projects, and links. Share it
          anywhere.
        </p>
      </div>
      <Button size="lg" render={<Link href="/login">Create your page</Link>} />
      <PhoneMockup />
    </section>
  );
}
