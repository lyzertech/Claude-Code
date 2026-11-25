// Shared types for asset management tabs

export interface Facility {
  id: string;
  facilityName: string;
  occupancyType?: string;
  area?: string;
  defaultUnitArea?: string;
  description?: string;
  streetAddress?: string;
  city?: string;
  country?: string;
  provinceState?: string;
  postalCode?: string;
  latitude?: string;
  longitude?: string;
  timeZone?: string;
  photo?: string;
  createdAt?: string;
}

export interface Device {
  id: string;
  facilityId: string;
  facilityName: string;
  model: string;
  deviceName: string;
  serialNumber: string;
  utilityType?: string;
  deviceSource?: string;
  isGateway: boolean;
  installationTime?: string;
  location?: string;
  includeInFacilityTotal: boolean;
  subscriptionTier?: string;
  photo?: string;
  createdAt?: string;
}

export interface ScannedDevice {
  device_name: string;
  model: string;
  serial_number: string;
}