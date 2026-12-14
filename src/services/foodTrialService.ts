import { supabase } from "../lib/supabaseClient";
import type { FoodEntryTrialInsert } from "../types";

export async function addFoodTrial(trial: FoodEntryTrialInsert): Promise<void> {

    // Get the authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("You must be logged in to confirm a food trial.");

    // Insert the confirmation
    const { error } = await supabase
        .from("food_trials")
        .insert({
            user_id: user.id,
            food_entry_id: trial.food_entry_id
        });

    if (error) throw error;
}

export async function removeFoodTrial(trial: FoodEntryTrialInsert): Promise<void> {

    // Get the authenticated user
    const { data: { user }, error: userError } =
        await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("You must be logged in to remove a food trial.");

    // Remove the user's confirmation
    const { error } = await supabase
        .from("food_trials")
        .delete()
        .eq("user_id", user.id)
        .eq("food_entry_id", trial.food_entry_id);

    if (error) throw error;
}