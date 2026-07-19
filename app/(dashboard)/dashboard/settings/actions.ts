"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validateUsername } from "@/lib/utils/username";
import { mergeTheme, type Theme } from "@/lib/utils/theme";

const BIO_MAX = 150;
const DISPLAY_NAME_MAX = 50;

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  return { supabase, user };
}

export async function updateProfile(input: {
  display_name: string;
  bio: string;
  theme: Partial<Theme>;
}) {
  const { supabase, user } = await requireUser();

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: input.display_name.slice(0, DISPLAY_NAME_MAX) || null,
      bio: input.bio.slice(0, BIO_MAX) || null,
      theme: mergeTheme(input.theme),
    })
    .eq("id", user.id);

  if (error) return { error: "unknown" as const };

  revalidatePath("/dashboard/settings");
  return { error: null };
}

export async function checkUsernameAvailableForChange(username: string) {
  const validationError = validateUsername(username);
  if (validationError) {
    return { available: false, error: validationError };
  }

  const { supabase, user } = await requireUser();

  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username.toLowerCase())
    .neq("id", user.id)
    .maybeSingle();

  return { available: !data, error: data ? ("taken" as const) : null };
}

export async function changeUsername(username: string) {
  const validationError = validateUsername(username);
  if (validationError) {
    return { error: validationError };
  }

  const { supabase, user } = await requireUser();

  const { error } = await supabase
    .from("profiles")
    .update({ username: username.toLowerCase() })
    .eq("id", user.id);

  if (error) {
    return { error: error.code === "23505" ? ("taken" as const) : ("unknown" as const) };
  }

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  return { error: null };
}

export async function uploadAvatar(formData: FormData) {
  const { supabase, user } = await requireUser();

  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "no_file" as const };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${user.id}/avatar.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, file, { upsert: true, contentType: file.type });

  if (uploadError) return { error: "upload_failed" as const };

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: path })
    .eq("id", user.id);

  if (updateError) return { error: "update_failed" as const };

  revalidatePath("/dashboard/settings");
  return { error: null };
}
