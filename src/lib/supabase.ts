import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./env";

let cachedClient: SupabaseClient | null = null;
let cachedSignature = "";

export function getSupabaseAdmin(): SupabaseClient {
  const { url, serviceKey } = getSupabaseConfig();
  const signature = `${url}:${serviceKey.length}`;

  if (cachedClient && cachedSignature === signature) {
    return cachedClient;
  }

  cachedClient = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  cachedSignature = signature;

  return cachedClient;
}
