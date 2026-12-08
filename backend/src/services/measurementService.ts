import { prisma } from '../utils/prisma.js';
import crypto from 'crypto';

export type MeasurementType = 'current' | 'ln_voltage' | 'll_voltage' | 'active_power' | 'energy' | 'frequency';

const TYPE_COLUMN_MAPPING: Record<MeasurementType, string[]> = {
  current: ['I1', 'I2', 'I3', 'Iavg_A', 'In'],
  ln_voltage: ['V1', 'V2', 'V3', 'Vnavg_V'],
  ll_voltage: ['V1', 'V2', 'V3', 'Vlavg_V'],
  active_power: ['P1', 'P2', 'P3', 'Psum_kW'],
  energy: ['EP_TOTAL_kWh'],
  frequency: ['Freq_Hz'],
};

// Escape function for MySQL identifiers
function escapeIdentifier(id: string): string {
  return `\`${id.replace(/`/g, '``')}\``;
}

export interface MeasurementRequest {
  device_names: string[];
  types: MeasurementType[];
  start_time: string;
  end_time: string;
  interval?: string;
}

const CACHE_DURATION_MINUTES = 10;

export class MeasurementService {
  private generateCacheKey(body: MeasurementRequest): string {
    const normalized = {
      device_names: body.device_names.sort(),
      types: body.types,
      end_time: body.end_time,
      interval: body.interval || '15m',
      start_time: body.start_time,
    };
    return crypto.createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
  }

  private getBucketExpression(interval: string | undefined): string {
    const minutes = parseInt(interval?.replace(/[^\d]/g, '') || '15');

    if (minutes % 60 === 0) {
      // Hourly: e.g., '1h', '60m'
      const hours = minutes / 60;
      return `DATE_FORMAT(Timestamp, '%Y-%m-%d %H:00:00') as timestamp_bucket`;
    }
    if (minutes % 30 === 0) {
      // 30-minute intervals
      return `DATE_FORMAT(Timestamp, CONCAT('%Y-%m-%d %H:', LPAD(FLOOR(MINUTE(Timestamp) / 30) * 30, 2, '0'), ':00:00')) as timestamp_bucket`;
    }
    // Default: 10, 15, 5 minute intervals
    const roundedMinute = Math.round(minutes / 5) * 5;
    return `DATE_FORMAT(Timestamp, CONCAT('%Y-%m-%d %H:', LPAD(FLOOR(MINUTE(Timestamp) / ${roundedMinute}) * ${roundedMinute}, 2, '0'), ':00:00')) as timestamp_bucket`;
  }

  async getMeasurements(request: MeasurementRequest): Promise<any> {
    const cacheKey = this.generateCacheKey(request);

    const cached = await prisma.measurement_cache.findUnique({
      where: { cache_key: cacheKey },
    });

    if (cached && new Date(cached.expires_at) > new Date()) {
      return {
        fromCache: true,
        data: cached.response_body as any,
      };
    }

    const columns: string[] = [];

    request.types.forEach((type) => {
      TYPE_COLUMN_MAPPING[type].forEach((col) => {
        columns.push(escapeIdentifier(col));
      });
    });

    if (columns.length === 0) {
      throw new Error('No valid measurement types specified');
    }

    // Convert ISO datetime string (YYYY-MM-DDTHH:mm) to MySQL datetime string (YYYY-MM-DD HH:mm:ss)
    // This ensures local time interpretation by MySQL (no timezone conversion)
    const startTimeStr = request.start_time.replace('T', ' ')
    const endTimeStr = request.end_time.replace('T', ' ')

    console.log('[Backend Debug] SQL startTime:', startTimeStr)
    console.log('[Backend Debug] SQL endTime:', endTimeStr)

    const escapedColumns = columns.join(', ');
    const escapedDevices = request.device_names.map(d => `'${d}'`).join(', ');

    // Group measurements by interval - get exact timestamps at interval boundaries
    const columnsClean = columns.join(', ');
    const minutes = parseInt(request.interval?.replace(/[^\d]/g, '') || '15');

    const query = `
      SELECT
        device_name,
        Timestamp,
        ${columnsClean}
      FROM \`monitoring_data\`
      WHERE device_name IN (${escapedDevices})
        AND Timestamp >= '${startTimeStr}'
        AND Timestamp < '${endTimeStr}'
      ORDER BY device_name, Timestamp
    `;

    const rawData = await prisma.$queryRawUnsafe(query);

    const response = this.formatResponse(rawData as any[], request.types);

    await prisma.measurement_cache.upsert({
      where: { cache_key: cacheKey },
      update: {
        request_body: JSON.parse(JSON.stringify(request)) as any,
        response_body: response as any,
        expires_at: new Date(Date.now() + CACHE_DURATION_MINUTES * 60 * 1000),
      },
      create: {
        cache_key: cacheKey,
        request_body: JSON.parse(JSON.stringify(request)) as any,
        response_body: response as any,
        expires_at: new Date(Date.now() + CACHE_DURATION_MINUTES * 60 * 1000),
      },
    });

    return {
      fromCache: false,
      data: response,
    };
  }

  private formatResponse(rawData: any[], types: MeasurementType[]): any {
    const devicesMap = new Map<string, any>();

    rawData.forEach((row) => {
      const deviceName = row.device_name;

      if (!devicesMap.has(deviceName)) {
        devicesMap.set(deviceName, {
          device_name: deviceName,
          measurements: [],
        });
      }

      // Format timestamp to local format (YYYY-MM-DD HH:mm:ss) instead of ISO with Z
      const timestampIso = row.Timestamp instanceof Date
        ? row.Timestamp.toISOString().replace('T', ' ').replace('Z', '')
        : row.Timestamp;

      const measurement: any = { timestamp: timestampIso };

      types.forEach((type) => {
        measurement[type] = {};
        TYPE_COLUMN_MAPPING[type].forEach((col) => {
          measurement[type][col] = row[col] ?? null;
        });
      });

      devicesMap.get(deviceName).measurements.push(measurement);
    });

    return {
      devices: Array.from(devicesMap.values()),
    };
  }
}

export const measurementService = new MeasurementService();