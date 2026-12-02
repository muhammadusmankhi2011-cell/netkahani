import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/my-list";
}

export async function GET(request: NextRequest) {
  const target = new URL(safeNext(request.nextUrl.searchParams.get("next")), request.url);
  const code = request.nextUrl.searchParams.get("code");
  const client = await createClient();

  if (!code || !client) {
    target.pathname = "/signin";
    target.search = "?error=confirm";
    return NextResponse.redirect(target);
  }

  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) {
    target.pathname = "/signin";
    target.search = "?error=confirm";
  }
  return NextResponse.redirect(target);
}
