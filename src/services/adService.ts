// Types
export interface AdSubmission {
    campaignName: string;
    objective: "TRAFFIC" | "CONVERSIONS";
    adText: string;
    cta: string;
    musicMode: "EXISTING" | "UPLOAD" | "NONE";
    musicId?: string;
    uploadedFile?: File;
}

export const adService = {
    // Validate Music ID API Mock
    validateMusicId: async (musicId: string): Promise<boolean> => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Mock logic: ID must start with "m_" and be > 5 chars
                if (musicId.startsWith("m_") && musicId.length > 5) {
                    resolve(true);
                } else {
                    // Sometimes fail randomly
                    if (Math.random() > 0.9) {
                        reject(new Error("Network error during validation"));
                    } else {
                        resolve(false);
                    }
                }
            }, 600);
        });
    },

    // Upload Music Mock
    uploadMusic: async (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (file.size > 5 * 1024 * 1024) { // 5MB limit mock
                    reject(new Error("File too large"));
                } else {
                    resolve("m_uploaded_" + Date.now());
                }
            }, 1500);
        });
    },

    // Submit Ad Mock
    createAd: async (data: AdSubmission): Promise<{ success: boolean; id?: string }> => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate Geo-Restriction Error randomly
                if (Math.random() < 0.1) {
                    reject(new Error("Geo-Restriction: Authorization needed for this region (403)."));
                    return;
                }

                // Simulate Token Expiry randomly
                if (Math.random() < 0.05) {
                    reject(new Error("Token Expired: Please reconnect your account."));
                    return;
                }

                console.log("Ad Submitted:", data);
                resolve({ success: true, id: "ad_" + Date.now() });
            }, 1200);
        });
    }
};
