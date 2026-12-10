import { financeAccountController } from '../controllers/financeAccountController.js';
export async function financeAccountRoutes(fastify) {
    fastify.get('/accounts', financeAccountController.getAccounts);
    fastify.get('/accounts/balance', financeAccountController.getTotalBalance);
    fastify.get('/accounts/:id', financeAccountController.getAccount);
    fastify.post('/accounts', financeAccountController.createAccount);
    fastify.post('/transfers', financeAccountController.createTransfer);
    fastify.get('/transactions', financeAccountController.getTransactions);
    fastify.get('/transactions/income-total', financeAccountController.getTotalIncome);
    fastify.get('/transactions/expense-total', financeAccountController.getTotalExpenses);
    fastify.post('/transactions', financeAccountController.createTransaction);
    fastify.put('/accounts/:id', financeAccountController.updateAccount);
    fastify.delete('/accounts/:id', financeAccountController.deleteAccount);
}
//# sourceMappingURL=financeAccountRoutes.js.map