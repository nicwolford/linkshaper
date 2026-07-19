import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AvatarUpload } from "@/components/dashboard/AvatarUpload";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { UsernameForm } from "@/components/dashboard/UsernameForm";
import { mergeTheme, type Theme } from "@/lib/utils/theme";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name, bio, avatar_url, theme")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/onboarding");

  const avatarUrl = profile.avatar_url
    ? supabase.storage.from("avatars").getPublicUrl(profile.avatar_url).data.publicUrl
    : null;

  return (
    <main className="flex min-h-screen flex-col gap-8 p-8">
      <h1 className="text-2xl font-semibold">Profile settings</h1>
      <AvatarUpload currentAvatarUrl={avatarUrl} />
      <UsernameForm currentUsername={profile.username} />
      <ProfileForm
        displayName={profile.display_name ?? ""}
        bio={profile.bio ?? ""}
        theme={mergeTheme(profile.theme as Partial<Theme>)}
      />
    </main>
  );
}
