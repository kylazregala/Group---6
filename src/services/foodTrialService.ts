
import { supabase } from "../lib/supabaseClient";
import type { FoodTrialInsert } from "../types";

// Add a food trial confirmation
export async function addFoodTrial(
  trial: FoodTrialInsert
): Promise<void> {
  // Get the authenticated user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error(
      "You must be logged in to confirm a food trial."
    );
  }

  // Insert the confirmation
  const { error } = await supabase
    .from("food_trials")
    .insert({
      user_id: user.id,
      food_entry_id: trial.food_entry_id,
    });

  if (error) throw error;
}

// Remove a food trial confirmation
export async function removeFoodTrial(
  trial: FoodTrialInsert
): Promise<void> {
  // Get the authenticated user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error(
      "You must be logged in to remove a food trial."
    );
  }

  // Remove only the current user's confirmation
  const { error } = await supabase
    .from("food_trials")
    .delete()
    .eq("user_id", user.id)
    .eq("food_entry_id", trial.food_entry_id);

  if (error) throw error;
}
