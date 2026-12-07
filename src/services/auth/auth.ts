import { supabase } from "@/providers/supabaseProvider";
import type { LoginPayload } from "@/types/auth";

export async function loginWithEmail({ email, password }: LoginPayload) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) throw new Error(error.message);
  return data;
}
