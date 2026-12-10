import { z } from 'zod';
import { chatConfigService } from '../services/chatConfigService.js';
const chatConfigSchema = z.object({
    api_url: z.union([z.string().url().max(2048), z.literal('')]).optional().transform((value) => value || null),
    model: z.string().trim().min(1).max(100),
    provider: z.string().trim().min(1).max(50).default('claude_code_cli'),
});
const isLocalRequest = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip);
export const chatConfigController = {
    async getConfig(req, reply) {
        if (!isLocalRequest(req))
            return reply.status(403).send({ success: false, error: 'Chat settings are only available from this computer' });
        try {
            const config = await chatConfigService.getGlobalConfig();
            return reply.send({ success: true, data: config });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch chat configuration' });
        }
    },
    async saveConfig(req, reply) {
        if (!isLocalRequest(req))
            return reply.status(403).send({ success: false, error: 'Chat settings are only available from this computer' });
        const parsed = chatConfigSchema.safeParse(req.body);
        if (!parsed.success) {
            return reply.status(400).send({ success: false, error: 'Validation error', details: parsed.error.issues });
        }
        try {
            const config = await chatConfigService.saveGlobalConfig(parsed.data);
            return reply.send({ success: true, data: config });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to save chat configuration' });
        }
    },
};
//# sourceMappingURL=chatConfigController.js.map