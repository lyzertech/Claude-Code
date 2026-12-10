import { measurementController } from '../controllers/measurementController.js';
export async function measurementRoutes(fastify) {
    fastify.post('/measurements', measurementController.getMeasurements);
}
//# sourceMappingURL=measurementRoutes.js.map