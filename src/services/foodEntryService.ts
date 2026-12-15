
import { supabase } from "../lib/supabaseClient";

import type {
    FoodEntry,
    FoodEntryFormData,
    FoodEntryUpdate,
    FoodEntryModeration,
    RejectFoodEntryFormData,
} from "../types";

import { uploadFoodEntryImage } from "./uploadFoodEntryImage";

// ==========================================
// ADD FOOD ENTRY
// ==========================================

export async function addFoodEntry(
    entry: FoodEntryFormData
): Promise<void> {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("You must be logged in to add a food entry.");
    }

    const { data, error } = await supabase
        .from("food_entries")
        .insert({
            user_id: user.id,
            food_name: entry.food_name,
            price: entry.price,
            food_category: entry.food_category,
            location_category: entry.location_category,
            address_description: entry.address_description,
            status: "pending",
        })
        .select("id")
        .single();

    if (error) throw error;

    if (entry.image) {
        await uploadFoodEntryImage(data.id, entry.image);
    }
}

// ==========================================
// GET FOOD ENTRIES
// ==========================================

export async function getFoodEntries(): Promise<FoodEntry[]> {
    const {
        data: { session },
        error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    const user = session?.user ?? null;

    // Determine the user's role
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

    // Retrieve food entries
    let query = supabase
        .from("food_entries")
        .select("*")
        .order("id");

    if (!isAdmin) {
        query = query.eq("status", "approved");
    }

    const { data: entries, error: entriesError } = await query;

    if (entriesError) throw entriesError;

    if (!entries || entries.length === 0) {
        return [];
    }

    // Retrieve submitter and reviewer usernames
    const userIds = [
        ...new Set([
            ...entries.map((entry) => entry.user_id),
            ...entries
                .map((entry) => entry.reviewed_by)
                .filter((id): id is string => id !== null),
        ]),
    ];

    const { data: profiles, error: profilesError } = await supabase
        .from("food_entry_submitters")
        .select("id, username")
        .in("id", userIds);

    if (profilesError) throw profilesError;

    // Retrieve trial counts
    const entryIds = entries.map((entry) => entry.id);

    const { data: trials, error: trialsError } = await supabase
        .from("food_entry_trial_counts")
        .select("food_entry_id, trial_count")
        .in("food_entry_id", entryIds);

    if (trialsError) throw trialsError;

    // Retrieve current user's trial records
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

    // Combine retrieved information
    const result: FoodEntry[] = await Promise.all(
        entries.map(async (entry) => {
            const submitter = profiles.find(
                (profile) => profile.id === entry.user_id
            );

            const reviewer = profiles.find(
                (profile) => profile.id === entry.reviewed_by
            );

            const entryTrial = trials.find(
                (trial) => trial.food_entry_id === entry.id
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
                username: submitter?.username ?? "Unknown Student",
                reviewed_by: reviewer?.username ?? null,
                trial_count: entryTrial?.trial_count ?? 0,
                image_url: imageUrl,
                has_tried: userTrials.some(
                    (trial) => trial.food_entry_id === entry.id
                ),
            };
        })
    );

    return result;
}

// ==========================================
// GET MY FOOD ENTRIES
// ==========================================

export async function getMyFoodEntries(): Promise<FoodEntry[]> {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("You must be logged in to view your food entries.");
    }

    const { data: entries, error: entriesError } = await supabase
        .from("food_entries")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (entriesError) throw entriesError;

    if (!entries || entries.length === 0) return [];

    const entryIds = entries.map((entry) => entry.id);

    const { data: trials, error: trialsError } = await supabase
        .from("food_entry_trial_counts")
        .select("food_entry_id, trial_count")
        .in("food_entry_id", entryIds);

    if (trialsError) throw trialsError;

    const { data: userTrials, error: userTrialsError } = await supabase
        .from("food_trials")
        .select("food_entry_id")
        .eq("user_id", user.id)
        .in("food_entry_id", entryIds);

    if (userTrialsError) throw userTrialsError;

    return Promise.all(
        entries.map(async (entry) => {
            const entryTrial = trials?.find(
                (trial) => trial.food_entry_id === entry.id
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
                username: "",
                trial_count: entryTrial?.trial_count ?? 0,
                image_url: imageUrl,
                has_tried: (userTrials ?? []).some(
                    (trial) => trial.food_entry_id === entry.id
                ),
            };
        })
    );
}

// ==========================================
// UPDATE FOOD ENTRY
// ==========================================

export async function updateFoodEntry(
    entryId: number,
    updates: FoodEntryUpdate,
    newImage?: File | null
): Promise<void> {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("You must be logged in to edit a food entry.");
    }

    const { data: existingEntry, error: fetchError } = await supabase
        .from("food_entries")
        .select("id, user_id, image_path")
        .eq("id", entryId)
        .single();

    if (fetchError) throw fetchError;

    if (!existingEntry || existingEntry.user_id !== user.id) {
        throw new Error("You are not authorized to edit this food entry.");
    }

    const payload: FoodEntryUpdate = {
        ...updates,
        status: "pending",
        reviewed_by: null,
        reviewed_at: null,
        rejection_reason: null,
        rejection_others_note: null,
        updated_at: new Date().toISOString(),
    };

    const { error: updateError } = await supabase
        .from("food_entries")
        .update(payload)
        .eq("id", entryId)
        .eq("user_id", user.id);

    if (updateError) throw updateError;

    if (newImage) {
        if (existingEntry.image_path) {
            const { error: removeError } = await supabase.storage
                .from("food-photos")
                .remove([existingEntry.image_path]);

            if (removeError) throw removeError;
        }

        await uploadFoodEntryImage(entryId, newImage);
    }
}

// ==========================================
// DELETE FOOD ENTRY
// ==========================================

export async function deleteFoodEntry(entryId: number): Promise<void> {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("You must be logged in to delete a food entry.");
    }

    const { data: existingEntry, error: fetchError } = await supabase
        .from("food_entries")
        .select("id, user_id, image_path")
        .eq("id", entryId)
        .single();

    if (fetchError) throw fetchError;

    if (!existingEntry || existingEntry.user_id !== user.id) {
        throw new Error("You are not authorized to delete this food entry.");
    }

    if (existingEntry.image_path) {
        const { error: storageError } = await supabase.storage
            .from("food-photos")
            .remove([existingEntry.image_path]);

        if (storageError) throw storageError;
    }

    const { error: trialsError } = await supabase
        .from("food_trials")
        .delete()
        .eq("food_entry_id", entryId);

    if (trialsError) throw trialsError;

    const { error: deleteError } = await supabase
        .from("food_entries")
        .delete()
        .eq("id", entryId)
        .eq("user_id", user.id);

    if (deleteError) throw deleteError;
}

// ==========================================
// APPROVE FOOD ENTRY
// ==========================================

export async function approveFoodEntry(entryId: number): Promise<void> {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("You must be logged in to approve an entry.");
    }

    const moderationData: FoodEntryModeration = {
        status: "approved",
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
        .from("food_entries")
        .update(moderationData)
        .eq("id", entryId)
        .eq("status", "pending")
        .select("id");

    if (error) throw error;

    if (!data || data.length === 0) {
        throw new Error("Entry not found or it has already been reviewed.");
    }
}

// ==========================================
// REJECT FOOD ENTRY
// ==========================================

export async function rejectFoodEntry(
    entryId: number,
    rejectionData: RejectFoodEntryFormData
): Promise<void> {
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
        throw new Error("You must be logged in to reject an entry.");
    }

    const moderationData: FoodEntryModeration = {
        status: "rejected",
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        rejection_reason: rejectionData.rejection_reason,
        rejection_others_note: rejectionData.rejection_others_note || null,
    };

    const { data, error } = await supabase
        .from("food_entries")
        .update(moderationData)
        .eq("id", entryId)
        .eq("status", "pending")
        .select("id");

    if (error) throw error;

    if (!data || data.length === 0) {
        throw new Error("Entry not found or it has already been reviewed.");
    }
}
