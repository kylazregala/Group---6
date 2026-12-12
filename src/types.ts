export type UserRole = 'user' | 'admin';
export type FoodCategory = 'Stew' | 'Soup' | 'Fried' | 'Boiled' | 'Steamed';

export type UserProfile = {
    id: string
    email: string
    password: string
    role: UserRole
}
export type LoginInput = {
    email: string
    password: string
}

export type SignupInput = {
    username: string
    email: string
    password: string
    role?: UserRole
}

export type EntryDetail = {
    id: number
    name: string
    category: FoodCategory
    descriptive_address: string
    image: string | null
}

export type EntryTriedCounter = {
    entry_id: number
    count: number
}