// Shared types for analysis page

export interface TreeNode {
  id: string;
  name: string;
  type: 'facility' | 'device';
  children?: TreeNode[];
  deviceId?: string;
}

export interface ChartData {
  timestamps: string[];
  values: number[];
}

export interface ThreePhaseChartData {
  timestamps: string[];
  phase1: number[];
  phase2: number[];
  phase3: number[];
  system?: number[]; // System average or total
}

export interface VoltageChartData {
  timestamps: string[];
  lineToLine: {
    L1L2: number[];
    L2L3: number[];
    L3L1: number[];
    avg: number[]; // System average for L-L
  };
  lineToNeutral: {
    L1N: number[];
    L2N: number[];
    L3N: number[];
    avg: number[]; // System average for L-N
  };
}

export interface RealtimeData {
  voltageLN: { avg: number; phase1: number; phase2: number; phase3: number };
  voltageLL: { avg: number; phase1: number; phase2: number; phase3: number };
  current: { avg: number; phase1: number; phase2: number; phase3: number };
  power: { avg: number; phase1: number; phase2: number; phase3: number };
  frequency: number;
  powerFactor: { avg: number; phase1: number; phase2: number; phase3: number };
  status: 'normal' | 'warning';
}