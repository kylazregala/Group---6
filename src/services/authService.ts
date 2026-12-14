import { supabase } from "../lib/supabaseClient";

export async function isUserAuthenticated(): Promise<boolean> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) throw error;

  return !!session?.user;
}