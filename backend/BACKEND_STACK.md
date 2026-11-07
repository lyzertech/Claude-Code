# Backend Stack Guide - Electrical Parameter Monitoring System

## Overview

Backend application untuk menerima data dari electrical sensors, menyimpan ke MySQL, dan broadcast real-time updates ke dashboard frontend (Next.js) via WebSocket.

**Arsitektur:**
```
Electrical Devices/Sensors
         ↓ (HTTP POST/MQTT)
    Backend API (Node.js)
         ↓
    ┌────┴────┐
    ↓         ↓
  MySQL    Redis (cache + pub/sub)
    ↓         ↓
    └────┬────┘
         ↓
   WebSocket (Socket.io)
         ↓
   Next.js Dashboard (Frontend)
```

---

## 1. Tech Stack

### Core Stack (Recommended)

**Runtime & Framework:**
- **Node.js 20 LTS** - Runtime environment
- **TypeScript 5.x** - Type safety
- **Fastify 4.x** - Fast HTTP server (alternative: NestJS untuk struktur lebih besar)

**Database & Cache:**
- **MySQL 8.0+** - Main database (sudah ada di Laragon)
- **Redis 7.x** - Cache layer + pub/sub (install via Laragon)
- **Prisma 5.x** - Type-safe ORM (recommended)

**Real-time:**
- **Socket.io 4.x** - WebSocket server & client

**Utilities:**
- **Zod** - Runtime validation
- **node-cron** - Scheduled jobs
- **pino** - Structured logging
- **dotenv** - Environment variables

---

## 2. Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts          # MySQL connection
│   │   ├── redis.ts              # Redis client
│   │   └── env.ts                # Environment variables validation
│   │
│   ├── services/
│   │   ├── ingestion.service.ts  # Data ingestion dari devices
│   │   ├── storage.service.ts    # Write ke MySQL
│   │   ├── cache.service.ts      # Redis operations
│   │   ├── realtime.service.ts   # WebSocket broadcast
│   │   └── aggregation.service.ts # Rollup jobs
│   │
│   ├── controllers/
│   │   ├── readings.controller.ts    # GET historical data
│   │   ├── devices.controller.ts     # Device management
│   │   └── alerts.controller.ts      # Alert/threshold endpoints
│   │
│   ├── routes/
│   │   ├── api.routes.ts         # REST API routes
│   │   └── ingest.routes.ts      # Data ingestion endpoint
│   │
│   ├── models/
│   │   ├── reading.model.ts      # Reading type definitions
│   │   └── device.model.ts       # Device type definitions
│   │
│   ├── schemas/
│   │   ├── reading.schema.ts     # Zod validation schemas
│   │   └── device.schema.ts
│   │
│   ├── jobs/
│   │   ├── partition.job.ts      # Auto-create partitions
│   │   ├── rollup-1min.job.ts    # 1-minute aggregation
│   │   └── rollup-1hour.job.ts   # 1-hour aggregation
│   │
│   ├── utils/
│   │   ├── logger.ts             # Pino logger setup
│   │   └── error-handler.ts      # Global error handler
│   │
│   ├── websocket/
│   │   ├── server.ts             # Socket.io server setup
│   │   └── handlers.ts           # Socket event handlers
│   │
│   └── main.ts                   # Application entry point
│
├── prisma/
│   ├── schema.prisma             # Prisma schema
│   └── migrations/               # Database migrations (optional)
│
├── tests/
│   ├── integration/
│   └── unit/
│
├── .env.example
├── .env
├── package.json
├── tsconfig.json
├── README.md
└── DATABASE_GUIDE.md             # Reference database guide
```

---

## 3. Environment Configuration

### .env.example

```env
# Server
NODE_ENV=development
PORT=3001
HOST=0.0.0.0

# MySQL (Laragon default)
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_NAME=electrical_monitoring
DATABASE_USER=root
DATABASE_PASSWORD=
DATABASE_POOL_MIN=5
DATABASE_POOL_MAX=20

# Redis (Laragon)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# WebSocket
WS_CORS_ORIGIN=http://localhost:3000
WS_PATH=/socket.io

# Logging
LOG_LEVEL=info

# Data Ingestion
BUFFER_SIZE=100              # Buffer readings before batch insert
BUFFER_TIMEOUT_MS=5000       # Flush buffer setiap 5 detik
MAX_READING_AGE_SECONDS=60   # Reject readings older than 60s

# Alert Thresholds (default, bisa override per device)
DEFAULT_VOLTAGE_MIN=200.0
DEFAULT_VOLTAGE_MAX=240.0
DEFAULT_CURRENT_MAX=100.0

# Jobs Schedule (cron expressions)
JOB_PARTITION_SCHEDULE="0 0 * * *"        # Daily at midnight
JOB_ROLLUP_1MIN_SCHEDULE="* * * * *"      # Every minute
JOB_ROLLUP_1HOUR_SCHEDULE="5 * * * *"     # Every hour at :05
```

---

## 4. Core Services Implementation

### 4.1 Ingestion Service

**Tugas:** Terima data dari devices, validasi, buffer, dan queue untuk insert ke MySQL.

```typescript
// src/services/ingestion.service.ts
import { z } from 'zod';
import { cacheService } from './cache.service';
import { storageService } from './storage.service';
import { realtimeService } from './realtime.service';
import { logger } from '../utils/logger';

// Validation schema
const ReadingSchema = z.object({
  device_id: z.string().min(1).max(50),
  timestamp: z.string().datetime().or(z.date()),
  voltage: z.number().min(0).max(1000),
  current: z.number().min(0).max(1000),
  power: z.number().min(0),
  frequency: z.number().min(0).max(100).optional(),
  power_factor: z.number().min(0).max(1).optional(),
  energy_kwh: z.number().min(0).optional(),
  status: z.enum(['normal', 'warning', 'critical', 'offline']).default('normal')
});

type Reading = z.infer<typeof ReadingSchema>;

class IngestionService {
  private buffers: Map<string, Reading[]> = new Map();
  private bufferTimeout: NodeJS.Timeout | null = null;

  async ingestReading(rawData: unknown): Promise<void> {
    // 1. Validate
    const reading = ReadingSchema.parse(rawData);
    
    // 2. Check timestamp freshness
    const now = Date.now();
    const timestamp = new Date(reading.timestamp).getTime();
    const maxAge = Number(process.env.MAX_READING_AGE_SECONDS) * 1000 || 60000;
    
    if (now - timestamp > maxAge) {
      logger.warn({ reading }, 'Reading too old, rejected');
      throw new Error('Reading timestamp too old');
    }

    // 3. Cache latest value (untuk dashboard)
    await cacheService.setLatestReading(reading.device_id, reading);

    // 4. Buffer untuk batch insert
    this.addToBuffer(reading);

    // 5. Broadcast real-time (via Redis pub/sub)
    await cacheService.publishReading(reading);
    
    logger.debug({ device_id: reading.device_id }, 'Reading ingested');
  }

  private addToBuffer(reading: Reading): void {
    const { device_id } = reading;
    
    if (!this.buffers.has(device_id)) {
      this.buffers.set(device_id, []);
    }
    
    this.buffers.get(device_id)!.push(reading);

    // Check if buffer size threshold reached
    const bufferSize = Number(process.env.BUFFER_SIZE) || 100;
    const totalBuffered = Array.from(this.buffers.values())
      .reduce((sum, arr) => sum + arr.length, 0);

    if (totalBuffered >= bufferSize) {
      this.flushBuffers();
    } else {
      // Schedule flush timeout
      this.scheduleFlush();
    }
  }

  private scheduleFlush(): void {
    if (this.bufferTimeout) return;

    const timeout = Number(process.env.BUFFER_TIMEOUT_MS) || 5000;
    this.bufferTimeout = setTimeout(() => {
      this.flushBuffers();
    }, timeout);
  }

  private async flushBuffers(): Promise<void> {
    if (this.bufferTimeout) {
      clearTimeout(this.bufferTimeout);
      this.bufferTimeout = null;
    }

    const allReadings: Reading[] = [];
    this.buffers.forEach(readings => allReadings.push(...readings));

    if (allReadings.length === 0) return;

    // Clear buffers first
    this.buffers.clear();

    // Batch insert ke MySQL
    try {
      await storageService.bulkInsertReadings(allReadings);
      logger.info({ count: allReadings.length }, 'Flushed readings to database');
    } catch (error) {
      logger.error({ error, count: allReadings.length }, 'Failed to flush readings');
      // TODO: Implement retry logic atau dead letter queue
    }
  }

  // Graceful shutdown: flush remaining buffers
  async shutdown(): Promise<void> {
    logger.info('Flushing remaining buffers before shutdown...');
    await this.flushBuffers();
  }
}

export const ingestionService = new IngestionService();
```

### 4.2 Storage Service

**Tugas:** Write data ke MySQL (menggunakan Prisma).

```typescript
// src/services/storage.service.ts
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient({
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'stdout' },
  ],
});

// Log slow queries
prisma.$on('query', (e) => {
  if (e.duration > 1000) {
    logger.warn({ query: e.query, duration: e.duration }, 'Slow query detected');
  }
});

class StorageService {
  async bulkInsertReadings(readings: any[]): Promise<void> {
    await prisma.electrical_readings.createMany({
      data: readings.map(r => ({
        device_id: r.device_id,
        timestamp: new Date(r.timestamp),
        voltage: r.voltage,
        current: r.current,
        power: r.power,
        frequency: r.frequency,
        power_factor: r.power_factor,
        energy_kwh: r.energy_kwh,
        status: r.status,
      })),
      skipDuplicates: true,
    });
  }

  async getReadings(params: {
    device_id?: string;
    start: Date;
    end: Date;
    limit?: number;
  }) {
    return prisma.electrical_readings.findMany({
      where: {
        device_id: params.device_id,
        timestamp: {
          gte: params.start,
          lt: params.end,
        },
      },
      orderBy: { timestamp: 'asc' },
      take: params.limit || 1000,
    });
  }

  async getLatestReadings(device_ids?: string[]) {
    // Jika device_ids tidak specified, get semua active devices
    const devices = await prisma.devices.findMany({
      where: device_ids ? { device_id: { in: device_ids } } : { is_active: true },
    });

    const results = await Promise.all(
      devices.map(async (device) => {
        const latest = await prisma.electrical_readings.findFirst({
          where: { device_id: device.device_id },
          orderBy: { timestamp: 'desc' },
        });
        return { ...device, latest_reading: latest };
      })
    );

    return results;
  }

  async getDevices() {
    return prisma.devices.findMany({
      where: { is_active: true },
      orderBy: { device_name: 'asc' },
    });
  }

  async disconnect() {
    await prisma.$disconnect();
  }
}

export const storageService = new StorageService();
```

### 4.3 Cache Service (Redis)

**Tugas:** Cache latest readings, pub/sub untuk real-time broadcast.

```typescript
// src/services/cache.service.ts
import Redis from 'ioredis';
import { logger } from '../utils/logger';

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: Number(process.env.REDIS_DB) || 0,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

redis.on('connect', () => logger.info('Redis connected'));
redis.on('error', (err) => logger.error({ err }, 'Redis error'));

class CacheService {
  // Store latest reading per device
  async setLatestReading(device_id: string, reading: any): Promise<void> {
    const key = `device:${device_id}:latest`;
    const ttl = 60; // expire dalam 60 detik (safety)
    
    await redis.setex(key, ttl, JSON.stringify(reading));
  }

  async getLatestReading(device_id: string): Promise<any | null> {
    const key = `device:${device_id}:latest`;
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  // Pub/Sub untuk broadcast ke WebSocket clients
  async publishReading(reading: any): Promise<void> {
    await redis.publish('readings:new', JSON.stringify(reading));
  }

  // Subscribe to readings (untuk WebSocket service)
  subscribeToReadings(callback: (reading: any) => void): Redis {
    const subscriber = redis.duplicate();
    
    subscriber.subscribe('readings:new', (err) => {
      if (err) {
        logger.error({ err }, 'Failed to subscribe to readings:new');
      } else {
        logger.info('Subscribed to readings:new channel');
      }
    });

    subscriber.on('message', (channel, message) => {
      if (channel === 'readings:new') {
        try {
          const reading = JSON.parse(message);
          callback(reading);
        } catch (err) {
          logger.error({ err, message }, 'Failed to parse reading message');
        }
      }
    });

    return subscriber;
  }

  async disconnect() {
    await redis.quit();
  }
}

export const cacheService = new CacheService();
```

### 4.4 Realtime Service (WebSocket)

**Tugas:** Broadcast readings ke connected clients via Socket.io.

```typescript
// src/services/realtime.service.ts
import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { cacheService } from './cache.service';
import { logger } from '../utils/logger';

class RealtimeService {
  private io: SocketIOServer | null = null;
  private redisSubscriber: any = null;

  initialize(httpServer: HTTPServer): void {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.WS_CORS_ORIGIN || 'http://localhost:3000',
        methods: ['GET', 'POST'],
      },
      path: process.env.WS_PATH || '/socket.io',
    });

    this.setupEventHandlers();
    this.subscribeToRedis();
    
    logger.info('WebSocket server initialized');
  }

  private setupEventHandlers(): void {
    if (!this.io) return;

    this.io.on('connection', (socket) => {
      logger.info({ socketId: socket.id }, 'Client connected');

      // Client bisa subscribe ke specific devices
      socket.on('subscribe:devices', (deviceIds: string[]) => {
        deviceIds.forEach(id => {
          socket.join(`device:${id}`);
        });
        logger.debug({ socketId: socket.id, deviceIds }, 'Client subscribed to devices');
      });

      socket.on('unsubscribe:devices', (deviceIds: string[]) => {
        deviceIds.forEach(id => {
          socket.leave(`device:${id}`);
        });
        logger.debug({ socketId: socket.id, deviceIds }, 'Client unsubscribed from devices');
      });

      socket.on('disconnect', () => {
        logger.info({ socketId: socket.id }, 'Client disconnected');
      });
    });
  }

  private subscribeToRedis(): void {
    // Subscribe to Redis pub/sub channel
    this.redisSubscriber = cacheService.subscribeToReadings((reading) => {
      this.broadcastReading(reading);
    });
  }

  private broadcastReading(reading: any): void {
    if (!this.io) return;

    // Broadcast ke semua clients yang subscribe ke device ini
    this.io.to(`device:${reading.device_id}`).emit('reading:new', reading);

    // Broadcast ke "all" room (jika ada dashboard yang tampilkan semua)
    this.io.to('all').emit('reading:new', reading);
  }

  async shutdown(): Promise<void> {
    if (this.redisSubscriber) {
      await this.redisSubscriber.quit();
    }
    if (this.io) {
      this.io.close();
    }
    logger.info('WebSocket server shut down');
  }
}

export const realtimeService = new RealtimeService();
```

---

## 5. REST API Endpoints

### 5.1 Ingestion Endpoint

```typescript
// src/routes/ingest.routes.ts
import { FastifyInstance } from 'fastify';
import { ingestionService } from '../services/ingestion.service';
import { logger } from '../utils/logger';

export async function ingestRoutes(fastify: FastifyInstance) {
  // POST /api/ingest - Terima data dari devices
  fastify.post('/api/ingest', async (request, reply) => {
    try {
      await ingestionService.ingestReading(request.body);
      return { success: true };
    } catch (error: any) {
      logger.error({ error, body: request.body }, 'Ingestion failed');
      return reply.status(400).send({
        success: false,
        error: error.message,
      });
    }
  });

  // POST /api/ingest/batch - Batch ingestion
  fastify.post('/api/ingest/batch', async (request, reply) => {
    const readings = request.body as any[];
    
    if (!Array.isArray(readings)) {
      return reply.status(400).send({ error: 'Expected array of readings' });
    }

    const results = await Promise.allSettled(
      readings.map(r => ingestionService.ingestReading(r))
    );

    const succeeded = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    return {
      success: true,
      succeeded,
      failed,
      total: readings.length,
    };
  });
}
```

### 5.2 Readings API

```typescript
// src/routes/api.routes.ts
import { FastifyInstance } from 'fastify';
import { storageService } from '../services/storage.service';
import { cacheService } from '../services/cache.service';

export async function apiRoutes(fastify: FastifyInstance) {
  // GET /api/devices - Get all devices
  fastify.get('/api/devices', async () => {
    return storageService.getDevices();
  });

  // GET /api/devices/latest - Get latest readings for all devices
  fastify.get('/api/devices/latest', async () => {
    return storageService.getLatestReadings();
  });

  // GET /api/devices/:device_id/latest - Get latest reading untuk 1 device
  fastify.get<{ Params: { device_id: string } }>(
    '/api/devices/:device_id/latest',
    async (request) => {
      const { device_id } = request.params;
      
      // Try cache first
      let reading = await cacheService.getLatestReading(device_id);
      
      if (!reading) {
        // Fallback ke database
        const readings = await storageService.getLatestReadings([device_id]);
        reading = readings[0]?.latest_reading;
      }
      
      return reading || null;
    }
  );

  // GET /api/readings - Get time series data
  fastify.get<{
    Querystring: {
      device_id?: string;
      start: string;
      end: string;
      limit?: string;
    };
  }>('/api/readings', async (request, reply) => {
    const { device_id, start, end, limit } = request.query;

    if (!start || !end) {
      return reply.status(400).send({ error: 'start and end are required' });
    }

    const readings = await storageService.getReadings({
      device_id,
      start: new Date(start),
      end: new Date(end),
      limit: limit ? Number(limit) : undefined,
    });

    return readings;
  });
}
```

---

## 6. Scheduled Jobs

### 6.1 Partition Job

```typescript
// src/jobs/partition.job.ts
import cron from 'node-cron';
import { storageService } from '../services/storage.service';
import { logger } from '../utils/logger';

export function startPartitionJob() {
  const schedule = process.env.JOB_PARTITION_SCHEDULE || '0 0 * * *';
  
  cron.schedule(schedule, async () => {
    logger.info('Running partition creation job');
    
    try {
      // Call stored procedure
      await storageService.prisma.$executeRawUnsafe(
        'CALL create_future_partitions()'
      );
      logger.info('Partition creation job completed');
    } catch (error) {
      logger.error({ error }, 'Partition creation job failed');
    }
  });
  
  logger.info({ schedule }, 'Partition job scheduled');
}
```

### 6.2 Rollup Jobs

```typescript
// src/jobs/rollup-1min.job.ts
import cron from 'node-cron';
import { storageService } from '../services/storage.service';
import { logger } from '../utils/logger';

export function startRollup1MinJob() {
  const schedule = process.env.JOB_ROLLUP_1MIN_SCHEDULE || '* * * * *';
  
  cron.schedule(schedule, async () => {
    logger.debug('Running 1-minute rollup job');
    
    try {
      // Execute aggregation query (lihat DATABASE_GUIDE.md section 8)
      await storageService.prisma.$executeRaw`
        INSERT INTO electrical_readings_1min (...)
        SELECT ... FROM electrical_readings
        WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 2 MINUTE)
          AND timestamp < DATE_SUB(NOW(), INTERVAL 1 MINUTE)
        GROUP BY ...
        ON DUPLICATE KEY UPDATE ...
      `;
      
      logger.debug('1-minute rollup completed');
    } catch (error) {
      logger.error({ error }, '1-minute rollup failed');
    }
  });
  
  logger.info({ schedule }, '1-minute rollup job scheduled');
}
```

---

## 7. Main Application

```typescript
// src/main.ts
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { createServer } from 'http';
import { realtimeService } from './services/realtime.service';
import { storageService } from './services/storage.service';
import { cacheService } from './services/cache.service';
import { ingestionService } from './services/ingestion.service';
import { ingestRoutes } from './routes/ingest.routes';
import { apiRoutes } from './routes/api.routes';
import { startPartitionJob } from './jobs/partition.job';
import { startRollup1MinJob } from './jobs/rollup-1min.job';
import { logger } from './utils/logger';

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '0.0.0.0';

async function start() {
  // Create Fastify instance
  const fastify = Fastify({
    logger: logger,
  });

  // Register CORS
  await fastify.register(cors, {
    origin: process.env.WS_CORS_ORIGIN || 'http://localhost:3000',
  });

  // Register routes
  await fastify.register(ingestRoutes);
  await fastify.register(apiRoutes);

  // Health check
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Create HTTP server (untuk Socket.io)
  const httpServer = createServer(fastify.server);

  // Initialize WebSocket
  realtimeService.initialize(httpServer);

  // Start scheduled jobs
  startPartitionJob();
  startRollup1MinJob();

  // Start server
  await fastify.listen({ port: PORT, host: HOST });
  
  logger.info(`Server listening on ${HOST}:${PORT}`);
  logger.info(`WebSocket available at ws://${HOST}:${PORT}/socket.io`);

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully...`);
    
    await ingestionService.shutdown(); // Flush buffers
    await realtimeService.shutdown();
    await storageService.disconnect();
    await cacheService.disconnect();
    await fastify.close();
    
    logger.info('Shutdown complete');
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
```

---

## 8. Prisma Schema

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model electrical_readings {
  id            BigInt   @id @default(autoincrement()) @db.UnsignedBigInt
  device_id     String   @db.VarChar(50)
  timestamp     DateTime @db.DateTime(3)
  voltage       Decimal  @db.Decimal(10, 3)
  current       Decimal  @db.Decimal(10, 3)
  power         Decimal  @db.Decimal(12, 3)
  frequency     Decimal? @db.Decimal(6, 3)
  power_factor  Decimal? @db.Decimal(4, 3)
  energy_kwh    Decimal? @db.Decimal(15, 3)
  status        Status   @default(normal)
  created_at    DateTime @default(now()) @db.Timestamp(0)

  @@index([device_id, timestamp(sort: Desc)], map: "idx_device_time")
  @@index([timestamp, device_id], map: "idx_time_device")
  @@index([status, timestamp], map: "idx_status")
}

model devices {
  id           Int       @id @default(autoincrement()) @db.UnsignedInt
  device_id    String    @unique @db.VarChar(50)
  device_name  String    @db.VarChar(100)
  location     String?   @db.VarChar(200)
  device_type  DeviceType @default(meter)
  voltage_min  Decimal   @default(200.0) @db.Decimal(10, 3)
  voltage_max  Decimal   @default(240.0) @db.Decimal(10, 3)
  current_max  Decimal   @default(100.0) @db.Decimal(10, 3)
  is_active    Boolean   @default(true)
  last_seen_at DateTime? @db.DateTime(0)
  created_at   DateTime  @default(now()) @db.Timestamp(0)
  updated_at   DateTime  @default(now()) @updatedAt @db.Timestamp(0)

  @@index([is_active, last_seen_at], map: "idx_active")
}

enum Status {
  normal
  warning
  critical
  offline
}

enum DeviceType {
  meter
  sensor
  gateway
}
```

**Generate Prisma Client:**
```bash
npx prisma generate
```

---

## 9. Package.json

```json
{
  "name": "electrical-monitoring-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/main.ts",
    "build": "tsc",
    "start": "node dist/main.js",
    "prisma:generate": "prisma generate",
    "prisma:push": "prisma db push",
    "test": "vitest"
  },
  "dependencies": {
    "@fastify/cors": "^9.0.1",
    "@prisma/client": "^5.9.0",
    "dotenv": "^16.4.1",
    "fastify": "^4.26.0",
    "ioredis": "^5.3.2",
    "node-cron": "^3.0.3",
    "pino": "^8.17.2",
    "pino-pretty": "^10.3.1",
    "socket.io": "^4.6.1",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/node": "^20.11.5",
    "@types/node-cron": "^3.0.11",
    "prisma": "^5.9.0",
    "tsx": "^4.7.0",
    "typescript": "^5.3.3",
    "vitest": "^1.2.1"
  }
}
```

---

## 10. Installation & Setup

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Setup Environment

```bash
cp .env.example .env
# Edit .env dengan config Laragon MySQL & Redis
```

### Step 3: Setup Database

```bash
# Jalankan SQL scripts dari DATABASE_GUIDE.md
# Via MySQL Workbench atau command line:

mysql -u root -p electrical_monitoring < sql/01_create_database.sql
mysql -u root -p electrical_monitoring < sql/02_create_tables.sql
mysql -u root -p electrical_monitoring < sql/03_create_procedures.sql
```

### Step 4: Generate Prisma Client

```bash
npm run prisma:generate
```

### Step 5: Start Development Server

```bash
npm run dev
```

Server akan running di `http://localhost:3001`

---

## 11. Testing

### Manual Testing dengan curl

**1. Test Health Check:**
```bash
curl http://localhost:3001/health
```

**2. Test Ingest Endpoint:**
```bash
curl -X POST http://localhost:3001/api/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "DEV001",
    "timestamp": "2026-11-08T10:30:00.000Z",
    "voltage": 220.5,
    "current": 15.2,
    "power": 3351.6,
    "frequency": 50.0,
    "power_factor": 0.95,
    "status": "normal"
  }'
```

**3. Test Get Latest:**
```bash
curl http://localhost:3001/api/devices/DEV001/latest
```

**4. Test Get Time Series:**
```bash
curl "http://localhost:3001/api/readings?device_id=DEV001&start=2026-11-08T00:00:00Z&end=2026-11-08T23:59:59Z"
```

### WebSocket Testing (Frontend)

```typescript
// Next.js component example
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export function RealtimeDashboard() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [latestReading, setLatestReading] = useState<any>(null);

  useEffect(() => {
    const socketInstance = io('http://localhost:3001', {
      path: '/socket.io',
    });

    socketInstance.on('connect', () => {
      console.log('WebSocket connected');
      
      // Subscribe ke device tertentu
      socketInstance.emit('subscribe:devices', ['DEV001', 'DEV002']);
    });

    socketInstance.on('reading:new', (reading) => {
      console.log('New reading:', reading);
      setLatestReading(reading);
    });

    socketInstance.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return (
    <div>
      <h2>Real-time Readings</h2>
      {latestReading && (
        <div>
          <p>Device: {latestReading.device_id}</p>
          <p>Voltage: {latestReading.voltage}V</p>
          <p>Current: {latestReading.current}A</p>
          <p>Power: {latestReading.power}W</p>
        </div>
      )}
    </div>
  );
}
```

---

## 12. Production Considerations

### 12.1 Security

**API Authentication:**
```typescript
// src/middleware/auth.middleware.ts
import { FastifyRequest, FastifyReply } from 'fastify';

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const apiKey = request.headers['x-api-key'];
  
  if (!apiKey || apiKey !== process.env.API_KEY) {
    return reply.status(401).send({ error: 'Unauthorized' });
  }
}

// Apply to routes
fastify.addHook('preHandler', authenticate);
```

**Rate Limiting:**
```bash
npm install @fastify/rate-limit
```

```typescript
import rateLimit from '@fastify/rate-limit';

await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});
```

### 12.2 Monitoring

**Prometheus Metrics:**
```bash
npm install prom-client
```

**Health Checks:**
- Database connectivity
- Redis connectivity
- Disk space
- Memory usage

### 12.3 Deployment

**Via PM2 (Process Manager):**
```bash
npm install -g pm2

# Start
pm2 start dist/main.js --name electrical-backend

# Monitor
pm2 monit

# Logs
pm2 logs electrical-backend
```

**Docker (Optional):**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["node", "dist/main.js"]
```

---

## 13. Performance Optimization

### 13.1 Database Connection Pooling

```typescript
// src/config/database.ts
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: `mysql://${user}:${pass}@${host}:${port}/${db}?connection_limit=20`,
    },
  },
});
```

### 13.2 Redis Clustering (Jika scale up)

```typescript
import { Cluster } from 'ioredis';

const redis = new Cluster([
  { host: 'redis1', port: 6379 },
  { host: 'redis2', port: 6379 },
]);
```

### 13.3 Horizontal Scaling

Untuk handle lebih banyak users/devices:
- Load balancer (Nginx) di depan multiple backend instances
- Redis untuk shared session/cache
- Socket.io dengan Redis adapter (untuk broadcast cross-instances)

```typescript
import { createAdapter } from '@socket.io/redis-adapter';

const pubClient = new Redis();
const subClient = pubClient.duplicate();

io.adapter(createAdapter(pubClient, subClient));
```

---

## 14. Troubleshooting

### Issue: WebSocket tidak connect

**Check:**
- CORS origin di `.env`
- Firewall/antivirus blocking port
- Frontend Socket.io client version match dengan server

### Issue: Data tidak muncul di dashboard

**Check:**
1. Backend receiving data? → Check logs
2. Redis pub/sub working? → `redis-cli MONITOR`
3. WebSocket broadcast? → Check browser console
4. MySQL insert success? → Query database

### Issue: High memory usage

**Possible causes:**
- Buffer size terlalu besar
- Batch insert interval terlalu lama
- Connection pool leaks

**Solution:**
- Adjust `BUFFER_SIZE` dan `BUFFER_TIMEOUT_MS`
- Monitor with `process.memoryUsage()`

---

## 15. Next Steps

- [ ] Complete backend implementation
- [ ] Setup Redis di Laragon
- [ ] Test data ingestion
- [ ] Integrate dengan Next.js frontend
- [ ] Setup alerting logic (threshold violations)
- [ ] Implement user authentication (jika multi-user)
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Setup monitoring (Prometheus + Grafana)

**Frontend Integration Guide:** Lihat `FRONTEND_INTEGRATION.md` (create next)

---

## Summary

Stack yang direkomendasikan:
- **Backend:** Node.js + TypeScript + Fastify
- **Database:** MySQL (sudah ada) dengan partitioning
- **Cache:** Redis untuk latest values + pub/sub
- **Real-time:** Socket.io untuk WebSocket
- **ORM:** Prisma (type-safe, modern)

**Arsitektur ini cocok untuk:**
- 3-4 concurrent users ✅
- 10 detik data interval ✅
- Real-time monitoring ✅
- Historical data queries ✅
- Scalable jika perlu di masa depan ✅

Semuanya bisa running di Laragon untuk development!
