export interface TreeNode {
  id: string
  name: string
  type: 'facility' | 'device'
  children?: TreeNode[]
  deviceId?: string
}

export interface Facility {
  id: string
  facilityName: string
  occupancyType?: string
  area?: number
  defaultUnitArea?: string
  description?: string
  streetAddress?: string
  city?: string
  country?: string
  provinceState?: string
  postalCode?: string
  latitude?: number
  longitude?: number
  timeZone?: string
  photo?: string
  createdAt?: string
}

export interface Device {
  id: string
  facilityId: string
  facilityName: string
  model: string
  deviceName: string
  serialNumber: string
  utilityType?: string
  deviceSource?: string
  isGateway: boolean
  installationTime?: string
  location?: string
  includeInFacilityTotal: boolean
  subscriptionTier?: string
  photo?: string
  createdAt?: string
}