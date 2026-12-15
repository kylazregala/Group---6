

export type UserRole = 'student' | 'admin';

export type FoodEntryStatus = 'pending' | 'approved' | 'rejected';

export const FOOD_ENTRY_STATUS: FoodEntryStatus[] = ['pending', 'approved', 'rejected'];

export type FoodCategory =
    | 'Stew'
    | 'Soup'
    | 'Fried'
    | 'Boiled'
    | 'Steamed'
    | 'Soda'
    | 'Coffee'
    | 'Juice'
    | 'Milk Tea'
    | 'Snacks'
    | 'Desserts';

export const FOOD_CATEGORIES: FoodCategory[] = [
    'Stew',
    'Soup',
    'Fried',
    'Boiled',
    'Steamed',
    'Soda',
    'Coffee',
    'Juice',
    'Milk Tea',
    'Snacks',
    'Desserts'
];


export type LocationCategory = 'Inside Campus' | 'Outside Campus';

export const LOCATION_CATEGORIES: LocationCategory[] = [
    'Inside Campus',
    'Outside Campus'
];

export type FoodEntryCardVariant = 'favorite' | 'browse' | 'manage' | 'moderate';

export type RejectionReason = 'Price Outdated' | 'Not A Food Image' | 'Duplicate Entry' | 'Broad Address Description' | 'Other';

export const REJECTION_REASON: RejectionReason[] = ['Price Outdated', 'Not A Food Image', 'Duplicate Entry', 'Broad Address Description', 'Other'];
// ==========================================
// PROFILES DB TABLE
// ==========================================

export type Profile = {
    id: string;
    username: string;
    email: string;
    role: UserRole;
    created_at: string;
};

export type LoginFormData = {
    email: string;
    password: string;
};

export type RegistrationFormData = {
    username: string;
    email: string;
    password: string;
};

export type ChangePasswordFormData = {
    new_password: string;
    confirm_password: string;
};

// ==========================================
// FOOD_ENTRIES DB TABLE
// ==========================================

export type FoodEntry = {
    id: number;
    user_id: string;
    food_name: string;
    food_category: FoodCategory;
    location_category: LocationCategory;
    price: number;
    address_description: string;
    image_path: string | null;
    status: FoodEntryStatus;
    rejection_reason: RejectionReason | null;
    rejection_others_note: string | null;
    reviewed_by: string | null;
    reviewed_at: string | null;
    created_at: string;
    updated_at: string;

    // Additional display data
    username: string;
    trial_count: number;
    image_url: string | null;
    has_tried: boolean;
};

export type FoodEntryFormData = {
    food_name: string;
    price: number;
    food_category: FoodCategory;
    location_category: LocationCategory;
    address_description: string;
    image: File | null;
};

export type RejectFoodEntryFormData = {
    rejection_reason: RejectionReason;
    rejection_others_note: string;
};

// ==========================================
// FOOD ENTRY INSERT / UPDATE / MODERATION
// ==========================================

export type FoodEntryInsert = {
    user_id: string;
    food_name: string;
    price: number;
    food_category: FoodCategory;
    location_category: LocationCategory;
    address_description: string;
    image_path?: string | null;
    status?: FoodEntryStatus;
};

export type FoodEntryUpdate = {
    food_name?: string;
    price?: number;
    food_category?: FoodCategory;
    location_category?: LocationCategory;
    address_description?: string;
    image_path?: string | null;
    status?: "pending";
    updated_at?: string;
    reviewed_by?: string | null;
    reviewed_at?: string | null;
    rejection_reason?: RejectionReason | null;
    rejection_others_note?: string | null;
};

export type FoodEntryModeration = {
    status: "approved" | "rejected";
    reviewed_by: string;
    reviewed_at: string;
    rejection_reason?: RejectionReason | null;
    rejection_others_note?: string | null;
};

// ==========================================
// FOOD TRIAL INSERT
// ==========================================

export type FoodTrialInsert = {
    user_id: string;
    food_entry_id: number;
};

// ==========================================
// REUSABLE COMPONENT PROPS
// ==========================================

export type FoodEntryCardProps = {
    food_entry: FoodEntry;
    variant: FoodEntryCardVariant;

    // Student actions
    onConfirm?: (id: number) => void;

    // Manage actions
    onEdit?: (entry: FoodEntry) => void;
    onDelete?: (entry: FoodEntry) => void;
    isDeleting?: boolean;

    // Admin moderation actions
    onApprove?: (id: number) => void;
    onReject?: (
        id: number,
        rejectionData: RejectFoodEntryFormData
    ) => void;
    isReviewing?: boolean;

    decision?: "approve" | "reject" | null;
    onDecisionChange?: (decision: "approve" | "reject" | null) => void;
};

// ==========================================
// ADMIN DASHBOARD / STATISTICS
// ==========================================

export type AdminDashboardStats = {
    total_students: number;
    total_food_entries: number;
    pending_entries: number;
    approved_entries: number;
    rejected_entries: number;
    total_trials: number;
};

export type StudentDashboardStats = {
    total_submissions: number;
    pending_entries: number;
    approved_entries: number;
    rejected_entries: number;
    total_trials: number;
};
