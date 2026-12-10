import { financeAccountService } from '../services/financeAccountService.js';
import { z } from 'zod';
const createAccountSchema = z.object({
    name: z.string().min(1).max(100),
    account_type: z.enum(['cash', 'bank', 'ewallet', 'credit_card', 'investment', 'other']),
    balance: z.number().optional(),
    currency: z.string().max(10).optional(),
    bank_name: z.string().max(100).optional(),
    account_number: z.string().max(50).optional(),
    description: z.string().optional(),
    icon: z.string().max(50).optional(),
    color: z.string().max(20).optional(),
});
const transferSchema = z.object({
    account_id: z.number().int().positive(),
    destination_account_id: z.number().int().positive(),
    amount: z.number().int().positive().finite(),
    note: z.string().max(1000).optional(),
});
const transactionSchema = z.object({
    account_id: z.number().int().positive(),
    transaction_type: z.enum(['income', 'expense']),
    amount: z.number().int().positive().finite(),
    category: z.string().min(1).max(100),
    note: z.string().max(1000).optional(),
});
const updateAccountSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    account_type: z.enum(['cash', 'bank', 'ewallet', 'credit_card', 'investment', 'other']).optional(),
    balance: z.number().optional(),
    bank_name: z.string().max(100).optional(),
    account_number: z.string().max(50).optional(),
    description: z.string().optional(),
    icon: z.string().max(50).optional(),
    color: z.string().max(20).optional(),
    is_active: z.boolean().optional(),
});
export const financeAccountController = {
    async getAccounts(req, reply) {
        try {
            const userId = 1;
            const accounts = await financeAccountService.getAccountsByUserId(userId);
            return reply.send({ success: true, data: accounts });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch accounts' });
        }
    },
    async getAccount(req, reply) {
        try {
            const userId = 1;
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return reply.status(400).send({ success: false, error: 'Invalid account ID' });
            }
            const account = await financeAccountService.getAccountById(id, userId);
            if (!account) {
                return reply.status(404).send({ success: false, error: 'Account not found' });
            }
            return reply.send({ success: true, data: account });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch account' });
        }
    },
    async createAccount(req, reply) {
        try {
            const userId = 1;
            const validatedData = createAccountSchema.parse(req.body);
            const account = await financeAccountService.createAccount({
                user_id: userId,
                ...validatedData,
            });
            return reply.status(201).send({ success: true, data: account });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to create account' });
        }
    },
    async updateAccount(req, reply) {
        try {
            const userId = 1;
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return reply.status(400).send({ success: false, error: 'Invalid account ID' });
            }
            const validatedData = updateAccountSchema.parse(req.body);
            const account = await financeAccountService.updateAccount(id, userId, validatedData);
            return reply.send({ success: true, data: account });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to update account' });
        }
    },
    async deleteAccount(req, reply) {
        try {
            const userId = 1;
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                return reply.status(400).send({ success: false, error: 'Invalid account ID' });
            }
            await financeAccountService.deleteAccount(id, userId);
            return reply.send({ success: true, message: 'Account deleted successfully' });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to delete account' });
        }
    },
    async createTransfer(req, reply) {
        try {
            const userId = 1;
            const input = transferSchema.parse(req.body);
            const transaction = await financeAccountService.createTransfer(userId, input);
            return reply.status(201).send({ success: true, data: { ...transaction, id: transaction.id.toString() } });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            if (error instanceof Error && error.message === 'Invalid transfer accounts') {
                return reply.status(400).send({ success: false, error: error.message });
            }
            if (error instanceof Error && error.message === 'Insufficient account balance') {
                return reply.status(409).send({ success: false, error: error.message });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to record transfer' });
        }
    },
    async getTransactions(req, reply) {
        try {
            const userId = 1;
            const transactions = await financeAccountService.getTransactions(userId);
            return reply.send({ success: true, data: transactions.map((transaction) => ({ ...transaction, id: transaction.id.toString() })) });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch transactions' });
        }
    },
    async createTransaction(req, reply) {
        try {
            const userId = 1;
            const input = transactionSchema.parse(req.body);
            const transaction = await financeAccountService.createTransaction(userId, input);
            return reply.status(201).send({ success: true, data: { ...transaction, id: transaction.id.toString() } });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            if (error instanceof Error && error.message === 'Invalid transaction account') {
                return reply.status(400).send({ success: false, error: error.message });
            }
            if (error instanceof Error && error.message === 'Insufficient account balance') {
                return reply.status(409).send({ success: false, error: error.message });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to record transaction' });
        }
    },
    async getTotalIncome(req, reply) {
        try {
            const userId = 1;
            const total = await financeAccountService.getTotalIncome(userId);
            return reply.send({ success: true, data: total });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch total income' });
        }
    },
    async getTotalExpenses(req, reply) {
        try {
            const userId = 1;
            const total = await financeAccountService.getTotalExpenses(userId);
            return reply.send({ success: true, data: total });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch total expenses' });
        }
    },
    async getTotalBalance(req, reply) {
        try {
            const userId = 1;
            const balances = await financeAccountService.getTotalBalance(userId);
            return reply.send({ success: true, data: balances });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch total balance' });
        }
    },
};
//# sourceMappingURL=financeAccountController.js.map