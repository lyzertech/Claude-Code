'use client';

import { Icon } from '@/components/ui';

interface AnalysisTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TAB_ITEMS = [
  { key: 'realtime', label: 'Realtime' },
  { key: 'energy', label: 'Energy' },
  { key: 'accumulative', label: 'Accumulative' },
  { key: 'heatmap', label: 'Heatmap' },
  { key: 'schedule', label: 'Schedule' },
  { key: 'energy-flow', label: 'Energy Flow' },
  { key: 'load-duration', label: 'Load Duration Curve' },
  { key: 'annotations', label: 'Annotations' },
  { key: 'demand', label: 'Demand' },
];

export default function AnalysisTabs({ activeTab, setActiveTab }: AnalysisTabsProps) {
  return (
    <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
      <div className="segmented-container">
        <div style={{
          display: 'flex',
          gap: '0.25rem',
          background: 'var(--soft-2)',
          borderRadius: '9999px',
          padding: '0.25rem',
          alignItems: 'center'
        }}>
          {TAB_ITEMS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1,
                minWidth: '120px',
                padding: '0.5rem 1rem',
                fontSize: '0.8125rem',
                fontWeight: 500,
                borderRadius: '9999px',
                border: 'none',
                background: activeTab === tab.key ? 'var(--accent)' : 'transparent',
                color: activeTab === tab.key ? '#fff' : 'var(--muted)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Export tab items for use in main page
export { TAB_ITEMS };