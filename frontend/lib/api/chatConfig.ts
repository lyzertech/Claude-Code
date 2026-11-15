const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface ChatConfig {
  id: number;
  provider: string;
  api_url: string | null;
  model: string;
  max_tokens: number | null;
  timeout_seconds: number;
  is_active: boolean;
}

export const chatConfigApi = {
  async get() {
    const response = await fetch(`${API_BASE_URL}/api/chat/config`);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to load chat configuration');
    return result.data as ChatConfig | null;
  },

  async save(config: { api_url?: string; model: string; provider?: string }) {
    const response = await fetch(`${API_BASE_URL}/api/chat/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to save chat configuration');
    return result.data as ChatConfig;
  },
};
