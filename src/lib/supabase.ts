import { createClient } from "@supabase/supabase-js";

function cleanEnvValue(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/^['"]|['"]$/g, "") : "";
}

function firstEnvValue(...values: unknown[]) {
  return values.map(cleanEnvValue).find(Boolean) ?? "";
}

function normalizeSupabaseUrl(value: string) {
  return value.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
}

function decodeJwtPayload(token: string) {
  const [, payload] = token.split(".");
  if (!payload) return null;

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(atob(padded)) as { role?: string };
  } catch {
    return null;
  }
}

function isAllowedSupabaseUrl(value: string) {
  try {
    const url = new URL(value);
    const isSupabaseCloud = url.protocol === "https:" && url.hostname.endsWith(".supabase.co");
    const isLocalSupabase =
      (url.protocol === "http:" || url.protocol === "https:") &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1");

    return isSupabaseCloud || isLocalSupabase;
  } catch {
    return false;
  }
}

function isSafeBrowserKey(value: string) {
  if (!value) return false;
  if (value.startsWith("sb_secret_")) return false;

  const payload = decodeJwtPayload(value);
  if (payload?.role === "service_role") return false;

  return value.startsWith("sb_publishable_") || payload?.role === "anon";
}

const supabaseUrl = normalizeSupabaseUrl(
  firstEnvValue(import.meta.env.VITE_SUPABASE_URL, import.meta.env.NEXT_PUBLIC_SUPABASE_URL),
);

const supabaseAnonKey = firstEnvValue(
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

export const supabaseConfigError =
  !supabaseUrl || !supabaseAnonKey
    ? "Supabase не подключен."
    : !isAllowedSupabaseUrl(supabaseUrl)
      ? "Некорректный Supabase URL."
      : !isSafeBrowserKey(supabaseAnonKey)
        ? "В браузер нельзя передавать service_role/sb_secret ключ."
        : null;

export const isSupabaseConfigured = !supabaseConfigError;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
