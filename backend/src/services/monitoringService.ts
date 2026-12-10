import { prisma } from '../utils/prisma.js';

// Prisma generated types
type MonitoringOccupancyType = 'Commercial' | 'Industrial' | 'Residential' | 'Laboratory' | 'Healthcare' | 'Educational';

export interface CreateFacilityInput {
  facility_name: string;
  occupancy_type?: MonitoringOccupancyType;
  area?: number;
  default_unit_area?: string;
  description?: string;
  street_address?: string;
  city?: string;
  province_state?: string;
  country?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  time_zone?: string;
  photo_url?: string;
}

export interface UpdateFacilityInput {
  facility_name?: string;
  occupancy_type?: MonitoringOccupancyType;
  area?: number;
  default_unit_area?: string;
  description?: string;
  street_address?: string;
  city?: string;
  province_state?: string;
  country?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  time_zone?: string;
  photo_url?: string;
}

export interface CreateDeviceInput {
  facility_id: string;
  model: string;
  device_name: string;
  serial_number: string;
  utility_type?: string;
  device_source?: string;
  is_gateway?: boolean;
  installation_time?: Date;
  location?: string;
  include_in_facility_total?: boolean;
  subscription_tier?: string;
  photo_url?: string;
}

export interface UpdateDeviceInput {
  device_name?: string;
  installation_time?: Date;
  serial_number?: string;
  location?: string;
  include_in_facility_total?: boolean;
  photo_url?: string;
}

export const monitoringService = {
  async getFacilities() {
    return prisma.monitoring_facilities.findMany({
      orderBy: { created_at: 'desc' },
    });
  },

  async getFacilityById(id: string) {
    return prisma.monitoring_facilities.findUnique({
      where: { id },
      include: { devices: true },
    });
  },

  async createFacility(data: CreateFacilityInput) {
    return prisma.monitoring_facilities.create({
      data,
    });
  },

  async updateFacility(id: string, data: UpdateFacilityInput) {
    return prisma.monitoring_facilities.update({
      where: { id },
      data,
    });
  },

  async deleteFacility(id: string) {
    return prisma.monitoring_facilities.delete({
      where: { id },
    });
  },

  async getDevices() {
    return prisma.monitoring_devices.findMany({
      orderBy: { created_at: 'desc' },
    });
  },

  async getDeviceById(id: string) {
    return prisma.monitoring_devices.findUnique({
      where: { id },
      include: { facility: true },
    });
  },

  async getDevicesByFacility(facilityId: string) {
    return prisma.monitoring_devices.findMany({
      where: { facility_id: facilityId },
      orderBy: { created_at: 'desc' },
    });
  },

  async createDevice(data: CreateDeviceInput) {
    // Set facility_name from facility reference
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

  async updateDevice(id: string, data: UpdateDeviceInput) {
    return prisma.monitoring_devices.update({
      where: { id },
      data,
    });
  },

  async deleteDevice(id: string) {
    return prisma.monitoring_devices.delete({
      where: { id },
    });
  },

  async searchFacilities(query: string) {
    // MySQL with latin1 charset is case-insensitive by default for string comparisons
    // For occupancy_type enum, we need direct string comparison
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

  async searchDevices(query: string) {
    // MySQL with latin1 charset is case-insensitive by default for string comparisons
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
    // Find devices in monitoring_data that don't exist in monitoring_devices
    const existingSerials = await prisma.monitoring_devices.findMany({
      select: { serial_number: true },
    });

    const existingSerialSet = new Set(existingSerials.map(s => s.serial_number));

    // Get unique devices from monitoring_data (exclude null and empty strings)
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

    // Filter out devices that already exist or have empty serial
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

  async createMultipleDevices(data: CreateDeviceInput[]) {
    // First get facility names for all devices
    const facilityNames = new Map<string, string>();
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

    return prisma.$transaction(
      data.map(d =>
        prisma.monitoring_devices.create({
          data: {
            ...d,
            facility_name: facilityNames.get(d.facility_id) || '',
          },
        })
      )
    );
  },
};