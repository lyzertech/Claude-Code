import { monitoringService } from '../services/monitoringService.js';
import { z } from 'zod';
const createFacilitySchema = z.object({
    facility_name: z.string().min(1).max(255),
    occupancy_type: z.enum(['Commercial', 'Industrial', 'Residential', 'Laboratory', 'Healthcare', 'Educational']).optional(),
    area: z.number().positive().optional(),
    default_unit_area: z.enum(['sqft', 'sqm']).optional(),
    description: z.string().optional(),
    street_address: z.string().optional(),
    city: z.string().optional(),
    province_state: z.string().optional(),
    country: z.string().optional(),
    postal_code: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    time_zone: z.string().optional(),
    photo_url: z.string().url().optional(),
});
const updateFacilitySchema = createFacilitySchema.partial();
const createDeviceSchema = z.object({
    facility_id: z.string().uuid(),
    model: z.string().min(1).max(100),
    device_name: z.string().min(1).max(255),
    serial_number: z.string().min(1).max(100),
    utility_type: z.enum(['Electricity', 'Gas', 'Water', 'Steam']).optional(),
    device_source: z.enum(['AcuCloud', 'Modbus', 'BACnet', 'Manual']).optional(),
    is_gateway: z.boolean().default(false),
    installation_time: z.date().optional(),
    location: z.string().optional(),
    include_in_facility_total: z.boolean().default(true),
    subscription_tier: z.enum(['Basic', 'Standard', 'Premium', 'Enterprise']).optional(),
    photo_url: z.string().url().optional(),
});
const updateDeviceSchema = z.object({
    device_name: z.string().min(1).max(255).optional(),
    installation_time: z.date().optional(),
    serial_number: z.string().min(1).max(100).optional(),
    location: z.string().optional(),
    include_in_facility_total: z.boolean().optional(),
    photo_url: z.string().url().optional(),
});
const createMultipleDevicesSchema = z.object({
    facility_id: z.string().uuid(),
    model: z.string().min(1).max(100),
    device_name: z.string().min(1).max(255),
    serial_number: z.string().min(1).max(100),
    utility_type: z.enum(['Electricity', 'Gas', 'Water', 'Steam']).optional(),
    device_source: z.enum(['AcuCloud', 'Modbus', 'BACnet', 'Manual']).optional(),
    is_gateway: z.boolean().optional(),
    installation_time: z.date().optional(),
    location: z.string().optional(),
    include_in_facility_total: z.boolean().optional(),
    subscription_tier: z.enum(['Basic', 'Standard', 'Premium', 'Enterprise']).optional(),
});
export const monitoringController = {
    async getFacilities(req, reply) {
        try {
            const facilities = await monitoringService.getFacilities();
            return reply.send({ success: true, data: facilities });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch facilities' });
        }
    },
    async getFacility(req, reply) {
        try {
            const facility = await monitoringService.getFacilityById(req.params.id);
            if (!facility) {
                return reply.status(404).send({ success: false, error: 'Facility not found' });
            }
            return reply.send({ success: true, data: facility });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch facility' });
        }
    },
    async createFacility(req, reply) {
        try {
            const validatedData = createFacilitySchema.parse(req.body);
            const facility = await monitoringService.createFacility(validatedData);
            return reply.status(201).send({ success: true, data: facility });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to create facility' });
        }
    },
    async updateFacility(req, reply) {
        try {
            const validatedData = updateFacilitySchema.parse(req.body);
            const facility = await monitoringService.updateFacility(req.params.id, validatedData);
            return reply.send({ success: true, data: facility });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to update facility' });
        }
    },
    async deleteFacility(req, reply) {
        try {
            await monitoringService.deleteFacility(req.params.id);
            return reply.send({ success: true, message: 'Facility deleted successfully' });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to delete facility' });
        }
    },
    async getDevices(req, reply) {
        try {
            const devices = await monitoringService.getDevices();
            return reply.send({ success: true, data: devices });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch devices' });
        }
    },
    async getDevice(req, reply) {
        try {
            const device = await monitoringService.getDeviceById(req.params.id);
            if (!device) {
                return reply.status(404).send({ success: false, error: 'Device not found' });
            }
            return reply.send({ success: true, data: device });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch device' });
        }
    },
    async getDevicesByFacility(req, reply) {
        try {
            const devices = await monitoringService.getDevicesByFacility(req.params.facilityId);
            return reply.send({ success: true, data: devices });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to fetch devices' });
        }
    },
    async createDevice(req, reply) {
        try {
            const validatedData = createDeviceSchema.parse(req.body);
            const device = await monitoringService.createDevice(validatedData);
            return reply.status(201).send({ success: true, data: device });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to create device' });
        }
    },
    async updateDevice(req, reply) {
        try {
            const validatedData = updateDeviceSchema.parse(req.body);
            const device = await monitoringService.updateDevice(req.params.id, validatedData);
            return reply.send({ success: true, data: device });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to update device' });
        }
    },
    async deleteDevice(req, reply) {
        try {
            await monitoringService.deleteDevice(req.params.id);
            return reply.send({ success: true, message: 'Device deleted successfully' });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to delete device' });
        }
    },
    async searchFacilities(req, reply) {
        try {
            const facilities = await monitoringService.searchFacilities(req.query.q);
            return reply.send({ success: true, data: facilities });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to search facilities' });
        }
    },
    async searchDevices(req, reply) {
        try {
            const devices = await monitoringService.searchDevices(req.query.q);
            return reply.send({ success: true, data: devices });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to search devices' });
        }
    },
    async scanDevices(req, reply) {
        try {
            const devices = await monitoringService.scanDevices();
            return reply.send({ success: true, data: devices });
        }
        catch (error) {
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to scan devices' });
        }
    },
    async createMultipleDevices(req, reply) {
        try {
            const validatedData = req.body.map((item) => createMultipleDevicesSchema.parse(item));
            const devices = await monitoringService.createMultipleDevices(validatedData);
            return reply.status(201).send({ success: true, data: devices });
        }
        catch (error) {
            if (error instanceof z.ZodError) {
                return reply.status(400).send({ success: false, error: 'Validation error', details: error.issues });
            }
            req.log.error(error);
            return reply.status(500).send({ success: false, error: 'Failed to create devices' });
        }
    },
};
//# sourceMappingURL=monitoringController.js.map