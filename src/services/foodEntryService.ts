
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

    // 1. Get the currently authenticated user
    const {
        data: { user },
        error: userError
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("You must be logged in.");
    }

    // 2. Determine the user's role
    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (profileError) throw profileError;

    const isAdmin = profile.role === "admin";

    // 3. Retrieve food entries
    let query = supabase
        .from("food_entries")
        .select("*")
        .order("id");

    // Students only see approved entries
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
        .from("profiles")
        .select("id, username")
        .in("id", userIds);

    if (profilesError) throw profilesError;

    // 5. Retrieve student trial records
    const entryIds = entries.map(entry => entry.id);

    const { data: trials, error: trialsError } = await supabase
        .from("food_trials")
        .select("food_entry_id, user_id")
        .in("food_entry_id", entryIds);

    if (trialsError) throw trialsError;

    // 6. Combine the retrieved information
    const result: FoodEntry[] = await Promise.all(
        entries.map(async (entry) => {

            const submitter = profiles.find(
                profile => profile.id === entry.user_id
            );

            const entryTrials = trials.filter(
                trial => trial.food_entry_id === entry.id
            );

            // Generate signed image URL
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
                image_url: imageUrl,
                trial_count: entryTrials.length,
                has_tried: entryTrials.some(
                    trial => trial.user_id === user.id
                )
            };
        })
    );

    return result;
}
