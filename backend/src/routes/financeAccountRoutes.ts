import { FastifyInstance } from 'fastify';
import { financeAccountController } from '../controllers/financeAccountController.js';

export async function financeAccountRoutes(fastify: FastifyInstance) {
  fastify.get('/accounts', financeAccountController.getAccounts);
  fastify.get('/accounts/balance', financeAccountController.getTotalBalance);
  fastify.get('/accounts/:id', financeAccountController.getAccount);
  fastify.post('/accounts', financeAccountController.createAccount);
  fastify.put('/accounts/:id', financeAccountController.updateAccount);
  fastify.delete('/accounts/:id', financeAccountController.deleteAccount);
}
