import { z } from 'zod';
import { runChatAgent } from '../services/chatAgentService.js';
const chatMessageSchema = z.object({
    message: z.string().trim().min(1).max(12_000),
    session_id: z.string().uuid().optional(),
});
export const chatController = {
    async sendMessage(req, reply) {
        const parsed = chatMessageSchema.safeParse(req.body);
        if (!parsed.success) {
            return reply.status(400).send({ success: false, error: 'Invalid message', details: parsed.error.issues });
        }
        reply.hijack();
        const response = reply.raw;
        response.writeHead(200, {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
        });
        try {
            for await (const event of runChatAgent(parsed.data.message, parsed.data.session_id)) {
                if (response.destroyed)
                    break;
                response.write(`data: ${JSON.stringify(event)}\n\n`);
            }
        }
        catch (error) {
            req.log.error(error);
            response.write(`data: ${JSON.stringify({ type: 'error', error: error instanceof Error ? error.message : 'Chat request failed' })}\n\n`);
        }
        finally {
            response.end();
        }
    },
};
//# sourceMappingURL=chatController.js.map