# Frontend Integration Guide - Electrical Parameter Monitoring Dashboard

## Overview

Dokumentasi ini menjelaskan cara mengintegrasikan Next.js frontend dengan backend Node.js untuk sistem monitoring electrical parameters secara real-time.

**Tech Stack Frontend:**
- **Next.js 14+** (App Router)
- **TypeScript**
- **Socket.io Client** - WebSocket connection
- **Recharts** - Data visualization
- **SWR / TanStack Query** - Data fetching & caching
- **Tailwind CSS** - Styling

**Data Flow:**
```
Next.js Dashboard
    ↓ (WebSocket)
Backend Socket.io Server
    ↑ (REST API)
    ├─ GET /api/devices
    ├─ GET /api/devices/latest
    └─ GET /api/readings?start=...&end=...
```

---

## 1. Project Structure

```
frontend/ (existing Next.js)
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Main dashboard
│   │   ├── devices/
│   │   │   └── [id]/
│   │   │       └── page.tsx          # Device detail page
│   │   └── layout.tsx
│   │
│   ├── components/
│   │   ├── realtime/
│   │   │   ├── RealtimeProvider.tsx  # WebSocket context
│   │   │   └── useRealtime.ts        # Hook untuk subscribe
│   │   │
│   │   ├── devices/
│   │   │   ├── DeviceCard.tsx        # Latest reading card
│   │   │   ├── DeviceList.tsx        # Grid of devices
│   │   │   └── DeviceStatus.tsx      # Status indicator
│   │   │
│   │   ├── charts/
│   │   │   ├── VoltageChart.tsx      # Time series voltage
│   │   │   ├── CurrentChart.tsx      # Time series current
│   │   │   ├── PowerChart.tsx        # Time series power
│   │   │   └── MultiDeviceChart.tsx  # Compare devices
│   │   │
│   │   └── ui/
│   │       ├── StatCard.tsx          # KPI cards
│   │       └── AlertBadge.tsx        # Status badges
│   │
│   ├── lib/
│   │   ├── api-client.ts             # REST API wrapper
│   │   ├── websocket.ts              # Socket.io client setup
│   │   └── types.ts                  # TypeScript types
│   │
│   ├── hooks/
│   │   ├── useDevices.ts             # Fetch devices
│   │   ├── useReadings.ts            # Fetch historical data
│   │   └── useLatestReadings.ts      # Latest values
│   │
│   └── utils/
│       ├── formatters.ts             # Number/date formatting
│       └── alerts.ts                 # Alert logic
│
├── .env.local
└── next.config.js
```

---

## 2. Environment Configuration

### .env.local

```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=http://localhost:3001

# Chart refresh rates (ms)
NEXT_PUBLIC_CHART_REFRESH=10000
NEXT_PUBLIC_REALTIME_BUFFER=100
```

---

## 3. TypeScript Types (Shared)

Buat types yang match dengan backend schema.

```typescript
// src/lib/types.ts

export type DeviceStatus = 'normal' | 'warning' | 'critical' | 'offline';

export type DeviceType = 'meter' | 'sensor' | 'gateway';

export interface Device {
  id: number;
  device_id: string;
  device_name: string;
  location: string | null;
  device_type: DeviceType;
  voltage_min: number;
  voltage_max: number;
  current_max: number;
  is_active: boolean;
  last_seen_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface Reading {
  id: number;
  device_id: string;
  timestamp: Date;
  voltage: number;
  current: number;
  power: number;
  frequency: number | null;
  power_factor: number | null;
  energy_kwh: number | null;
  status: DeviceStatus;
  created_at: Date;
}

export interface DeviceWithLatest extends Device {
  latest_reading: Reading | null;
  seconds_ago?: number;
}

export interface TimeSeriesData {
  timestamp: Date;
  voltage: number;
  current: number;
  power: number;
  frequency?: number;
  status: DeviceStatus;
}

export interface ChartDataPoint {
  time: string; // Formatted untuk display
  timestamp: number; // Unix timestamp
  voltage?: number;
  current?: number;
  power?: number;
  frequency?: number;
}

export interface Alert {
  id: string;
  device_id: string;
  device_name: string;
  type: 'under_voltage' | 'over_voltage' | 'over_current' | 'offline';
  value: number;
  threshold: number;
  timestamp: Date;
  severity: 'warning' | 'critical';
}
```

---

## 4. API Client (REST)

```typescript
// src/lib/api-client.ts

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Get all devices
  async getDevices(): Promise<Device[]> {
    return this.request<Device[]>('/api/devices');
  }

  // Get latest readings for all devices
  async getLatestReadings(): Promise<DeviceWithLatest[]> {
    return this.request<DeviceWithLatest[]>('/api/devices/latest');
  }

  // Get latest reading for specific device
  async getDeviceLatest(deviceId: string): Promise<Reading | null> {
    return this.request<Reading | null>(`/api/devices/${deviceId}/latest`);
  }

  // Get historical readings
  async getReadings(params: {
    device_id?: string;
    start: Date;
    end: Date;
    limit?: number;
  }): Promise<Reading[]> {
    const query = new URLSearchParams({
      start: params.start.toISOString(),
      end: params.end.toISOString(),
      ...(params.device_id && { device_id: params.device_id }),
      ...(params.limit && { limit: params.limit.toString() }),
    });

    return this.request<Reading[]>(`/api/readings?${query}`);
  }
}

export const apiClient = new ApiClient(API_URL);
```

---

## 5. WebSocket Client (Real-time)

```typescript
// src/lib/websocket.ts

import { io, Socket } from 'socket.io-client';
import type { Reading } from './types';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

export type RealtimeCallback = (reading: Reading) => void;

class WebSocketClient {
  private socket: Socket | null = null;
  private callbacks: Set<RealtimeCallback> = new Set();
  private subscribedDevices: Set<string> = new Set();

  connect(): void {
    if (this.socket?.connected) return;

    this.socket = io(WS_URL, {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('[WS] Connected:', this.socket?.id);
      
      // Re-subscribe ke devices jika reconnect
      if (this.subscribedDevices.size > 0) {
        this.subscribeToDevices(Array.from(this.subscribedDevices));
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[WS] Disconnected:', reason);
    });

    this.socket.on('reading:new', (reading: Reading) => {
      // Convert string dates ke Date objects
      reading.timestamp = new Date(reading.timestamp);
      reading.created_at = new Date(reading.created_at);
      
      // Notify all callbacks
      this.callbacks.forEach(cb => cb(reading));
    });

    this.socket.on('connect_error', (error) => {
      console.error('[WS] Connection error:', error);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.subscribedDevices.clear();
    }
  }

  subscribeToDevices(deviceIds: string[]): void {
    if (!this.socket?.connected) {
      console.warn('[WS] Not connected, queuing subscription');
      deviceIds.forEach(id => this.subscribedDevices.add(id));
      return;
    }

    this.socket.emit('subscribe:devices', deviceIds);
    deviceIds.forEach(id => this.subscribedDevices.add(id));
    console.log('[WS] Subscribed to devices:', deviceIds);
  }

  unsubscribeFromDevices(deviceIds: string[]): void {
    if (!this.socket?.connected) return;

    this.socket.emit('unsubscribe:devices', deviceIds);
    deviceIds.forEach(id => this.subscribedDevices.delete(id));
    console.log('[WS] Unsubscribed from devices:', deviceIds);
  }

  onReading(callback: RealtimeCallback): () => void {
    this.callbacks.add(callback);
    
    // Return cleanup function
    return () => {
      this.callbacks.delete(callback);
    };
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

export const wsClient = new WebSocketClient();
```

---

## 6. React Context untuk Real-time

```typescript
// src/components/realtime/RealtimeProvider.tsx

'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { wsClient, RealtimeCallback } from '@/lib/websocket';
import type { Reading } from '@/lib/types';

interface RealtimeContextValue {
  isConnected: boolean;
  latestReadings: Map<string, Reading>;
  subscribe: (deviceIds: string[]) => void;
  unsubscribe: (deviceIds: string[]) => void;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [latestReadings, setLatestReadings] = useState<Map<string, Reading>>(
    new Map()
  );

  useEffect(() => {
    // Connect WebSocket
    wsClient.connect();

    // Setup callback untuk reading baru
    const unsubscribe = wsClient.onReading((reading) => {
      setLatestReadings((prev) => {
        const next = new Map(prev);
        next.set(reading.device_id, reading);
        return next;
      });
    });

    // Check connection status
    const checkConnection = setInterval(() => {
      setIsConnected(wsClient.isConnected());
    }, 1000);

    return () => {
      clearInterval(checkConnection);
      unsubscribe();
      wsClient.disconnect();
    };
  }, []);

  const subscribe = (deviceIds: string[]) => {
    wsClient.subscribeToDevices(deviceIds);
  };

  const unsubscribe = (deviceIds: string[]) => {
    wsClient.unsubscribeFromDevices(deviceIds);
  };

  return (
    <RealtimeContext.Provider
      value={{ isConnected, latestReadings, subscribe, unsubscribe }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime must be used within RealtimeProvider');
  }
  return context;
}
```

---

## 7. Custom Hooks untuk Data Fetching

### 7.1 Hook: useDevices

```typescript
// src/hooks/useDevices.ts

'use client';

import useSWR from 'swr';
import { apiClient } from '@/lib/api-client';
import type { Device } from '@/lib/types';

export function useDevices() {
  const { data, error, isLoading, mutate } = useSWR<Device[]>(
    '/api/devices',
    () => apiClient.getDevices(),
    {
      refreshInterval: 30000, // Refresh every 30s
      revalidateOnFocus: false,
    }
  );

  return {
    devices: data,
    isLoading,
    isError: error,
    refresh: mutate,
  };
}
```

### 7.2 Hook: useLatestReadings

```typescript
// src/hooks/useLatestReadings.ts

'use client';

import useSWR from 'swr';
import { apiClient } from '@/lib/api-client';
import { useRealtime } from '@/components/realtime/RealtimeProvider';
import type { DeviceWithLatest } from '@/lib/types';
import { useEffect } from 'react';

export function useLatestReadings() {
  const { data, error, isLoading, mutate } = useSWR<DeviceWithLatest[]>(
    '/api/devices/latest',
    () => apiClient.getLatestReadings(),
    {
      refreshInterval: 10000, // Fallback refresh every 10s
      revalidateOnFocus: false,
    }
  );

  const { latestReadings, subscribe } = useRealtime();

  // Subscribe to all devices untuk real-time updates
  useEffect(() => {
    if (data) {
      const deviceIds = data.map(d => d.device_id);
      subscribe(deviceIds);
    }
  }, [data, subscribe]);

  // Merge real-time data dengan SWR data
  const devicesWithRealtime = data?.map(device => {
    const realtimeReading = latestReadings.get(device.device_id);
    return {
      ...device,
      latest_reading: realtimeReading || device.latest_reading,
    };
  });

  return {
    devices: devicesWithRealtime,
    isLoading,
    isError: error,
    refresh: mutate,
  };
}
```

### 7.3 Hook: useReadings (Historical)

```typescript
// src/hooks/useReadings.ts

'use client';

import useSWR from 'swr';
import { apiClient } from '@/lib/api-client';
import type { Reading } from '@/lib/types';

interface UseReadingsParams {
  device_id?: string;
  start: Date;
  end: Date;
  limit?: number;
  refreshInterval?: number;
}

export function useReadings(params: UseReadingsParams) {
  const key = `/api/readings?${JSON.stringify(params)}`;
  
  const { data, error, isLoading, mutate } = useSWR<Reading[]>(
    key,
    () => apiClient.getReadings(params),
    {
      refreshInterval: params.refreshInterval || 30000,
      revalidateOnFocus: false,
    }
  );

  return {
    readings: data,
    isLoading,
    isError: error,
    refresh: mutate,
  };
}
```

---

## 8. UI Components

### 8.1 Device Status Card

```typescript
// src/components/devices/DeviceCard.tsx

'use client';

import type { DeviceWithLatest } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

interface DeviceCardProps {
  device: DeviceWithLatest;
  onClick?: () => void;
}

export function DeviceCard({ device, onClick }: DeviceCardProps) {
  const reading = device.latest_reading;
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      case 'offline': return 'bg-gray-500';
      default: return 'bg-gray-400';
    }
  };

  const isOffline = !reading || 
    (Date.now() - new Date(reading.timestamp).getTime() > 60000); // > 1 min

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {device.device_name}
          </h3>
          <p className="text-sm text-gray-500">{device.location}</p>
        </div>
        <span
          className={`w-3 h-3 rounded-full ${getStatusColor(
            isOffline ? 'offline' : reading?.status || 'offline'
          )}`}
        />
      </div>

      {/* Readings */}
      {reading && !isOffline ? (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Voltage</p>
            <p className="text-2xl font-bold text-gray-900">
              {reading.voltage.toFixed(1)}
              <span className="text-sm font-normal text-gray-500 ml-1">V</span>
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Current</p>
            <p className="text-2xl font-bold text-gray-900">
              {reading.current.toFixed(1)}
              <span className="text-sm font-normal text-gray-500 ml-1">A</span>
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Power</p>
            <p className="text-2xl font-bold text-gray-900">
              {(reading.power / 1000).toFixed(2)}
              <span className="text-sm font-normal text-gray-500 ml-1">kW</span>
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Frequency</p>
            <p className="text-2xl font-bold text-gray-900">
              {reading.frequency?.toFixed(1) || '--'}
              <span className="text-sm font-normal text-gray-500 ml-1">Hz</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-400">
          <p className="text-sm">No data available</p>
          {device.last_seen_at && (
            <p className="text-xs mt-1">
              Last seen {formatDistanceToNow(new Date(device.last_seen_at))} ago
            </p>
          )}
        </div>
      )}

      {/* Last Update */}
      {reading && !isOffline && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Updated {formatDistanceToNow(new Date(reading.timestamp))} ago
          </p>
        </div>
      )}
    </div>
  );
}
```

### 8.2 Time Series Chart

```typescript
// src/components/charts/VoltageChart.tsx

'use client';

import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format } from 'date-fns';
import type { Reading } from '@/lib/types';

interface VoltageChartProps {
  readings: Reading[];
  showThresholds?: boolean;
  minThreshold?: number;
  maxThreshold?: number;
}

export function VoltageChart({
  readings,
  showThresholds = true,
  minThreshold = 200,
  maxThreshold = 240,
}: VoltageChartProps) {
  const chartData = useMemo(() => {
    return readings.map(r => ({
      time: format(new Date(r.timestamp), 'HH:mm:ss'),
      timestamp: new Date(r.timestamp).getTime(),
      voltage: r.voltage,
      min: showThresholds ? minThreshold : undefined,
      max: showThresholds ? maxThreshold : undefined,
    }));
  }, [readings, showThresholds, minThreshold, maxThreshold]);

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="time"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            domain={['auto', 'auto']}
            label={{ value: 'Voltage (V)', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
            formatter={(value: number) => `${value.toFixed(2)} V`}
          />
          <Legend />
          
          {/* Main voltage line */}
          <Line
            type="monotone"
            dataKey="voltage"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            name="Voltage"
          />
          
          {/* Threshold lines */}
          {showThresholds && (
            <>
              <Line
                type="monotone"
                dataKey="min"
                stroke="#ef4444"
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
                name="Min Threshold"
              />
              <Line
                type="monotone"
                dataKey="max"
                stroke="#ef4444"
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
                name="Max Threshold"
              />
            </>
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
```

### 8.3 Real-time Connection Indicator

```typescript
// src/components/ui/ConnectionStatus.tsx

'use client';

import { useRealtime } from '@/components/realtime/RealtimeProvider';

export function ConnectionStatus() {
  const { isConnected } = useRealtime();

  return (
    <div className="flex items-center gap-2 text-sm">
      <div
        className={`w-2 h-2 rounded-full ${
          isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
        }`}
      />
      <span className="text-gray-600">
        {isConnected ? 'Live' : 'Disconnected'}
      </span>
    </div>
  );
}
```

---

## 9. Dashboard Page

```typescript
// src/app/dashboard/page.tsx

'use client';

import { useLatestReadings } from '@/hooks/useLatestReadings';
import { DeviceCard } from '@/components/devices/DeviceCard';
import { ConnectionStatus } from '@/components/ui/ConnectionStatus';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { devices, isLoading, isError } = useLatestReadings();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">Loading devices...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-red-500">Failed to load devices</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              Electrical Monitoring Dashboard
            </h1>
            <ConnectionStatus />
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            label="Total Devices"
            value={devices?.length || 0}
            icon="📟"
          />
          <StatCard
            label="Online"
            value={
              devices?.filter(
                d =>
                  d.latest_reading &&
                  Date.now() - new Date(d.latest_reading.timestamp).getTime() <
                    60000
              ).length || 0
            }
            icon="✅"
            color="green"
          />
          <StatCard
            label="Warnings"
            value={
              devices?.filter(d => d.latest_reading?.status === 'warning')
                .length || 0
            }
            icon="⚠️"
            color="yellow"
          />
          <StatCard
            label="Critical"
            value={
              devices?.filter(d => d.latest_reading?.status === 'critical')
                .length || 0
            }
            icon="🚨"
            color="red"
          />
        </div>

        {/* Device Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices?.map(device => (
            <DeviceCard
              key={device.id}
              device={device}
              onClick={() => router.push(`/devices/${device.device_id}`)}
            />
          ))}
        </div>

        {!devices || devices.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>No devices found</p>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color = 'blue',
}: {
  label: string;
  value: number;
  icon: string;
  color?: 'blue' | 'green' | 'yellow' | 'red';
}) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    red: 'bg-red-50 text-red-700',
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`text-4xl ${colorClasses[color]} p-3 rounded-lg`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
```

---

## 10. Device Detail Page (Historical Charts)

```typescript
// src/app/devices/[id]/page.tsx

'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useReadings } from '@/hooks/useReadings';
import { VoltageChart } from '@/components/charts/VoltageChart';
import { subHours, subDays } from 'date-fns';

type TimeRange = '1h' | '6h' | '24h' | '7d';

export default function DeviceDetailPage() {
  const params = useParams();
  const deviceId = params.id as string;
  
  const [timeRange, setTimeRange] = useState<TimeRange>('1h');

  const getTimeRange = () => {
    const end = new Date();
    let start: Date;
    
    switch (timeRange) {
      case '1h':
        start = subHours(end, 1);
        break;
      case '6h':
        start = subHours(end, 6);
        break;
      case '24h':
        start = subDays(end, 1);
        break;
      case '7d':
        start = subDays(end, 7);
        break;
    }
    
    return { start, end };
  };

  const { start, end } = getTimeRange();
  const { readings, isLoading } = useReadings({
    device_id: deviceId,
    start,
    end,
    refreshInterval: 10000,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Device: {deviceId}
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Time Range Selector */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex gap-2">
            {(['1h', '6h', '24h', '7d'] as TimeRange[]).map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Charts */}
        {isLoading ? (
          <div className="text-center py-12 text-gray-500">
            Loading data...
          </div>
        ) : readings && readings.length > 0 ? (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Voltage</h2>
              <VoltageChart readings={readings} />
            </div>

            {/* Tambahkan chart lain untuk current, power, dll */}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No data available for this time range
          </div>
        )}
      </main>
    </div>
  );
}
```

---

## 11. Root Layout dengan RealtimeProvider

```typescript
// src/app/layout.tsx

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { RealtimeProvider } from '@/components/realtime/RealtimeProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Electrical Monitoring Dashboard',
  description: 'Real-time electrical parameter monitoring system',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <RealtimeProvider>
          {children}
        </RealtimeProvider>
      </body>
    </html>
  );
}
```

---

## 12. Utility Functions

```typescript
// src/utils/formatters.ts

export function formatVoltage(value: number): string {
  return `${value.toFixed(1)} V`;
}

export function formatCurrent(value: number): string {
  return `${value.toFixed(2)} A`;
}

export function formatPower(watts: number): string {
  if (watts >= 1000) {
    return `${(watts / 1000).toFixed(2)} kW`;
  }
  return `${watts.toFixed(0)} W`;
}

export function formatFrequency(value: number): string {
  return `${value.toFixed(1)} Hz`;
}

export function formatPowerFactor(value: number): string {
  return value.toFixed(3);
}
```

```typescript
// src/utils/alerts.ts

import type { Device, Reading, Alert } from '@/lib/types';

export function checkAlerts(
  device: Device,
  reading: Reading
): Alert | null {
  const now = new Date();

  // Check voltage thresholds
  if (reading.voltage < device.voltage_min) {
    return {
      id: `${device.device_id}-${now.getTime()}`,
      device_id: device.device_id,
      device_name: device.device_name,
      type: 'under_voltage',
      value: reading.voltage,
      threshold: device.voltage_min,
      timestamp: now,
      severity: reading.voltage < device.voltage_min * 0.9 ? 'critical' : 'warning',
    };
  }

  if (reading.voltage > device.voltage_max) {
    return {
      id: `${device.device_id}-${now.getTime()}`,
      device_id: device.device_id,
      device_name: device.device_name,
      type: 'over_voltage',
      value: reading.voltage,
      threshold: device.voltage_max,
      timestamp: now,
      severity: reading.voltage > device.voltage_max * 1.1 ? 'critical' : 'warning',
    };
  }

  // Check current threshold
  if (reading.current > device.current_max) {
    return {
      id: `${device.device_id}-${now.getTime()}`,
      device_id: device.device_id,
      device_name: device.device_name,
      type: 'over_current',
      value: reading.current,
      threshold: device.current_max,
      timestamp: now,
      severity: reading.current > device.current_max * 1.2 ? 'critical' : 'warning',
    };
  }

  return null;
}
```

---

## 13. Installation & Setup

### Step 1: Install Dependencies

```bash
cd frontend  # atau root folder Next.js
npm install socket.io-client swr recharts date-fns
```

### Step 2: Setup Environment

```bash
# Copy .env.example ke .env.local
cp .env.example .env.local

# Edit .env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

### Step 3: Start Development

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

Frontend: http://localhost:3000
Backend: http://localhost:3001

---

## 14. Testing Integration

### Test 1: Manual Data Injection

```bash
# Inject test data ke backend
curl -X POST http://localhost:3001/api/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "DEV001",
    "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%S.000Z")'",
    "voltage": 220.5,
    "current": 15.2,
    "power": 3351.6,
    "frequency": 50.0,
    "status": "normal"
  }'
```

Cek dashboard - seharusnya data muncul real-time.

### Test 2: WebSocket Connection

Buka browser console di dashboard:
```javascript
// Check WebSocket connection
console.log('WS Connected:', window.io?.connected);
```

### Test 3: Simulate Device Offline

Stop sending data untuk 1 device, tunggu > 60 detik. Device card seharusnya show "offline" status.

---

## 15. Performance Optimization

### 15.1 Memoization

```typescript
// Memo expensive chart calculations
const chartData = useMemo(() => {
  return readings.map(/* transform */);
}, [readings]);
```

### 15.2 Debounce Real-time Updates

```typescript
// Buffer real-time updates sebelum re-render
const [buffer, setBuffer] = useState<Reading[]>([]);

useEffect(() => {
  const timer = setTimeout(() => {
    if (buffer.length > 0) {
      // Batch update
      setReadings(prev => [...prev, ...buffer]);
      setBuffer([]);
    }
  }, 1000);

  return () => clearTimeout(timer);
}, [buffer]);
```

### 15.3 Chart Data Downsampling

Untuk time range yang besar (> 1 hari), downsample data points:

```typescript
function downsample(data: Reading[], maxPoints: number): Reading[] {
  if (data.length <= maxPoints) return data;
  
  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, i) => i % step === 0);
}
```

---

## 16. Production Considerations

### 16.1 Error Boundaries

```typescript
// src/components/ErrorBoundary.tsx
'use client';

import { Component, ReactNode } from 'react';

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-2">
              Something went wrong
            </h2>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 16.2 Authentication (Optional)

Jika butuh user auth, tambahkan:

```typescript
// src/lib/api-client.ts
private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('auth_token');
  
  const response = await fetch(`${this.baseURL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options?.headers,
    },
  });
  
  // Handle 401 Unauthorized
  if (response.status === 401) {
    // Redirect to login
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }
  
  // ... rest
}
```

### 16.3 Build & Deploy

```bash
# Build production
npm run build

# Start production server
npm start

# Or deploy ke Vercel/Netlify (static export)
npm run build && npm run export
```

---

## 17. Troubleshooting

### Issue: WebSocket tidak connect

**Check:**
1. Backend running? `curl http://localhost:3001/health`
2. CORS config di backend `.env`: `WS_CORS_ORIGIN=http://localhost:3000`
3. Firewall blocking? Coba port lain

**Debug:**
```typescript
// Tambahkan debug logs
wsClient.socket.on('connect', () => console.log('WS Connected'));
wsClient.socket.on('connect_error', (err) => console.error('WS Error:', err));
```

### Issue: Data tidak update real-time

**Check:**
1. WebSocket connected? Lihat `ConnectionStatus` component
2. Subscribe ke device? Check browser console logs
3. Backend broadcasting? Check backend logs

### Issue: Chart performance lambat

**Solutions:**
1. Downsample data untuk time range besar
2. Pakai `recharts` dengan `isAnimationActive={false}`
3. Limit data points: max 500-1000 points per chart

---

## 18. Next Steps

- [ ] Implement frontend sesuai guide ini
- [ ] Test real-time connection
- [ ] Add more chart types (power, current, frequency)
- [ ] Implement alert notifications (toast/modal)
- [ ] Add export data functionality (CSV/Excel)
- [ ] Mobile responsive design
- [ ] Dark mode support
- [ ] User authentication (jika multi-user)
- [ ] PWA untuk mobile app experience

---

## Summary

**Frontend Stack:**
- Next.js 14 (App Router) + TypeScript
- Socket.io Client untuk real-time
- SWR untuk data fetching & caching
- Recharts untuk visualizations
- Tailwind CSS untuk styling

**Key Patterns:**
1. **RealtimeProvider** - Context untuk WebSocket global
2. **Custom Hooks** - Encapsulate API & realtime logic
3. **Merge Strategy** - Combine REST (initial load) + WebSocket (updates)
4. **Type Safety** - Shared types antara frontend/backend

**Data Flow:**
```
Device → Backend → Redis Pub/Sub → WebSocket → React Context → Components
         ↓
       MySQL → REST API → SWR Cache → Components
```

Semua pieces sudah tersedia. Tinggal implement components dan test integration end-to-end!
