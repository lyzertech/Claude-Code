const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export interface FinanceAccount {
  id: number;
  user_id: number;
  name: string;
  account_type: 'cash' | 'bank' | 'ewallet' | 'credit_card' | 'investment' | 'other';
  balance: number;
  currency: string;
  bank_name?: string;
  account_number?: string;
  description?: string;
  icon?: string;
  color?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateAccountInput {
  name: string;
  account_type: 'cash' | 'bank' | 'ewallet' | 'credit_card' | 'investment' | 'other';
  balance?: number;
  currency?: string;
  bank_name?: string;
  account_number?: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface UpdateAccountInput {
  name?: string;
  account_type?: 'cash' | 'bank' | 'ewallet' | 'credit_card' | 'investment' | 'other';
  balance?: number;
  bank_name?: string;
  account_number?: string;
  description?: string;
  icon?: string;
  color?: string;
  is_active?: boolean;
}

export const financeAccountsApi = {
  async getAll(): Promise<FinanceAccount[]> {
    const response = await fetch(`${API_BASE_URL}/api/finance/accounts`);
    if (!response.ok) {
      throw new Error('Failed to fetch accounts');
    }
    const data = await response.json();
    return data.data;
  },

  async getById(id: number): Promise<FinanceAccount> {
    const response = await fetch(`${API_BASE_URL}/api/finance/accounts/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch account');
    }
    const data = await response.json();
    return data.data;
  },

  async create(input: CreateAccountInput): Promise<FinanceAccount> {
    const response = await fetch(`${API_BASE_URL}/api/finance/accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      throw new Error('Failed to create account');
    }
    const data = await response.json();
    return data.data;
  },

  async update(id: number, input: UpdateAccountInput): Promise<FinanceAccount> {
    const response = await fetch(`${API_BASE_URL}/api/finance/accounts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      throw new Error('Failed to update account');
    }
    const data = await response.json();
    return data.data;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/finance/accounts/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete account');
    }
  },

  async createTransfer(input: { account_id: number; destination_account_id: number; amount: number; note?: string }) {
    const response = await fetch(`${API_BASE_URL}/api/finance/transfers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to record transfer');
    return data.data;
  },

  async getTransactions() {
    const response = await fetch(`${API_BASE_URL}/api/finance/transactions`);
    if (!response.ok) throw new Error('Failed to fetch transactions');
    const data = await response.json();
    return data.data;
  },

  async getTotalIncome(): Promise<number> {
    const response = await fetch(`${API_BASE_URL}/api/finance/transactions/income-total`);
    if (!response.ok) throw new Error('Failed to fetch total income');
    const data = await response.json();
    return Number(data.data);
  },

  async getTotalExpenses(): Promise<number> {
    const response = await fetch(`${API_BASE_URL}/api/finance/transactions/expense-total`);
    if (!response.ok) throw new Error('Failed to fetch total expenses');
    const data = await response.json();
    return Number(data.data);
  },

  async createTransaction(input: { account_id: number; transaction_type: 'income' | 'expense'; amount: number; category: string; note?: string }) {
    const response = await fetch(`${API_BASE_URL}/api/finance/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to record transaction');
    return data.data;
  },

  async getTotalBalance(): Promise<Record<string, number>> {
    const response = await fetch(`${API_BASE_URL}/api/finance/accounts/balance`);
    if (!response.ok) {
      throw new Error('Failed to fetch total balance');
    }
    const data = await response.json();
    return data.data;
  },
};
