"use client";

import { useState } from 'react';
import { Modal, Icon } from '@/components/ui';

interface AddDeviceModalProps {
  open: boolean;
  onClose: () => void;
  facilities: { id: string; facilityName: string }[];
  onDeviceAdded: () => void;
}

export default function AddDeviceModal({ open, onClose, facilities, onDeviceAdded }: AddDeviceModalProps) {
  const [formData, setFormData] = useState({
    facilityId: '',
    model: '',
    deviceName: '',
    serialNumber: '',
    utilityType: '',
    deviceSource: '',
    isGateway: false,
    installationTime: '',
    location: '',
    includeInFacilityTotal: true,
    subscriptionTier: ''
  });
  const [devicePhotoPreview, setDevicePhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDeviceInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleDevicePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setDevicePhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeviceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

    try {
      const response = await fetch(`${API_BASE_URL}/api/monitoring/devices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facility_id: formData.facilityId,
          model: formData.model,
          device_name: formData.deviceName,
          serial_number: formData.serialNumber,
          utility_type: formData.utilityType || undefined,
          device_source: formData.deviceSource || undefined,
          is_gateway: formData.isGateway,
          installation_time: formData.installationTime ? new Date(formData.installationTime).toISOString() : undefined,
          location: formData.location || undefined,
          include_in_facility_total: formData.includeInFacilityTotal,
          subscription_tier: formData.subscriptionTier || undefined,
          photo_url: devicePhotoPreview || undefined,
        }),
      });
      const result = await response.json();
      if (result.success) {
        await onDeviceAdded();
        onClose();
        setFormData({
          facilityId: '',
          model: '',
          deviceName: '',
          serialNumber: '',
          utilityType: '',
          deviceSource: '',
          isGateway: false,
          installationTime: '',
          location: '',
          includeInFacilityTotal: true,
          subscriptionTier: ''
        });
        setDevicePhotoPreview(null);
      }
    } catch (error) {
      console.error('Failed to create device:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Device"
      sub="Facility, Model, Device Name, and Serial Number are required"
      width={720}
      footer={
        <>
          <button type="button" className="btn soft" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn solid" form="add-device-form" disabled={isSubmitting}>
            <Icon name="plus" size={16} />
            {isSubmitting ? 'Adding...' : 'Add Device'}
          </button>
        </>
      }
    >
      <form id="add-device-form" onSubmit={handleDeviceSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Facility Selection */}
        <div>
          <label htmlFor="facilityId" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Facility *
          </label>
          <select
            id="facilityId"
            name="facilityId"
            value={formData.facilityId}
            onChange={handleDeviceInputChange}
            required
          >
            <option value="">Select a facility</option>
            {facilities.map((facility) => (
              <option key={facility.id} value={facility.id}>
                {facility.facilityName}
              </option>
            ))}
          </select>
        </div>

        {/* Device Information */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label htmlFor="model" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Model
            </label>
            <select
              id="model"
              name="model"
              value={formData.model}
              onChange={handleDeviceInputChange}
            >
              <option value="">Select a meter model</option>
              <option value="AcuRev 2020">AcuRev 2020</option>
              <option value="PowerMonitor Pro">PowerMonitor Pro</option>
              <option value="SmartMeter X200">SmartMeter X200</option>
              <option value="EnergyTrack 3000">EnergyTrack 3000</option>
              <option value="GridSense Plus">GridSense Plus</option>
            </select>
          </div>
          <div>
            <label htmlFor="utilityType" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Utility Type
            </label>
            <select
              id="utilityType"
              name="utilityType"
              value={formData.utilityType}
              onChange={handleDeviceInputChange}
            >
              <option value="">Select utility type</option>
              <option value="Electricity">Electricity</option>
              <option value="Gas">Gas</option>
              <option value="Water">Water</option>
              <option value="Steam">Steam</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label htmlFor="deviceSource" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Device Source
            </label>
            <select
              id="deviceSource"
              name="deviceSource"
              value={formData.deviceSource}
              onChange={handleDeviceInputChange}
            >
              <option value="">Select source</option>
              <option value="AcuCloud">AcuCloud</option>
              <option value="Modbus">Modbus</option>
              <option value="BACnet">BACnet</option>
              <option value="Manual">Manual</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--soft)', borderRadius: '12px' }}>
          <input
            type="checkbox"
            id="isGateway"
            name="isGateway"
            checked={formData.isGateway}
            onChange={handleDeviceInputChange}
            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
          />
          <label htmlFor="isGateway" style={{ fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', flex: 1 }}>
            Is Gateway
          </label>
        </div>

        <div>
          <label htmlFor="deviceName" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Device Name *
          </label>
          <input
            type="text"
            id="deviceName"
            name="deviceName"
            value={formData.deviceName}
            onChange={handleDeviceInputChange}
            required
            placeholder='e.g., "Main Building Meter"'
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label htmlFor="installationTime" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Installation Time
            </label>
            <input
              type="datetime-local"
              id="installationTime"
              name="installationTime"
              value={formData.installationTime}
              onChange={handleDeviceInputChange}
            />
          </div>
          <div>
            <label htmlFor="serialNumber" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Serial Number *
            </label>
            <input
              type="text"
              id="serialNumber"
              name="serialNumber"
              value={formData.serialNumber}
              onChange={handleDeviceInputChange}
              required
              placeholder="copy from the AcuCloud configuration web page"
            />
          </div>
        </div>

        <div>
          <label htmlFor="location" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Location
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleDeviceInputChange}
            placeholder='e.g., "Basement"'
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--soft)', borderRadius: '12px' }}>
          <input
            type="checkbox"
            id="includeInFacilityTotal"
            name="includeInFacilityTotal"
            checked={formData.includeInFacilityTotal}
            onChange={handleDeviceInputChange}
            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
          />
          <label htmlFor="includeInFacilityTotal" style={{ fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', flex: 1 }}>
            Include In Facility Total
          </label>
        </div>

        <div>
          <label htmlFor="subscriptionTier" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Subscription Tier
          </label>
          <select
            id="subscriptionTier"
            name="subscriptionTier"
            value={formData.subscriptionTier}
            onChange={handleDeviceInputChange}
            required
          >
            <option value="">Select tier</option>
            <option value="Basic">Basic</option>
            <option value="Standard">Standard</option>
            <option value="Premium">Premium</option>
            <option value="Enterprise">Enterprise</option>
          </select>
        </div>

        <div>
          <label htmlFor="devicePhoto" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Device Photo
          </label>
          <div
            style={{
              border: '2px dashed var(--soft-2)',
              borderRadius: '8px',
              padding: '2rem',
              textAlign: 'center',
              cursor: 'pointer',
              position: 'relative'
            }}
            onClick={() => document.getElementById('devicePhoto')?.click()}
          >
            {devicePhotoPreview ? (
              <img src={devicePhotoPreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '4px' }} />
            ) : (
              <>
                <Icon name="upload" size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Drop photo here or click to upload</p>
              </>
            )}
            <input
              type="file"
              id="devicePhoto"
              name="devicePhoto"
              accept="image/*"
              onChange={handleDevicePhotoUpload}
              style={{ display: 'none' }}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}