"use client";

import { Icon } from '@/components/ui';
import { Device } from './types';

interface DevicesTabProps {
  devices: Device[];
  loading: boolean;
  deviceSearchQuery: string;
  setDeviceSearchQuery: (query: string) => void;
  showAddDeviceModal: boolean;
  setShowAddDeviceModal: (show: boolean) => void;
  onScanClick: () => void;
  isScanning: boolean;
}

export default function DevicesTab({
  devices,
  loading,
  deviceSearchQuery,
  setDeviceSearchQuery,
  showAddDeviceModal,
  setShowAddDeviceModal,
  onScanClick,
  isScanning
}: DevicesTabProps) {
  return (
    <section className="card" style={{ '--d': '60ms' } as any}>
      <div className="section-head rv" style={{ '--i': 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' } as any}>
        <div>
          <h2 className="card-title">Devices</h2>
          <p className="card-sub">Monitor and configure connected devices</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: '280px' }}>
            <Icon name="search" size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search devices..."
              value={deviceSearchQuery}
              onChange={(e) => setDeviceSearchQuery(e.target.value)}
              style={{
                width: '100%',
                height: '40px',
                paddingLeft: '40px',
                paddingRight: '14px',
                borderRadius: '12px',
                border: '1px solid var(--line-2)',
                background: 'var(--card)',
                fontSize: '14px',
                transition: 'border-color 0.2s, box-shadow 0.2s'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--ink-2)';
                e.target.style.boxShadow = '0 0 0 4px color-mix(in srgb, var(--ink) 7%, transparent)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--line-2)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          <button type="button" className="btn soft" onClick={onScanClick} disabled={isScanning}>
            {isScanning ? (
              <span style={{
                width: '16px',
                height: '16px',
                border: '2px solid currentColor',
                borderTopColor: 'transparent',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
            ) : <Icon name="scan" size={16} />}
            Scan Devices
          </button>
          <button type="button" className="btn solid" onClick={() => setShowAddDeviceModal(true)}>
            <Icon name="plus" size={16} />
            Add Device
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
          <p style={{ color: 'var(--text-2)' }}>Loading devices...</p>
        </div>
      ) : (
        <div className="rv" style={{ '--i': 1 } as any}>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Device Name</th>
                  <th>Facility</th>
                  <th>Model</th>
                  <th>Serial Number</th>
                  <th>Utility Type</th>
                  <th>Location</th>
                  <th>Gateway</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {devices
                  .filter((device, index) => {
                    const query = deviceSearchQuery.toLowerCase();
                    return (
                      (device.deviceName || '').toLowerCase().includes(query) ||
                      (device.facilityName || '').toLowerCase().includes(query) ||
                      (device.model || '').toLowerCase().includes(query) ||
                      (device.serialNumber || '').toLowerCase().includes(query) ||
                      (device.utilityType || '').toLowerCase().includes(query) ||
                      device.id.toLowerCase().includes(query)
                    );
                  })
                  .map((device, index) => (
                    <tr key={device.id}>
                      <td><strong>{index + 1}</strong></td>
                      <td>{device.deviceName}</td>
                      <td>{device.facilityName}</td>
                      <td>{device.model}</td>
                      <td>{device.serialNumber}</td>
                      <td>{device.utilityType}</td>
                      <td>{device.location}</td>
                      <td>
                        <span className={`pill-tag ${device.isGateway ? 'green' : 'muted'}`}>
                          {device.isGateway ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td>{device.createdAt}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button type="button" className="icon-btn soft" aria-label="Edit">
                            <Icon name="edit" size={16} />
                          </button>
                          <button type="button" className="icon-btn soft" aria-label="Delete">
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}