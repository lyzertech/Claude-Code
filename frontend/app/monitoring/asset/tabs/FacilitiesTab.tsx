"use client";

import { Icon } from '@/components/ui';
import { Facility } from './types';

interface FacilitiesTabProps {
  facilities: Facility[];
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showAddModal: boolean;
  setShowAddModal: (show: boolean) => void;
}

export default function FacilitiesTab({
  facilities,
  loading,
  searchQuery,
  setSearchQuery,
  showAddModal,
  setShowAddModal
}: FacilitiesTabProps) {
  return (
    <section className="card" style={{ '--d': '60ms' } as any}>
      <div className="section-head rv" style={{ '--i': 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' } as any}>
        <div>
          <h2 className="card-title">Facilities</h2>
          <p className="card-sub">Manage facility locations and infrastructure</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: '280px' }}>
            <Icon name="search" size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search facilities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
          <button type="button" className="btn solid" onClick={() => setShowAddModal(true)}>
            <Icon name="plus" size={16} />
            Add Facility
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
          <p style={{ color: 'var(--text-2)' }}>Loading facilities...</p>
        </div>
      ) : (
        <div className="rv" style={{ '--i': 1 } as any}>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Facility Name</th>
                  <th>Type</th>
                  <th>Area</th>
                  <th>Location</th>
                  <th>City</th>
                  <th>Country</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {facilities
                  .filter((facility, index) => {
                    const query = searchQuery.toLowerCase();
                    return (
                      (facility.facilityName || '').toLowerCase().includes(query) ||
                      (facility.occupancyType || '').toLowerCase().includes(query) ||
                      (facility.city || '').toLowerCase().includes(query) ||
                      (facility.country || '').toLowerCase().includes(query) ||
                      facility.id.toLowerCase().includes(query)
                    );
                  })
                  .map((facility, index) => (
                    <tr key={facility.id}>
                      <td><strong>{index + 1}</strong></td>
                      <td>{facility.facilityName}</td>
                      <td>{facility.occupancyType}</td>
                      <td>{facility.area} {facility.defaultUnitArea}</td>
                      <td>{facility.latitude}, {facility.longitude}</td>
                      <td>{facility.city}</td>
                      <td>{facility.country}</td>
                      <td>{facility.createdAt}</td>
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