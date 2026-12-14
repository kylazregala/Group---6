
import { supabase } from "../lib/supabaseClient";
import type { FoodEntryFormData } from "../types";
import { uploadFoodEntryImage } from "../services/uploadFoodEntryImage";

export async function addFoodEntry(entry: FoodEntryFormData): Promise<void> {
    // Get the currently authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("You must be logged in to add a food entry.");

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
}
