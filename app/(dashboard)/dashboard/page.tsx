import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LinkList } from "@/components/dashboard/LinkList";
import { ShareCard } from "@/components/dashboard/ShareCard";
import { buildProfileUrl } from "@/lib/utils/profile-url";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, plan_id")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/onboarding");

  const { data: plan } = await supabase
    .from("plans")
    .select("link_limit")
    .eq("id", profile.plan_id)
    .single();

  const { data: links } = await supabase
    .from("links")
    .select("id, url, label, platform, position, is_active, click_count")
    .eq("profile_id", user.id)
    .order("position", { ascending: true });

  const profileUrl = buildProfileUrl(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    profile.username,
  );

  return (
    <main className="flex min-h-screen flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">Your links</h1>
      <ShareCard profileUrl={profileUrl} />
      <LinkList initialLinks={links ?? []} linkLimit={plan?.link_limit ?? null} />
    </main>
  );
}
