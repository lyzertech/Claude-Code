import { prisma } from '../utils/prisma.js';
import { FinanceAccountType } from '@prisma/client';

export interface CreateAccountInput {
  user_id: number;
  name: string;
  account_type: FinanceAccountType;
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
  account_type?: FinanceAccountType;
  balance?: number;
  bank_name?: string;
  account_number?: string;
  description?: string;
  icon?: string;
  color?: string;
  is_active?: boolean;
}

export const financeAccountService = {
  async getAccountsByUserId(userId: number) {
    return prisma.finance_accounts.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
    });
  },

  async getAccountById(id: number, userId: number) {
    return prisma.finance_accounts.findFirst({
      where: { id, user_id: userId },
    });
  },

  async createAccount(data: CreateAccountInput) {
    return prisma.finance_accounts.create({
      data: {
        user_id: data.user_id,
        name: data.name,
        account_type: data.account_type,
        balance: data.balance || 0,
        currency: data.currency || 'IDR',
        bank_name: data.bank_name,
        account_number: data.account_number,
        description: data.description,
        icon: data.icon,
        color: data.color,
      },
    });
  },

  async updateAccount(id: number, userId: number, data: UpdateAccountInput) {
    return prisma.finance_accounts.update({
      where: { id, user_id: userId },
      data,
    });
  },

  async deleteAccount(id: number, userId: number) {
    return prisma.finance_accounts.delete({
      where: { id, user_id: userId },
    });
  },

  async getTotalBalance(userId: number) {
    const accounts = await prisma.finance_accounts.findMany({
      where: { user_id: userId, is_active: true },
      select: { balance: true, currency: true },
    });

    const balancesByCurrency = accounts.reduce((acc, account) => {
      const currency = account.currency;
      if (!acc[currency]) {
        acc[currency] = 0;
      }
      acc[currency] += Number(account.balance);
      return acc;
    }, {} as Record<string, number>);

    return balancesByCurrency;
  },
};
