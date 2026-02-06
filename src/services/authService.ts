import { z } from "zod";

// Mock types
export interface User {
    id: string;
    name: string;
    email: string;
    avatar: string;
    accountId: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    token: string | null;
}

// Mock database
const MOCK_USER: User = {
    id: "u_123456789",
    name: "Demo User",
    email: "demo@tiktok.com",
    avatar: "https://ui.shadcn.com/avatars/01.png",
    accountId: "act_987654321",
};

export const authService = {
    // Simulate redirect to TikTok OAuth
    initiateLogin: () => {
        // In a real app, this would redirect to https://www.tiktok.com/v2/auth/authorize...
        // We will simulate this by returning a URL that the UI "redirects" to (mocking via internal route)
        return "/auth/callback?code=mock_auth_code_123";
    },

    // Simulate exchanging code for token
    login: async (code: string): Promise<{ user: User; token: string }> => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (code === "mock_auth_code_123") {
                    const token = "tk_access_token_xyz_" + Date.now();
                    localStorage.setItem("tiktok_ads_token", token);
                    resolve({ user: MOCK_USER, token });
                } else {
                    reject(new Error("Invalid authorization code"));
                }
            }, 1000); // Simulate network delay
        });
    },

    logout: async (): Promise<void> => {
        return new Promise((resolve) => {
            setTimeout(() => {
                localStorage.removeItem("tiktok_ads_token");
                resolve();
            }, 500);
        });
    },

    // Check valid session
    checkSession: async (): Promise<User | null> => {
        return new Promise((resolve) => {
            const token = localStorage.getItem("tiktok_ads_token");
            if (token) {
                // Mock verification - in real app would call /me endpoint
                resolve(MOCK_USER);
            } else {
                resolve(null);
            }
        });
    },
};
