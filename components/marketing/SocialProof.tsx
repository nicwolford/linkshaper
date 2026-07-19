export function SocialProof() {
  return (
    <section className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-6 py-16 text-center">
        <p className="text-sm font-medium text-muted-foreground">Trusted by creators everywhere</p>
        <div className="flex flex-wrap items-center justify-center gap-8 opacity-50">
          <div className="h-8 w-24 rounded bg-muted" />
          <div className="h-8 w-24 rounded bg-muted" />
          <div className="h-8 w-24 rounded bg-muted" />
          <div className="h-8 w-24 rounded bg-muted" />
        </div>
      </div>
    </section>
  );
}
