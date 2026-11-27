export interface TreeNode {
  id: string
  name: string
  type: 'facility' | 'device'
  children?: TreeNode[]
  deviceId?: string
}

export interface ChartData {
  timestamps: string[]
  values: number[]
}

export interface ParameterChartData {
  timestamps: string[]
  // Single-phase data
  values?: number[]
  // 3-phase Power data
  P1?: number[] // Power Phase 1
  P2?: number[] // Power Phase 2
  P3?: number[] // Power Phase 3
  Psum_kW?: number[] // Total Active Power (system)
  // 3-phase Current data
  I1?: number[] // Current Phase 1
  I2?: number[] // Current Phase 2
  I3?: number[] // Current Phase 3
  Iavg_A?: number[] // Total Current (system)
  // 3-phase Reactive Power data
  Q1?: number[] // Reactive Power Phase 1
  Q2?: number[] // Reactive Power Phase 2
  Q3?: number[] // Reactive Power Phase 3
  Qsum_kvar?: number[] // Total Reactive Power (system)
  // 3-phase Apparent Power data
  S1?: number[] // Apparent Power Phase 1
  S2?: number[] // Apparent Power Phase 2
  S3?: number[] // Apparent Power Phase 3
  Ssum_kVA?: number[] // Total Apparent Power (system)
  // Voltage data - Line-to-Line
  V12?: number[] // L1-L2
  V23?: number[] // L2-L3
  V31?: number[] // L3-L1
  Vlavg_V?: number[] // System average for L-L
  // Voltage data - Line-to-Neutral
  V1?: number[] // L1-N
  V2?: number[] // L2-N
  V3?: number[] // L3-N
  Vnavg_V?: number[] // System average for L-N
}

// API types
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
