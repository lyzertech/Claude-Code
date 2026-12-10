import { prisma } from '../utils/prisma.js';
import crypto from 'crypto';
const TYPE_COLUMN_MAPPING = {
    current: ['I1', 'I2', 'I3', 'Iavg_A', 'In'],
    ln_voltage: ['V1', 'V2', 'V3', 'Vnavg_V'],
    ll_voltage: ['V1', 'V2', 'V3', 'Vlavg_V'],
    active_power: ['P1', 'P2', 'P3', 'Psum_kW'],
    energy: ['EP_TOTAL_kWh'],
    frequency: ['Freq_Hz'],
};
function escapeIdentifier(id) {
    return `\`${id.replace(/`/g, '``')}\``;
}
const CACHE_DURATION_MINUTES = 10;
export class MeasurementService {
    generateCacheKey(body) {
        const normalized = {
            device_names: body.device_names.sort(),
            types: body.types,
            end_time: body.end_time,
            interval: body.interval || '15m',
            start_time: body.start_time,
        };
        return crypto.createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
    }
    async getMeasurements(request) {
        const cacheKey = this.generateCacheKey(request);
        const cached = await prisma.measurement_cache.findUnique({
            where: { cache_key: cacheKey },
        });
        if (cached && new Date(cached.expires_at) > new Date()) {
            return {
                fromCache: true,
                data: cached.response_body,
            };
        }
        const columns = [];
        request.types.forEach((type) => {
            TYPE_COLUMN_MAPPING[type].forEach((col) => {
                columns.push(escapeIdentifier(col));
            });
        });
        if (columns.length === 0) {
            throw new Error('No valid measurement types specified');
        }
        const startTimeStr = request.start_time.replace('T', ' ');
        const endTimeStr = request.end_time.replace('T', ' ');
        console.log('[Backend Debug] SQL startTime:', startTimeStr);
        console.log('[Backend Debug] SQL endTime:', endTimeStr);
        const escapedDevices = request.device_names.map(d => `'${d}'`).join(', ');
        const columnsClean = columns.join(', ');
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
        const response = this.formatResponse(rawData, request.types);
        await prisma.measurement_cache.upsert({
            where: { cache_key: cacheKey },
            update: {
                request_body: JSON.parse(JSON.stringify(request)),
                response_body: response,
                expires_at: new Date(Date.now() + CACHE_DURATION_MINUTES * 60 * 1000),
            },
            create: {
                cache_key: cacheKey,
                request_body: JSON.parse(JSON.stringify(request)),
                response_body: response,
                expires_at: new Date(Date.now() + CACHE_DURATION_MINUTES * 60 * 1000),
            },
        });
        return {
            fromCache: false,
            data: response,
        };
    }
    formatResponse(rawData, types) {
        const devicesMap = new Map();
        rawData.forEach((row) => {
            const deviceName = row.device_name;
            if (!devicesMap.has(deviceName)) {
                devicesMap.set(deviceName, {
                    device_name: deviceName,
                    measurements: [],
                });
            }
            const timestampIso = row.Timestamp instanceof Date
                ? row.Timestamp.toISOString().replace('T', ' ').replace('Z', '')
                : row.Timestamp;
            const measurement = { timestamp: timestampIso };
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
//# sourceMappingURL=measurementService.js.map