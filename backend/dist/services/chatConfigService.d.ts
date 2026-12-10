export interface ChatConfigInput {
    api_url: string | null;
    model: string;
    provider: string;
}
export declare const chatConfigService: {
    getGlobalConfig(): Promise<{
        id: number;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
        provider: string;
        api_url: string | null;
        model: string;
        max_tokens: number | null;
        timeout_seconds: number;
    } | null>;
    saveGlobalConfig(data: ChatConfigInput): Promise<{
        id: number;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
        provider: string;
        api_url: string | null;
        model: string;
        max_tokens: number | null;
        timeout_seconds: number;
    }>;
    getActiveGlobalConfig(): Promise<{
        id: number;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
        provider: string;
        api_url: string | null;
        model: string;
        max_tokens: number | null;
        timeout_seconds: number;
    } | null>;
};
//# sourceMappingURL=chatConfigService.d.ts.map