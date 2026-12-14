import { supabase } from "../lib/supabaseClient";
import type { Profile } from "../types";

export async function getUserProfile(userId: string): Promise<Profile> {
    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

    if (error) {
        throw error;
    }

    return data as Profile;
}