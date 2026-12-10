import { PrismaClient } from '@prisma/client';
export const prisma = new PrismaClient({
    log: ['warn', 'error'],
});
export async function connectDatabase() {
    try {
        await prisma.$connect();
        console.log('Database connected successfully');
    }
    catch (error) {
        console.error('Failed to connect to database:', error);
        throw error;
    }
}
export async function disconnectDatabase() {
    try {
        await prisma.$disconnect();
        console.log('Database disconnected');
    }
    catch (error) {
        console.error('Failed to disconnect from database:', error);
    }
}
//# sourceMappingURL=prisma.js.map