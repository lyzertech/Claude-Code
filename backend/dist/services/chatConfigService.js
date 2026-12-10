import { prisma } from '../utils/prisma.js';
export const chatConfigService = {
    async getGlobalConfig() {
        return prisma.chat_config.findFirst({ where: { is_active: true }, orderBy: { id: 'asc' } });
    },
    async saveGlobalConfig(data) {
        const current = await prisma.chat_config.findFirst({ orderBy: { id: 'asc' } });
        if (current) {
            return prisma.chat_config.update({ where: { id: current.id }, data: { ...data, is_active: true } });
        }
        return prisma.chat_config.create({ data: { ...data, is_active: true } });
    },
    async getActiveGlobalConfig() {
        return prisma.chat_config.findFirst({ where: { is_active: true }, orderBy: { id: 'asc' } });
    },
};
//# sourceMappingURL=chatConfigService.js.map