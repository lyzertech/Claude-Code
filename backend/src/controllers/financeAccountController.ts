import { FastifyRequest, FastifyReply } from 'fastify';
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
  async getAccounts(req: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = 1; // TODO: Get from auth session
      const accounts = await financeAccountService.getAccountsByUserId(userId);
      return reply.send({ success: true, data: accounts });
    } catch (error) {
      req.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to fetch accounts' });
    }
  },

  async getAccount(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const userId = 1; // TODO: Get from auth session
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        return reply.status(400).send({ success: false, error: 'Invalid account ID' });
      }

      const account = await financeAccountService.getAccountById(id, userId);

      if (!account) {
        return reply.status(404).send({ success: false, error: 'Account not found' });
      }

      return reply.send({ success: true, data: account });
    } catch (error) {
      req.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to fetch account' });
    }
  },

  async createAccount(req: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = 1; // TODO: Get from auth session
      const validatedData = createAccountSchema.parse(req.body);

      const account = await financeAccountService.createAccount({
        user_id: userId,
        ...validatedData,
      });

      return reply.status(201).send({ success: true, data: account });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({ success: false, error: 'Validation error', details: error.errors });
      }
      req.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to create account' });
    }
  },

  async updateAccount(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const userId = 1; // TODO: Get from auth session
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        return reply.status(400).send({ success: false, error: 'Invalid account ID' });
      }

      const validatedData = updateAccountSchema.parse(req.body);
      const account = await financeAccountService.updateAccount(id, userId, validatedData);

      return reply.send({ success: true, data: account });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({ success: false, error: 'Validation error', details: error.errors });
      }
      req.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to update account' });
    }
  },

  async deleteAccount(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const userId = 1; // TODO: Get from auth session
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        return reply.status(400).send({ success: false, error: 'Invalid account ID' });
      }

      await financeAccountService.deleteAccount(id, userId);
      return reply.send({ success: true, message: 'Account deleted successfully' });
    } catch (error) {
      req.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to delete account' });
    }
  },

  async getTotalBalance(req: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = 1; // TODO: Get from auth session
      const balances = await financeAccountService.getTotalBalance(userId);
      return reply.send({ success: true, data: balances });
    } catch (error) {
      req.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to fetch total balance' });
    }
  },
};
