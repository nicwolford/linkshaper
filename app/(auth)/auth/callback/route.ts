import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  // Supabase OAuth code exchange wired up in a later pass.
  return NextResponse.redirect(origin);
}
