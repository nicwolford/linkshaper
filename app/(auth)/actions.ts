"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validateUsername } from "@/lib/utils/username";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function checkUsernameAvailability(username: string) {
  const validationError = validateUsername(username);
  if (validationError) {
    return { available: false, error: validationError };
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username.toLowerCase())
    .maybeSingle();

  return { available: !data, error: data ? ("taken" as const) : null };
}

export async function claimUsername(username: string) {
  const validationError = validateUsername(username);
  if (validationError) {
    return { error: validationError };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("profiles")
    .insert({ id: user.id, username: username.toLowerCase() });

  if (error) {
    return { error: error.code === "23505" ? ("taken" as const) : ("unknown" as const) };
  }

  redirect("/dashboard");
}
