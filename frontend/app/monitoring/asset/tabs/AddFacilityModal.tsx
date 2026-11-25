"use client";

import { useState } from 'react';
import { Modal, Icon } from '@/components/ui';

interface AddFacilityModalProps {
  open: boolean;
  onClose: () => void;
  facilities: { id: string; facilityName: string }[];
  onFacilityAdded: () => void;
}

export default function AddFacilityModal({ open, onClose, facilities, onFacilityAdded }: AddFacilityModalProps) {
  const [formData, setFormData] = useState({
    facilityName: '',
    occupancyType: '',
    area: '',
    defaultUnitArea: 'sqft' as 'sqft' | 'sqm',
    description: '',
    streetAddress: '',
    city: '',
    country: '',
    provinceState: '',
    postalCode: '',
    latitude: '',
    longitude: '',
    timeZone: ''
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

    try {
      const response = await fetch(`${API_BASE_URL}/api/monitoring/facilities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facility_name: formData.facilityName,
          occupancy_type: formData.occupancyType || undefined,
          area: formData.area ? parseFloat(formData.area) : undefined,
          default_unit_area: formData.defaultUnitArea || undefined,
          description: formData.description || undefined,
          street_address: formData.streetAddress || undefined,
          city: formData.city || undefined,
          country: formData.country || undefined,
          province_state: formData.provinceState || undefined,
          postal_code: formData.postalCode || undefined,
          latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
          longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
          time_zone: formData.timeZone || undefined,
          photo_url: photoPreview || undefined,
        }),
      });
      const result = await response.json();
      if (result.success) {
        await onFacilityAdded();
        onClose();
        setFormData({
          facilityName: '',
          occupancyType: '',
          area: '',
          defaultUnitArea: 'sqft',
          description: '',
          streetAddress: '',
          city: '',
          country: '',
          provinceState: '',
          postalCode: '',
          latitude: '',
          longitude: '',
          timeZone: ''
        });
        setPhotoPreview(null);
      }
    } catch (error) {
      console.error('Failed to create facility:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Facility"
      sub="Facility Name is required"
      width={720}
      footer={
        <>
          <button type="button" className="btn soft" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn solid" form="add-facility-form" disabled={isSubmitting}>
            <Icon name="plus" size={16} />
            {isSubmitting ? 'Adding...' : 'Add Facility'}
          </button>
        </>
      }
    >
      <form id="add-facility-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Basic Information */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label htmlFor="facilityName" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Facility Name *
            </label>
            <input
              type="text"
              id="facilityName"
              name="facilityName"
              value={formData.facilityName}
              onChange={handleInputChange}
              required
              placeholder="Enter facility name"
            />
          </div>
          <div>
            <label htmlFor="occupancyType" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Occupancy Type *
            </label>
            <select
              id="occupancyType"
              name="occupancyType"
              value={formData.occupancyType}
              onChange={handleInputChange}
            >
              <option value="">Select type</option>
              <option value="Commercial">Commercial</option>
              <option value="Industrial">Industrial</option>
              <option value="Residential">Residential</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Educational">Educational</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label htmlFor="area" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Area
            </label>
            <input
              type="number"
              id="area"
              name="area"
              value={formData.area}
              onChange={handleInputChange}
              placeholder="Enter area"
            />
          </div>
          <div>
            <label htmlFor="defaultUnitArea" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Default Unit (Area) *
            </label>
            <select
              id="defaultUnitArea"
              name="defaultUnitArea"
              value={formData.defaultUnitArea}
              onChange={handleInputChange}
            >
              <option value="sqft">Square Feet (sqft)</option>
              <option value="sqm">Square Meters (sqm)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="description" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Enter facility description"
            rows={3}
          />
        </div>

        {/* Address Information */}
        <div style={{ borderTop: '1px solid var(--soft-2)', paddingTop: '1.5rem' }}>
          <h4 style={{ marginBottom: '1rem', fontSize: '0.9375rem', fontWeight: 600 }}>Address Information</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label htmlFor="streetAddress" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Street Address
              </label>
              <input
                type="text"
                id="streetAddress"
                name="streetAddress"
                value={formData.streetAddress}
                onChange={handleInputChange}
                placeholder="Enter street address"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label htmlFor="city" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  City *
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter city"
                />
              </div>
              <div>
                <label htmlFor="provinceState" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Province or State
                </label>
                <input
                  type="text"
                  id="provinceState"
                  name="provinceState"
                  value={formData.provinceState}
                  onChange={handleInputChange}
                  placeholder="Enter province/state"
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1rem' }}>
              <div>
                <label htmlFor="country" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Country
                </label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  placeholder="Enter country"
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label htmlFor="postalCode" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Postal Code or ZIP Code
                </label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleInputChange}
                  placeholder="Enter postal/ZIP code"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Location & Photo */}
        <div style={{ borderTop: '1px solid var(--soft-2)', paddingTop: '1.5rem' }}>
          <h4 style={{ marginBottom: '1rem', fontSize: '0.9375rem', fontWeight: 600 }}>Location</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div>
              <label htmlFor="latitude" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Latitude
              </label>
              <input
                type="text"
                id="latitude"
                name="latitude"
                value={formData.latitude}
                onChange={handleInputChange}
                placeholder="37.7749"
              />
            </div>
            <div>
              <label htmlFor="longitude" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Longitude
              </label>
              <input
                type="text"
                id="longitude"
                name="longitude"
                value={formData.longitude}
                onChange={handleInputChange}
                placeholder="-122.4194"
              />
            </div>
            <div>
              <label htmlFor="timeZone" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Time Zone
              </label>
              <select
                id="timeZone"
                name="timeZone"
                value={formData.timeZone}
                onChange={handleInputChange}
              >
                <option value="">Select timezone</option>
                <option value="America/Los_Angeles">America/Los_Angeles</option>
                <option value="America/Denver">America/Denver</option>
                <option value="America/Chicago">America/Chicago</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
                <option value="Asia/Tokyo">Asia/Tokyo</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="photo" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Facility Photo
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
            onClick={() => document.getElementById('photo')?.click()}
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '4px' }} />
            ) : (
              <>
                <Icon name="upload" size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Drop photo here or click to upload</p>
              </>
            )}
            <input
              type="file"
              id="photo"
              name="photo"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: 'none' }}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}