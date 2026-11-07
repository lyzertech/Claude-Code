import Fastify from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

async function start() {
  const fastify = Fastify({
    logger: logger,
  });

  await fastify.register(cors, {
    origin: env.WS_CORS_ORIGIN,
  });

  fastify.get('/health', async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
    };
  });

  fastify.get('/', async () => {
    return {
      name: 'Electrical Monitoring Backend',
      version: '1.0.0',
      status: 'running',
    };
  });

  try {
    await fastify.listen({
      port: env.PORT,
      host: env.HOST
    });

    logger.info(`Server listening on ${env.HOST}:${env.PORT}`);
    logger.info(`Environment: ${env.NODE_ENV}`);
    logger.info(`Health check: http://${env.HOST}:${env.PORT}/health`);
  } catch (err) {
    logger.error(err);
    process.exit(1);
  }

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully...`);

    await fastify.close();

    logger.info('Shutdown complete');
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
