export default function ProfileNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-sm text-muted-foreground">This Linkshaper page doesn&apos;t exist.</p>
      <a href="/" className="text-sm underline underline-offset-4">
        Go home
      </a>
    </main>
  );
}
