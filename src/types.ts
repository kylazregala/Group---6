export type UserRole = 'student' | 'admin';
export type FoodEntryStatus = 'pending' | 'approved' | 'rejected';
export type FoodCategory = 'Stew' | 'Soup' | 'Fried' | 'Boiled' | 'Steamed';
export type LocationCategory = 'Inside Campus' | 'Outside Campus';
export type FoodEntryCardVariant = 'favorite' | 'browse' | 'manage' | 'moderate';
export type RejectionReason = 'Price Outdated' | 'Not A Food Image' | 'Other';

// Data needed by the Student Favorites section.
export type StudentFavorite = FoodEntryWithDetails;

// PROFILES DB TABLE
export type Profile = {
    id: string
    email: string
    password: string
    role: UserRole
    created_at: string
}
export type LoginFormData = {
    email: string
    password: string
}

export type RegistrationFormData = {
    username: string
    email: string
    password: string
}

export type ChangePasswordFormData = {
    new_password: string
    confirm_password: string
}

// FOOD_ENTRIES DB TABLE
export type FoodEntry = {
    id: number
    user_id: string
    food_name: string
    food_category: FoodCategory
    location_category: LocationCategory
    price: number
    address_description: string
    image_path: string | null
    status: FoodEntryStatus
    rejection_reason: RejectionReason | null
    rejection_others_note: string | null
    reviewed_by: string | null
    reviewed_at: string | null
    created_at: string
    updated_at: string
}

export type FoodEntryFormData = {
  food_name: string
  price: number
  food_category: FoodCategory
  location_category: LocationCategory
  address_description: string
  image: File | null
}

export type RejectFoodEntryFormData = {
  rejection_reason: RejectionReason
  rejection_note: string
}

// FOOD_TRIALS DB TABLE
export type FoodEntryTrial = {
    id: string
    user_id: string
    food_entry_id: string
    created_at: number
}

// Food entry with the profile of its submitter.
export type FoodEntryWithSubmitter = FoodEntry & {
    submitter: Profile
}

// Food entry with its confirmation count.
export type FoodEntryWithTrialCount = FoodEntry & {
    trial_count: number
}

// Food entry with submitter information
// and confirmation count.
export type FoodEntryWithDetails = FoodEntry & {
    submitter: Profile
    trial_count: number
}

// Food entry with submitter, confirmation count,
// and the profile of the reviewing admin.
export type FoodEntryWithReviewDetails = FoodEntry & {
    submitter: Profile
    trial_count: number
    reviewer: Profile | null
}

// Food trial with the student who confirmed it.
export type FoodTrialWithStudent = FoodEntryTrial & {
    student: Profile
}

// Data required when creating a food entry.
// Database-generated fields are excluded.
export type FoodEntryInsert = {
  user_id: string
  food_name: string
  price: number
  food_category: FoodCategory
  location_category: LocationCategory
  address_description: string
  image_path?: string | null
  status?: FoodEntryStatus
}

// Data allowed when a student edits their entry.
// The application should reset its status to pending.
export type FoodEntryUpdate = {
  food_name?: string
  price?: number
  food_category?: FoodCategory
  location_category?: LocationCategory
  address_description?: string
  image_path?: string | null
  status?: "pending"
};

// Data used when an admin approves or rejects an entry.
export type FoodEntryModeration = {
  status: "approved" | "rejected"
  reviewed_by: string
  reviewed_at: string
  rejection_reason?: RejectionReason | null
  rejection_note?: string | null
};

// Data used when creating a food trial.
export type FoodEntryTrialInsert = {
  user_id: string
  food_entry_id: string
};

// ==========================================
// REUSABLE COMPONENT PROPS
// ==========================================

// Shared data for FoodEntryCard variants.
export type FoodEntryCardData = {
  food_entry: FoodEntryWithDetails
  variant: FoodEntryCardVariant
}


// ==============================================================================================================================
// ADMIN DASHBOARD / STATISTICS OBJECTS (AGAD NA SA MAASSIGN IF MAGPAIMPLEMENT CYAG METRICS)
// ==============================================================================================================================

export type AdminDashboardStats = {
  total_students: number
  total_food_entries: number
  pending_entries: number
  approved_entries: number
  rejected_entries: number
  total_trials: number
}


export type StudentDashboardStats = {
  total_submissions: number
  pending_entries: number
  approved_entries: number
  rejected_entries: number
  total_trials: number
}