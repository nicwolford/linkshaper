import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { mergeTheme, type Theme } from "@/lib/utils/theme";
import { LinkButton } from "@/components/profile/LinkButton";
import { PLATFORM_LABELS } from "@/components/dashboard/platform-labels";

export const revalidate = 60;

const DEFAULT_AVATAR = "/default-avatar.svg";

async function getProfile(username: string) {
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url, theme")
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (!profile) return null;

  const { data: links } = await supabase
    .from("links")
    .select("id, url, label, platform, position")
    .eq("profile_id", profile.id)
    .eq("is_active", true)
    .order("position", { ascending: true });

  const avatarUrl = profile.avatar_url
    ? supabase.storage.from("avatars").getPublicUrl(profile.avatar_url).data.publicUrl
    : null;

  return { profile, links: links ?? [], avatarUrl };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const data = await getProfile(username);

  if (!data) return {};

  const { profile, avatarUrl } = data;
  const title = profile.display_name || `@${profile.username}`;
  const description = profile.bio || undefined;
  const image = avatarUrl || DEFAULT_AVATAR;

  return {
    title,
    description,
    openGraph: { title, description, images: [image] },
    twitter: { card: "summary", title, description, images: [image] },
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const data = await getProfile(username);

  if (!data) notFound();

  const { profile, links, avatarUrl } = data;
  const theme = mergeTheme(profile.theme as Partial<Theme>);

  const backgroundStyle =
    theme.background === "gradient"
      ? { backgroundImage: `linear-gradient(to bottom, ${theme.accent_color}33, transparent)` }
      : undefined;

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 p-8" style={backgroundStyle}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={avatarUrl || DEFAULT_AVATAR}
        alt={profile.display_name || profile.username}
        className="h-24 w-24 rounded-full object-cover"
      />
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-xl font-semibold">
          {profile.display_name || `@${profile.username}`}
        </h1>
        {profile.bio && <p className="max-w-sm text-sm text-muted-foreground">{profile.bio}</p>}
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        {links.map((link) => (
          <LinkButton
            key={link.id}
            id={link.id}
            url={link.url}
            label={link.label || PLATFORM_LABELS[link.platform] || link.platform}
            accentColor={theme.accent_color}
            buttonStyle={theme.button_style}
          />
        ))}
      </div>
    </main>
  );
}
