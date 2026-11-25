"use client";

import { Modal } from '@/components/ui';

interface ScannedDevice {
  device_name: string;
  model: string;
  serial_number: string;
}

interface ScanDevicesModalProps {
  open: boolean;
  onClose: () => void;
  scannedDevices: ScannedDevice[];
  selectedScannedDevices: string[];
  setSelectedScannedDevices: (ids: string[]) => void;
  facilityId: string;
  onFacilitySelect: (id: string) => void;
  onDevicesRegistered: () => void;
  facilities: { id: string; facilityName: string }[];
}

export default function ScanDevicesModal({
  open,
  onClose,
  scannedDevices,
  selectedScannedDevices,
  setSelectedScannedDevices,
  facilityId,
  onFacilitySelect,
  onDevicesRegistered,
  facilities
}: ScanDevicesModalProps) {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  const registerScannedDevices = async () => {
    if (!facilityId) return;

    try {
      const devicesToCreate = selectedScannedDevices.map(serial => {
        const scanned = scannedDevices.find(d => d.serial_number === serial);
        return {
          facility_id: facilityId,
          model: scanned?.model || '',
          device_name: scanned?.device_name || '',
          serial_number: serial,
          utility_type: 'Electricity',
          device_source: 'AcuCloud',
          is_gateway: false,
          include_in_facility_total: true,
          subscription_tier: 'Basic',
        };
      });

      const response = await fetch(`${API_BASE_URL}/api/monitoring/devices/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(devicesToCreate),
      });
      const result = await response.json();
      if (result.success) {
        await onDevicesRegistered();
        onClose();
      } else {
        console.error('Register failed:', result.error);
      }
    } catch (error) {
      console.error('Failed to register devices:', error);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Scan and Register Devices"
      sub="Select devices and assign to a facility"
      width={800}
      footer={
        <>
          <button type="button" className="btn soft" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn solid"
            onClick={registerScannedDevices}
            disabled={selectedScannedDevices.length === 0 || !facilityId}
          >
            Register {selectedScannedDevices.length} Device(s)
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Facility Selection */}
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Facility *
          </label>
          <select
            value={facilityId}
            onChange={(e) => onFacilitySelect(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              border: '1px solid var(--line-2)',
              background: 'var(--card)',
              fontSize: '14px'
            }}
          >
            <option value="">Select facility</option>
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>{f.facilityName}</option>
            ))}
          </select>
        </div>

        {/* Scanned Devices List */}
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          {scannedDevices.length === 0 ? (
            <p style={{ color: 'var(--text-2)', textAlign: 'center', padding: '2rem' }}>
              No new devices found. Run a scan first.
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--soft-2)' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedScannedDevices.length === scannedDevices.length && scannedDevices.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedScannedDevices(scannedDevices.map(d => d.serial_number));
                          }
                        }}
                      />
                      Select All
                    </label>
                  </th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Device Name</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Model</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Serial Number</th>
                </tr>
              </thead>
              <tbody>
                {scannedDevices.map((device) => (
                  <tr key={device.serial_number} style={{ borderBottom: '1px solid var(--line-2)' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedScannedDevices.includes(device.serial_number)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedScannedDevices([...selectedScannedDevices, device.serial_number]);
                          } else {
                            setSelectedScannedDevices(selectedScannedDevices.filter(s => s !== device.serial_number));
                          }
                        }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <strong>{device.device_name || 'N/A'}</strong>
                    </td>
                    <td style={{ padding: '0.75rem' }}>{device.model || 'N/A'}</td>
                    <td style={{ padding: '0.75rem', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                      {device.serial_number}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>
          Selected: <strong>{selectedScannedDevices.length}</strong> device(s) to register
        </p>
      </div>
    </Modal>
  );
}