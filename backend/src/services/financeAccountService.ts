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

// Ensure default user exists (for demo/testing)
async function ensureUserExists(userId: number) {
  try {
    const existingUser = await prisma.auth_users.findUnique({ where: { id: userId } });
    if (!existingUser) {
      await prisma.auth_users.create({
        data: {
          id: userId,
          email: `user${userId}@demo.local`,
          username: `user${userId}`,
          password_hash: '$2b$10$dummy$', // dummy hash for demo
        },
      });
    }
  } catch (error) {
    console.error('ensureUserExists error:', error);
    throw error;
  }
}

export const financeAccountService = {
  async getAccountsByUserId(userId: number) {
    await ensureUserExists(userId);
    return prisma.finance_accounts.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
    });
  },

  async getAccountById(id: number, userId: number) {
    await ensureUserExists(userId);
    return prisma.finance_accounts.findFirst({
      where: { id, user_id: userId },
    });
  },

  async createAccount(data: CreateAccountInput) {
    await ensureUserExists(data.user_id);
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

  async createTransfer(userId: number, input: { account_id: number; destination_account_id: number; amount: number; note?: string }) {
    return prisma.$transaction(async (tx) => {
      const source = await tx.finance_accounts.findFirst({
        where: { id: input.account_id, user_id: userId, currency: 'IDR' },
      });
      const destination = await tx.finance_accounts.findFirst({
        where: { id: input.destination_account_id, user_id: userId, currency: 'IDR' },
      });
      if (!source || !destination || source.id === destination.id) throw new Error('Invalid transfer accounts');
      if (Number(source.balance) < input.amount) throw new Error('Insufficient account balance');

      const category = await tx.finance_categories.findFirst({
        where: { user_id: userId, name: 'Transfer', category_type: 'expense' },
      }) ?? await tx.finance_categories.create({
        data: { user_id: userId, name: 'Transfer', category_type: 'expense', icon: 'transfer' },
      });

      const debit = await tx.finance_accounts.updateMany({
        where: { id: source.id, user_id: userId, balance: { gte: input.amount } },
        data: { balance: { decrement: input.amount } },
      });
      if (debit.count !== 1) throw new Error('Insufficient account balance');
      await tx.finance_accounts.update({ where: { id: destination.id }, data: { balance: { increment: input.amount } } });
      return tx.finance_transactions.create({
        data: {
          user_id: userId,
          account_id: source.id,
          category_id: category.id,
          transaction_type: 'transfer',
          amount: input.amount,
          currency: 'IDR',
          transaction_date: new Date(),
          description: `Transfer to ${destination.name}`,
          notes: input.note,
          tags: `destination_account:${destination.id}`,
        },
      });
    });
  },

  async createTransaction(userId: number, input: { account_id: number; transaction_type: 'income' | 'expense'; amount: number; category: string; note?: string }) {
    return prisma.$transaction(async (tx) => {
      const account = await tx.finance_accounts.findFirst({
        where: { id: input.account_id, user_id: userId, currency: 'IDR' },
      });
      if (!account) throw new Error('Invalid transaction account');
      if (input.transaction_type === 'expense' && Number(account.balance) < input.amount) {
        throw new Error('Insufficient account balance');
      }
      const category = await tx.finance_categories.findFirst({
        where: { user_id: userId, name: input.category, category_type: input.transaction_type },
      }) ?? await tx.finance_categories.create({
        data: { user_id: userId, name: input.category, category_type: input.transaction_type },
      });
      if (input.transaction_type === 'expense') {
        const debit = await tx.finance_accounts.updateMany({
          where: { id: account.id, user_id: userId, balance: { gte: input.amount } },
          data: { balance: { decrement: input.amount } },
        });
        if (debit.count !== 1) throw new Error('Insufficient account balance');
      } else {
        await tx.finance_accounts.update({ where: { id: account.id }, data: { balance: { increment: input.amount } } });
      }
      return tx.finance_transactions.create({
        data: {
          user_id: userId,
          account_id: account.id,
          category_id: category.id,
          transaction_type: input.transaction_type,
          amount: input.amount,
          currency: 'IDR',
          transaction_date: new Date(),
          description: input.category,
          notes: input.note,
        },
      });
    });
  },

  async getTransactions(userId: number) {
    return prisma.finance_transactions.findMany({
      where: { user_id: userId },
      include: { category: true, account: true },
      orderBy: [{ transaction_date: 'desc' }, { created_at: 'desc' }, { id: 'desc' }],
      take: 50,
    });
  },

  async getTotalIncome(userId: number) {
    const result = await prisma.finance_transactions.aggregate({
      where: { user_id: userId, transaction_type: 'income' },
      _sum: { amount: true },
    });
    return Number(result._sum.amount ?? 0);
  },

  async getTotalExpenses(userId: number) {
    const result = await prisma.finance_transactions.aggregate({
      where: { user_id: userId, transaction_type: 'expense' },
      _sum: { amount: true },
    });
    return Number(result._sum.amount ?? 0);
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
