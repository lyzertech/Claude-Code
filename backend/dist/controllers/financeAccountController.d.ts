import { FastifyRequest, FastifyReply } from 'fastify';
export declare const financeAccountController: {
    getAccounts(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getAccount(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    createAccount(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    updateAccount(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    deleteAccount(req: FastifyRequest<{
        Params: {
            id: string;
        };
    }>, reply: FastifyReply): Promise<never>;
    createTransfer(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getTransactions(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    createTransaction(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getTotalIncome(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getTotalExpenses(req: FastifyRequest, reply: FastifyReply): Promise<never>;
    getTotalBalance(req: FastifyRequest, reply: FastifyReply): Promise<never>;
};
//# sourceMappingURL=financeAccountController.d.ts.map