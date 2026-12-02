import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { getSupabaseConfig } from "./env";

export async function createClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  const cookieStore = await cookies();

  return createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components can read cookies but only actions and handlers can write them.
        }
      },
    },
  });
}

/** Checks the access token with Supabase before using it for private data. */
export async function getCurrentUser(): Promise<{ client: Awaited<ReturnType<typeof createClient>>; user: User | null }> {
  const client = await createClient();
  if (!client) return { client: null, user: null };

  const { data, error } = await client.auth.getUser();
  return { client, user: error ? null : data.user };
}
