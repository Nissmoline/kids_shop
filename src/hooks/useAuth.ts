import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase, supabaseConfigError } from "../lib/supabase";

export type AuthActionResult = {
  ok: boolean;
  message?: string;
};

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState(!isSupabaseConfigured);
  const [isAdminLoading, setIsAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setIsAuthLoading(false);
      setIsAdmin(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setIsAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;

    const userId = session?.user.id;
    if (!userId) {
      setIsAdmin(false);
      setAdminError(null);
      return;
    }

    let active = true;
    setIsAdminLoading(true);
    setAdminError(null);

    async function checkAdminAccess() {
      const { data, error } = await client
        .from("admin_users")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();

        if (!active) return;

        if (error) {
          setIsAdmin(false);
          setAdminError("Не удалось проверить права администратора. Проверь таблицу public.admin_users.");
        } else {
          setIsAdmin(Boolean(data));
        }

        if (active) setIsAdminLoading(false);
    }

    checkAdminAccess().catch(() => {
      if (!active) return;
      setIsAdmin(false);
      setAdminError("Не удалось проверить права администратора. Проверь таблицу public.admin_users.");
      setIsAdminLoading(false);
    });

    return () => {
      active = false;
    };
  }, [session]);

  async function signIn(email: string, password: string): Promise<AuthActionResult> {
    if (!supabase) {
      return { ok: false, message: supabaseConfigError ?? "Supabase не подключен." };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? { ok: false, message: "Неверный email или пароль." } : { ok: true };
  }

  async function signUpCustomer(email: string, password: string): Promise<AuthActionResult> {
    if (!supabase) {
      return { ok: false, message: supabaseConfigError ?? "Supabase не подключен." };
    }

    const { error } = await supabase.auth.signUp({ email, password });
    return error
      ? { ok: false, message: "Не удалось создать аккаунт покупателя." }
      : { ok: true, message: "Аккаунт создан. Если включено подтверждение email, проверь почту." };
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setSession(null);
    setIsAdmin(false);
  }

  return {
    session,
    user: session?.user ?? null,
    email: session?.user.email ?? null,
    isAuthLoading,
    isAdmin,
    isAdminLoading,
    adminError,
    signIn,
    signUpCustomer,
    signOut,
  };
}
