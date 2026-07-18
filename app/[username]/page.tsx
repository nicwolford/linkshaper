export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">@{username}</h1>
      <p className="text-sm text-muted-foreground">Public profile rendering coming soon.</p>
    </main>
  );
}
