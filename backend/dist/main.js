import Fastify from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './utils/prisma.js';
import { financeAccountRoutes } from './routes/financeAccountRoutes.js';
import { chatConfigRoutes } from './routes/chatConfigRoutes.js';
import { monitoringRoutes } from './routes/monitoringRoutes.js';
import { measurementRoutes } from './routes/measurementRoutes.js';
async function start() {
    const fastify = Fastify({
        logger: {
            level: env.LOG_LEVEL || 'info',
            transport: env.LOG_PRETTY && env.NODE_ENV === 'development'
                ? {
                    target: 'pino-pretty',
                    options: {
                        colorize: true,
                        translateTime: 'HH:MM:ss',
                        ignore: 'pid,hostname',
                    },
                }
                : undefined,
        },
    });
    await fastify.register(cors, {
        origin: env.WS_CORS_ORIGIN,
    });
    await connectDatabase();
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
    await fastify.register(financeAccountRoutes, { prefix: '/api/finance' });
    await fastify.register(chatConfigRoutes, { prefix: '/api/chat' });
    await fastify.register(monitoringRoutes, { prefix: '/api/monitoring' });
    await fastify.register(measurementRoutes, { prefix: '/api/monitoring' });
    try {
        await fastify.listen({
            port: env.PORT,
            host: env.HOST
        });
        fastify.log.info(`Server listening on ${env.HOST}:${env.PORT}`);
        fastify.log.info(`Environment: ${env.NODE_ENV}`);
        fastify.log.info(`Health check: http://${env.HOST}:${env.PORT}/health`);
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
    const shutdown = async (signal) => {
        fastify.log.info(`${signal} received, shutting down gracefully...`);
        await fastify.close();
        await disconnectDatabase();
        fastify.log.info('Shutdown complete');
        process.exit(0);
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
}
start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
//# sourceMappingURL=main.js.map