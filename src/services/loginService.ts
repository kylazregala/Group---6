import { supabase } from "../lib/supabaseClient";
import type { LoginFormData, UserRole } from "../types";

export async function loginUser(
    credentials: LoginFormData
): Promise<UserRole> {

    // 1. Authenticate using Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
    });

    if (error) throw error;

    // 2. Retrieve the user's profile and role
    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

    if (profileError) {
        await supabase.auth.signOut();
        throw profileError;
    }

    return profile.role as UserRole;
}
