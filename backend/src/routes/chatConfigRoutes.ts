import { FastifyInstance } from 'fastify';
import { chatConfigController } from '../controllers/chatConfigController.js';
import { chatController } from '../controllers/chatController.js';

export async function chatConfigRoutes(fastify: FastifyInstance) {
  fastify.get('/config', chatConfigController.getConfig);
  fastify.put('/config', chatConfigController.saveConfig);
  fastify.post('/messages', chatController.sendMessage);
}
