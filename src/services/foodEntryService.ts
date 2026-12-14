
import { supabase } from "../lib/supabaseClient";
import type { FoodEntry, FoodEntryFormData } from "../types";

import { uploadFoodEntryImage } from "./uploadFoodEntryImage";
import { addFoodTrial } from "./foodTrialService";

export async function addFoodEntry(
    entry: FoodEntryFormData,
    hasTried: boolean = false
): Promise<void> {

    // Get the currently authenticated user
    const {
        data: { user },
        error: userError
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("You must be logged in to add a food entry.");
    }

    // Insert the food entry first
    const { data, error } = await supabase
        .from("food_entries")
        .insert({
            user_id: user.id,
            food_name: entry.food_name,
            price: entry.price,
            food_category: entry.food_category,
            location_category: entry.location_category,
            address_description: entry.address_description
        })
        .select("id")
        .single();

    if (error) throw error;

    // Upload the image if one was provided
    if (entry.image) {
        await uploadFoodEntryImage(data.id, entry.image);
    }

    // Save the food trial if the checkbox was checked
    if (hasTried) {
        await addFoodTrial({
            user_id: user.id,
            food_entry_id: data.id
        });
    }
}


// ==========================================
// GET FOOD ENTRIES
// ==========================================

export async function getFoodEntries(): Promise<FoodEntry[]> {

    // 1. Get the current session, if any
    const { data: { session }, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    const user = session?.user ?? null;

    // 2. Determine the user's role
    let isAdmin = false;

    if (user) {
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        isAdmin = profile.role === "admin";
    }

    // 3. Retrieve food entries
    let query = supabase
        .from("food_entries")
        .select("*")
        .order("id");

    // Guests and students only see approved entries
    if (!isAdmin) {
        query = query.eq("status", "approved");
    }

    const { data: entries, error: entriesError } = await query;

    if (entriesError) throw entriesError;

    if (!entries || entries.length === 0) {
        return [];
    }

    // 4. Retrieve submitter usernames
    const userIds = [
        ...new Set(entries.map(entry => entry.user_id))
    ];

    const { data: profiles, error: profilesError } = await supabase
        .from("food_entry_submitters")
        .select("id, username")
        .in("id", userIds);

    if (profilesError) throw profilesError;

    // 5. Retrieve trial counts
    const entryIds = entries.map(entry => entry.id);

    const { data: trials, error: trialsError } = await supabase
        .from("food_entry_trial_counts")
        .select("food_entry_id, trial_count")
        .in("food_entry_id", entryIds);

    if (trialsError) throw trialsError;

    // 6. Retrieve the current user's trial records
    let userTrials: { food_entry_id: number }[] = [];

    if (user) {
        const { data, error: userTrialsError } = await supabase
            .from("food_trials")
            .select("food_entry_id")
            .eq("user_id", user.id)
            .in("food_entry_id", entryIds);

        if (userTrialsError) throw userTrialsError;

        userTrials = data ?? [];
    }

    // 7. Combine the retrieved information
    const result: FoodEntry[] = await Promise.all(
        entries.map(async (entry) => {

            const submitter = profiles.find(
                profile => profile.id === entry.user_id
            );

            const entryTrial = trials.find(
                trial => trial.food_entry_id === entry.id
            );

            // Generate a signed image URL
            let imageUrl: string | null = null;

            if (entry.image_path) {
                const {
                    data,
                    error
                } = await supabase
                    .storage
                    .from("food-photos")
                    .createSignedUrl(entry.image_path, 3600);

                if (error) throw error;

                imageUrl = data.signedUrl;
            }

            return {
                ...entry,
                username: submitter?.username ?? "Unknown Student",
                trial_count: entryTrial?.trial_count ?? 0,
                image_url: imageUrl,
                has_tried: userTrials.some(
                    trial => trial.food_entry_id === entry.id
                )
            };
        })
    );

    return result;
}