import { supabase } from "../lib/supabaseClient";
import type { FoodEntry } from "../types";

export async function getTopFoodEntries(): Promise<FoodEntry[]> {
    // Get the three highest trial counts
    const { data: trialCounts, error: trialError } = await supabase
        .from("food_entry_trial_counts")
        .select("food_entry_id, trial_count")
        .order("trial_count", { ascending: false });

    if (trialError) throw trialError;

    if (!trialCounts || trialCounts.length === 0) {
        return [];
    }

    const entryIds = trialCounts.map(item => item.food_entry_id);

    // Retrieve the corresponding approved food entries
    const { data: entries, error: entryError } = await supabase
        .from("food_entries")
        .select("*")
        .eq("status", "approved")
        .in("id", entryIds);

    if (entryError) throw entryError;

    if (!entries || entries.length === 0) {
        return [];
    }

    const userIds = [...new Set(entries.map(entry => entry.user_id))];

    // Retrieve submitter usernames
    const { data: profiles, error: profileError } = await supabase
        .from("food_entry_submitters")
        .select("id, username")
        .in("id", userIds);

    if (profileError) throw profileError;

    // Assemble the food entries with their display information
    const result: FoodEntry[] = await Promise.all(
        entries.map(async (entry) => {
            const trial = trialCounts.find(
                item => item.food_entry_id === entry.id
            );

            const profile = profiles.find(
                item => item.id === entry.user_id
            );

            let imageUrl: string | null = null;

            if (entry.image_path) {
                const { data, error } = await supabase
                    .storage
                    .from("food-photos")
                    .createSignedUrl(entry.image_path, 3600);

                if (error) throw error;

                imageUrl = data.signedUrl;
            }

            return {
                ...entry,
                username: profile?.username ?? "Unknown Student",
                trial_count: trial?.trial_count ?? 0,
                image_url: imageUrl,
                has_tried: false
            };
        })
    );

    // Preserve the order from highest to lowest trial count
    return result
    .sort((a, b) => b.trial_count - a.trial_count)
    .slice(0, 3);
}