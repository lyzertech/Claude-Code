import { prisma } from '../utils/prisma.js';
export const monitoringService = {
    async getFacilities() {
        return prisma.monitoring_facilities.findMany({
            orderBy: { created_at: 'desc' },
        });
    },
    async getFacilityById(id) {
        return prisma.monitoring_facilities.findUnique({
            where: { id },
            include: { devices: true },
        });
    },
    async createFacility(data) {
        return prisma.monitoring_facilities.create({
            data,
        });
    },
    async updateFacility(id, data) {
        return prisma.monitoring_facilities.update({
            where: { id },
            data,
        });
    },
    async deleteFacility(id) {
        return prisma.monitoring_facilities.delete({
            where: { id },
        });
    },
    async getDevices() {
        return prisma.monitoring_devices.findMany({
            orderBy: { created_at: 'desc' },
        });
    },
    async getDeviceById(id) {
        return prisma.monitoring_devices.findUnique({
            where: { id },
            include: { facility: true },
        });
    },
    async getDevicesByFacility(facilityId) {
        return prisma.monitoring_devices.findMany({
            where: { facility_id: facilityId },
            orderBy: { created_at: 'desc' },
        });
    },
    async createDevice(data) {
        const facility = await prisma.monitoring_facilities.findUnique({
            where: { id: data.facility_id },
            select: { facility_name: true },
        });
        return prisma.monitoring_devices.create({
            data: {
                ...data,
                facility_name: facility?.facility_name ?? '',
            },
        });
    },
    async updateDevice(id, data) {
        return prisma.monitoring_devices.update({
            where: { id },
            data,
        });
    },
    async deleteDevice(id) {
        return prisma.monitoring_devices.delete({
            where: { id },
        });
    },
    async searchFacilities(query) {
        return prisma.monitoring_facilities.findMany({
            where: {
                OR: [
                    { facility_name: { contains: query } },
                    { city: { contains: query } },
                    { country: { contains: query } },
                    { id: { contains: query } },
                ],
            },
            orderBy: { created_at: 'desc' },
        });
    },
    async searchDevices(query) {
        return prisma.monitoring_devices.findMany({
            where: {
                OR: [
                    { device_name: { contains: query } },
                    { facility_name: { contains: query } },
                    { model: { contains: query } },
                    { id: { contains: query } },
                ],
            },
            orderBy: { created_at: 'desc' },
        });
    },
    async scanDevices() {
        const existingSerials = await prisma.monitoring_devices.findMany({
            select: { serial_number: true },
        });
        const existingSerialSet = new Set(existingSerials.map(s => s.serial_number));
        const dataDevices = await prisma.monitoring_data.findMany({
            select: {
                device_name: true,
                device_model: true,
                device_serial: true,
            },
            where: {
                device_serial: {
                    not: null,
                },
            },
        });
        const newDevices = dataDevices
            .filter(d => d.device_serial && d.device_serial.trim() !== '' && !existingSerialSet.has(d.device_serial))
            .map(d => ({
            device_name: d.device_name,
            model: d.device_model,
            serial_number: d.device_serial,
        }));
        return [...new Set(newDevices.map(d => JSON.stringify({
                device_name: d.device_name,
                model: d.model,
                serial_number: d.serial_number
            })))].map(s => JSON.parse(s));
    },
    async createMultipleDevices(data) {
        const facilityNames = new Map();
        const facilityIds = [...new Set(data.map(d => d.facility_id))];
        for (const facilityId of facilityIds) {
            const facility = await prisma.monitoring_facilities.findUnique({
                where: { id: facilityId },
                select: { facility_name: true },
            });
            if (facility) {
                facilityNames.set(facilityId, facility.facility_name);
            }
        }
        return prisma.$transaction(data.map(d => prisma.monitoring_devices.create({
            data: {
                ...d,
                facility_name: facilityNames.get(d.facility_id) || '',
            },
        })));
    },
};
//# sourceMappingURL=monitoringService.js.map