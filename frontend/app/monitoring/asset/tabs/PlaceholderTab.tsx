"use client";

import { Icon } from '@/components/ui';

interface PlaceholderTabProps {
  title: string;
  description: string;
  icon?: string;
}

export default function PlaceholderTab({ title, description, icon = 'chart' }: PlaceholderTabProps) {
  return (
    <section className="card" style={{ '--d': '60ms' } as any}>
      <div className="section-head rv" style={{ '--i': 0 } as any}>
        <h2 className="card-title">{title}</h2>
        <p className="card-sub">{description}</p>
      </div>
      <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
        <Icon name={icon as any} size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
        <p style={{ color: 'var(--text-2)' }}>Content will appear here</p>
      </div>
    </section>
  );
}