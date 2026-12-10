import { z } from 'zod';
import { measurementService } from '../services/measurementService.js';
const measurementRequestSchema = z.object({
    device_names: z.array(z.string().min(1)).min(1).max(4),
    types: z.array(z.enum(['current', 'ln_voltage', 'll_voltage', 'active_power', 'energy', 'frequency'])).min(1),
    start_time: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/),
    end_time: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/),
    interval: z.string().optional(),
});
export const measurementController = {
    async getMeasurements(req, reply) {
        try {
            const parsed = measurementRequestSchema.safeParse(req.body);
            if (!parsed.success) {
                return reply.status(400).send({
                    success: false,
                    error: 'Validation error',
                    details: parsed.error.issues,
                });
            }
            const result = await measurementService.getMeasurements(parsed.data);
            reply.header('X-Cache', result.fromCache ? 'HIT' : 'MISS');
            reply.header('Cache-Control', `max-age=600, public`);
            return reply.send({
                success: true,
                fromCache: result.fromCache,
                data: result.data,
            });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({
                success: false,
                error: error instanceof Error ? error.message : 'Failed to fetch measurements',
            });
        }
    },
};
//# sourceMappingURL=measurementController.js.map