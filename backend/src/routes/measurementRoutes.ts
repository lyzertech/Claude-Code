import { FastifyInstance } from 'fastify';
import { measurementController } from '../controllers/measurementController.js';

export async function measurementRoutes(fastify: FastifyInstance) {
  fastify.post('/measurements', measurementController.getMeasurements);
}