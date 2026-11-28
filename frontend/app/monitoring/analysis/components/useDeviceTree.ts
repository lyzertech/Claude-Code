import { useEffect } from 'react'
import { Facility, Device, TreeNode } from './monitoring-types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

// Helper function to build device tree from API data
export function buildDeviceTree(
  facilities: Facility[],
  devicesByFacility: Record<string, Device[]>,
): TreeNode[] {
  return facilities.map((facility) => {
    const facilityDevices = devicesByFacility[facility.id] || []

    return {
      id: facility.id,
      name: facility.facilityName,
      type: 'facility' as const,
      children: facilityDevices.map((device) => ({
        id: device.id,
        name: device.deviceName,
        type: 'device' as const,
        deviceId: device.id,
      })),
    }
  })
}

// Fetch facilities from API
async function fetchFacilities(): Promise<Facility[]> {
  const response = await fetch(`${API_BASE_URL}/api/monitoring/facilities`)
  const result = await response.json()
  if (result.success) {
    return result.data.map((f: any) => ({
      id: f.id,
      facilityName: f.facility_name,
      occupancyType: f.occupancy_type,
      area: f.area,
      defaultUnitArea: f.default_unit_area,
      description: f.description,
      streetAddress: f.street_address,
      city: f.city,
      country: f.country,
      provinceState: f.province_state,
      postalCode: f.postal_code,
      latitude: f.latitude,
      longitude: f.longitude,
      timeZone: f.time_zone,
      photo: f.photo_url,
      createdAt: f.created_at,
    }))
  }
  return []
}

// Fetch devices from API
async function fetchDevices(): Promise<Device[]> {
  const response = await fetch(`${API_BASE_URL}/api/monitoring/devices`)
  const result = await response.json()
  if (result.success) {
    return result.data.map((d: any) => ({
      id: d.id,
      facilityId: d.facility_id,
      facilityName: d.facility_name,
      model: d.model,
      deviceName: d.device_name,
      serialNumber: d.serial_number,
      utilityType: d.utility_type,
      deviceSource: d.device_source,
      isGateway: d.is_gateway,
      installationTime: d.installation_time,
      location: d.location,
      includeInFacilityTotal: d.include_in_facility_total,
      subscriptionTier: d.subscription_tier,
      photo: d.photo_url,
      createdAt: d.created_at,
    }))
  }
  return []
}

export interface UseDeviceTreeResult {
  deviceTree: TreeNode[]
  loadingTree: boolean
  error: string | null
}

export function useDeviceTree(
  setLoadingTree: (loading: boolean) => void,
  setDeviceTree: (tree: TreeNode[]) => void,
  setExpandedNodes: (nodes: string[]) => void,
) {
  useEffect(() => {
    const loadData = async () => {
      setLoadingTree(true)
      try {
        const [facilities, devices] = await Promise.all([
          fetchFacilities(),
          fetchDevices(),
        ])

        // Group devices by facility ID
        const devicesByFacility: Record<string, Device[]> = {}
        devices.forEach((device) => {
          if (!devicesByFacility[device.facilityId]) {
            devicesByFacility[device.facilityId] = []
          }
          devicesByFacility[device.facilityId].push(device)
        })

        // Build tree structure
        const tree = buildDeviceTree(facilities, devicesByFacility)
        setDeviceTree(tree)

        // Auto-expand first facility by default
        if (tree.length > 0) {
          setExpandedNodes([tree[0].id])
        }
      } catch (error) {
        console.error('Failed to load device tree:', error)
      } finally {
        setLoadingTree(false)
      }
    }

    loadData()
  }, [setLoadingTree, setDeviceTree, setExpandedNodes])
}

export { fetchFacilities, fetchDevices }