"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { detectPlatform } from "@/lib/utils/detect-platform";
import { canAddLink } from "@/lib/utils/link-limits";
import { normalizeUrl } from "@/lib/utils/normalize-url";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  return { supabase, user };
}

export async function addLink(url: string, label: string) {
  const { supabase, user } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan_id")
    .eq("id", user.id)
    .single();

  if (!profile) return { error: "no_profile" as const };

  const { data: plan } = await supabase
    .from("plans")
    .select("link_limit")
    .eq("id", profile.plan_id)
    .single();

  const { count } = await supabase
    .from("links")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", user.id);

  if (!canAddLink(plan?.link_limit ?? null, count ?? 0)) {
    return { error: "limit_reached" as const };
  }

  const normalizedUrl = normalizeUrl(url);
  const platform = detectPlatform(normalizedUrl);

  const { error } = await supabase.from("links").insert({
    profile_id: user.id,
    url: normalizedUrl,
    label: label || null,
    platform,
    position: count ?? 0,
  });

  if (error) return { error: "unknown" as const };

  revalidatePath("/dashboard");
  return { error: null };
}

export async function updateLink(
  id: string,
  updates: { url?: string; label?: string; is_active?: boolean },
) {
  const { supabase } = await requireUser();

  const patch: Record<string, unknown> = {};
  if (updates.url !== undefined) {
    const normalizedUrl = normalizeUrl(updates.url);
    patch.url = normalizedUrl;
    patch.platform = detectPlatform(normalizedUrl);
  }
  if (updates.label !== undefined) patch.label = updates.label || null;
  if (updates.is_active !== undefined) patch.is_active = updates.is_active;

  const { error } = await supabase.from("links").update(patch).eq("id", id);

  if (error) return { error: "unknown" as const };

  revalidatePath("/dashboard");
  return { error: null };
}

export async function deleteLink(id: string) {
  const { supabase } = await requireUser();

  const { error } = await supabase.from("links").delete().eq("id", id);

  if (error) return { error: "unknown" as const };

  revalidatePath("/dashboard");
  return { error: null };
}

export async function reorderLinks(orderedIds: string[]) {
  const { supabase } = await requireUser();

  const results = await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("links").update({ position: index }).eq("id", id),
    ),
  );

  if (results.some((result) => result.error)) {
    return { error: "unknown" as const };
  }

  revalidatePath("/dashboard");
  return { error: null };
}
