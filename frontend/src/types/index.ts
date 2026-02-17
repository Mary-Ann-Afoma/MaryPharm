export const Role = {
    ADMIN: "ADMIN",
    STAFF: "STAFF",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export interface User {
    id: string;
    email: string;
    name: string;
    role: Role;
    pharmacyId?: string | null;
}

export interface Pharmacy {
    id: string;
    name: string;
    address: string;
    phone: string;
}

export interface PharmacyDetail extends Pharmacy {
    inventory: InventoryItem[];
}

export interface Medication {
    id: string;
    name: string;
}

export interface InventoryItem {
    id: string;
    pharmacyId: string;
    medicationId: string;
    stockQty: number;
    lastUpdated: string;
    pharmacy?: Pharmacy;
    medication?: Medication;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
    role: Role;
    pharmacyId?: string;
}

export interface TokenResponse {
    access_token: string;
    token_type: string;
    user: User;
}

export interface InventoryUpdateRequest {
    pharmacyId: string;
    medicationId: string;
    newStock: number;
}

export interface SearchResult {
    medication: Medication;
    pharmacies: PharmacyStock[];
}

export interface PharmacyStock {
    pharmacy: Pharmacy;
    stockQty: number;
    lastUpdated: string;
}
