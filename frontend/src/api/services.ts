import client from "./client";
import type {
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    Medication,
    Pharmacy,
    PharmacyDetail,
    InventoryItem,
    InventoryUpdateRequest,
    SearchResult,
} from "../types";

export const authService = {
    login: async (data: LoginRequest): Promise<TokenResponse> => {
        const res = await client.post<TokenResponse>("/auth/login", data);
        return res.data;
    },

    register: async (data: RegisterRequest): Promise<TokenResponse> => {
        const res = await client.post<TokenResponse>("/auth/register", data);
        return res.data;
    },
};

export const medicationService = {
    getAll: async (inStock?: boolean): Promise<Medication[]> => {
        const params = inStock !== undefined ? { inStock } : {};
        const res = await client.get<Medication[]>("/medications", { params });
        return res.data;
    },
};

export const pharmacyService = {
    getAll: async (): Promise<Pharmacy[]> => {
        const res = await client.get<Pharmacy[]>("/pharmacies");
        return res.data;
    },

    getById: async (id: string): Promise<PharmacyDetail> => {
        const res = await client.get<PharmacyDetail>(`/pharmacies/${id}`);
        return res.data;
    },
};

export const inventoryService = {
    update: async (data: InventoryUpdateRequest): Promise<InventoryItem> => {
        const res = await client.post<InventoryItem>("/inventory/update", data);
        return res.data;
    },

    getByPharmacy: async (pharmacyId: string): Promise<InventoryItem[]> => {
        const res = await client.get<InventoryItem[]>(`/inventory/${pharmacyId}`);
        return res.data;
    },
};

export const searchService = {
    search: async (medication: string): Promise<SearchResult[]> => {
        const res = await client.get<SearchResult[]>("/search", {
            params: { medication },
        });
        return res.data;
    },
};
