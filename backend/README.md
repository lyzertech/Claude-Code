# Electrical Parameter Monitoring System - Backend

Real-time monitoring system untuk electrical parameters dengan update interval 10 detik per device. Built dengan Node.js, MySQL (partitioned), Redis, dan Socket.io untuk real-time WebSocket communication.

## 📋 Overview

System ini terdiri dari:
- **Backend API** - REST API untuk historical data + data ingestion
- **WebSocket Server** - Real-time broadcast ke frontend dashboard
- **MySQL Database** - Time-series data dengan partitioning strategy
- **Redis Cache** - Latest values caching + pub/sub messaging

**Arsitektur:**
```
Electrical Devices/Sensors
         ↓ (HTTP POST)
    Backend API (Node.js + Fastify)
         ↓
    ┌────┴────┐
    ↓         ↓
  MySQL    Redis (cache + pub/sub)
    ↓         ↓
    └────┬────┘
         ↓
   Socket.io (WebSocket)
         ↓
   Next.js Dashboard
```

## 📚 Documentation

Dokumentasi lengkap tersedia di:

1. **[DATABASE_GUIDE.md](./DATABASE_GUIDE.md)** - Setup database, tables, partitioning, queries, maintenance
2. **[BACKEND_STACK.md](./BACKEND_STACK.md)** - Backend application architecture, services, API endpoints
3. **[FRONTEND_INTEGRATION.md](./FRONTEND_INTEGRATION.md)** - Integrasi Next.js frontend dengan backend

## 🚀 Quick Start

### Prerequisites

Pastikan sudah terinstall:
- **Node.js 20 LTS** atau lebih baru
- **MySQL 8.0+** (via Laragon atau standalone)
- **Redis 7.x** (via Laragon atau standalone)
- **npm** atau **yarn**

### Setup Steps

**1. Database Setup**

```bash
# Jalankan MySQL di Laragon atau service

# Create database dan tables
mysql -u root -p < sql/01_create_database.sql
mysql -u root -p electrical_monitoring < sql/02_create_tables.sql
mysql -u root -p electrical_monitoring < sql/03_create_procedures.sql
mysql -u root -p electrical_monitoring < sql/04_seed_devices.sql

# Atau via MySQL Workbench, copy-paste SQL dari DATABASE_GUIDE.md
```

**2. Redis Setup**

```bash
# Via Laragon: Start Redis service
# Atau standalone: redis-server
```

**3. Backend Installation**

```bash
cd backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env dengan config MySQL & Redis
```

**4. Initialize Database**

```bash
# Generate Prisma client
npm run prisma:generate

# Create initial partitions
mysql -u root -p electrical_monitoring -e "CALL create_future_partitions();"
```

**5. Start Backend**

```bash
npm run dev
```

Backend akan running di `http://localhost:3001`

**6. Test Backend**

```bash
# Health check
curl http://localhost:3001/health

# Inject test data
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

# Get latest reading
curl http://localhost:3001/api/devices/DEV001/latest
```

## 📁 Project Structure

```
backend/
├── sql/                          # Database initialization scripts
│   ├── 01_create_database.sql
│   ├── 02_create_tables.sql
│   ├── 03_create_procedures.sql
│   └── 04_seed_devices.sql
│
├── src/
│   ├── config/                   # Configuration
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   └── env.ts
│   │
│   ├── services/                 # Business logic
│   │   ├── ingestion.service.ts  # Data ingestion & buffering
│   │   ├── storage.service.ts    # MySQL operations
│   │   ├── cache.service.ts      # Redis operations
│   │   ├── realtime.service.ts   # WebSocket broadcasting
│   │   └── aggregation.service.ts
│   │
│   ├── controllers/              # Request handlers
│   │   ├── readings.controller.ts
│   │   ├── devices.controller.ts
│   │   └── alerts.controller.ts
│   │
│   ├── routes/                   # API routes
│   │   ├── api.routes.ts
│   │   └── ingest.routes.ts
│   │
│   ├── models/                   # Type definitions
│   │   ├── reading.model.ts
│   │   └── device.model.ts
│   │
│   ├── schemas/                  # Validation schemas (Zod)
│   │   ├── reading.schema.ts
│   │   └── device.schema.ts
│   │
│   ├── jobs/                     # Scheduled jobs (cron)
│   │   ├── partition.job.ts
│   │   ├── rollup-1min.job.ts
│   │   └── rollup-1hour.job.ts
│   │
│   ├── utils/
│   │   ├── logger.ts
│   │   └── error-handler.ts
│   │
│   ├── websocket/
│   │   ├── server.ts
│   │   └── handlers.ts
│   │
│   └── main.ts                   # Entry point
│
├── prisma/
│   ├── schema.prisma             # Prisma schema
│   └── migrations/
│
├── tests/
│   ├── integration/
│   └── unit/
│
├── .env.example
├── .env
├── package.json
├── tsconfig.json
│
├── README.md                     # This file
├── DATABASE_GUIDE.md             # Database documentation
├── BACKEND_STACK.md              # Backend architecture
└── FRONTEND_INTEGRATION.md       # Frontend integration guide
```

## 🔌 API Endpoints

### Data Ingestion

```http
POST /api/ingest
Content-Type: application/json

{
  "device_id": "DEV001",
  "timestamp": "2026-11-08T10:30:00.000Z",
  "voltage": 220.5,
  "current": 15.2,
  "power": 3351.6,
  "frequency": 50.0,
  "power_factor": 0.95,
  "status": "normal"
}
```

### Device Management

```http
GET /api/devices                    # Get all devices
GET /api/devices/latest             # Get latest readings for all devices
GET /api/devices/:device_id/latest  # Get latest reading for specific device
```

### Historical Data

```http
GET /api/readings?device_id=DEV001&start=2026-11-08T00:00:00Z&end=2026-11-08T23:59:59Z&limit=1000
```

### Health Check

```http
GET /health
```

## 🔄 WebSocket Events

### Client → Server

```javascript
// Subscribe to specific devices
socket.emit('subscribe:devices', ['DEV001', 'DEV002']);

// Unsubscribe
socket.emit('unsubscribe:devices', ['DEV001']);
```

### Server → Client

```javascript
// New reading broadcast
socket.on('reading:new', (reading) => {
  console.log('New reading:', reading);
  // { device_id, timestamp, voltage, current, power, ... }
});
```

## ⚙️ Configuration

### Environment Variables (.env)

```env
# Server
NODE_ENV=development
PORT=3001
HOST=0.0.0.0

# MySQL (Laragon)
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_NAME=electrical_monitoring
DATABASE_USER=root
DATABASE_PASSWORD=
DATABASE_POOL_MIN=5
DATABASE_POOL_MAX=20

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# WebSocket
WS_CORS_ORIGIN=http://localhost:3000
WS_PATH=/socket.io

# Data Ingestion
BUFFER_SIZE=100
BUFFER_TIMEOUT_MS=5000
MAX_READING_AGE_SECONDS=60

# Jobs Schedule (cron)
JOB_PARTITION_SCHEDULE="0 0 * * *"
JOB_ROLLUP_1MIN_SCHEDULE="* * * * *"
JOB_ROLLUP_1HOUR_SCHEDULE="5 * * * *"
```

## 📊 Database Schema

### Main Tables

- **electrical_readings** - Raw readings (partitioned by date)
- **devices** - Device master data
- **electrical_readings_1min** - 1-minute aggregation (rollup)
- **electrical_readings_1hour** - 1-hour aggregation (rollup)

### Key Features

- **Partitioning by Date** - Query hanya baca partition yang relevan
- **Auto-Create Partitions** - Stored procedure untuk create partition otomatis
- **Rollup Tables** - Pre-aggregated data untuk query cepat
- **Archive Strategy** - Drop old partitions untuk manage disk space

Lihat [DATABASE_GUIDE.md](./DATABASE_GUIDE.md) untuk detail lengkap.

## 🔧 Development

### Run Development Server

```bash
npm run dev
```

### Build Production

```bash
npm run build
npm start
```

### Generate Prisma Client

```bash
npm run prisma:generate
```

### Database Push (sync schema)

```bash
npm run prisma:push
```

## 🧪 Testing

### Manual Testing

Lihat section **Testing** di [BACKEND_STACK.md](./BACKEND_STACK.md) untuk curl commands.

### Integration Testing

```bash
npm test
```

## 📈 Monitoring & Maintenance

### View Partitions

```sql
SELECT 
    PARTITION_NAME,
    TABLE_ROWS,
    ROUND(DATA_LENGTH / 1024 / 1024, 2) AS data_mb
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = 'electrical_monitoring'
  AND TABLE_NAME = 'electrical_readings'
ORDER BY PARTITION_ORDINAL_POSITION;
```

### Create Future Partitions

```sql
CALL create_future_partitions();
```

### Archive Old Data

```sql
-- Hapus data > 30 hari
CALL archive_old_partitions(30);
```

### Check Slow Queries

```sql
SELECT 
    COUNT(*) AS query_count,
    AVG(query_time) AS avg_seconds,
    sql_text
FROM mysql.slow_log
WHERE start_time >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
GROUP BY sql_text
ORDER BY avg_seconds DESC
LIMIT 10;
```

## 🚨 Troubleshooting

### Backend tidak start

**Check:**
1. MySQL running? `mysql -u root -p -e "SELECT 1"`
2. Redis running? `redis-cli ping`
3. Port 3001 available? `netstat -ano | findstr :3001`
4. .env configured correctly?

### WebSocket tidak connect

**Check:**
1. Backend running? `curl http://localhost:3001/health`
2. CORS configured? Check `WS_CORS_ORIGIN` di .env
3. Frontend connecting to correct URL?

### Data tidak masuk ke MySQL

**Check:**
1. Buffer flushing? Check backend logs
2. Partition exists? `CALL create_future_partitions()`
3. MySQL disk space?

### Query lambat

**Check:**
1. Partition pruning working? `EXPLAIN PARTITIONS SELECT ...`
2. Index being used? `EXPLAIN SELECT ...`
3. Too many records? Consider rollup tables

Lihat **Troubleshooting** section di [BACKEND_STACK.md](./BACKEND_STACK.md) untuk detail.

## 📦 Dependencies

### Core
- **fastify** - Fast HTTP server
- **socket.io** - WebSocket server
- **@prisma/client** - Type-safe database client
- **ioredis** - Redis client
- **zod** - Runtime validation
- **node-cron** - Scheduled jobs
- **pino** - Structured logging

### Dev
- **typescript** - Type checking
- **tsx** - TypeScript execution
- **prisma** - Database toolkit

## 🔐 Security Considerations

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong MySQL password
- [ ] Enable Redis password authentication
- [ ] Implement API key authentication
- [ ] Setup rate limiting
- [ ] Enable HTTPS/TLS
- [ ] Configure proper CORS origins
- [ ] Setup firewall rules
- [ ] Regular security updates
- [ ] Database backups automated

Lihat **Security** section di [BACKEND_STACK.md](./BACKEND_STACK.md) untuk implementasi.

## 🚀 Deployment

### Via PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Start
pm2 start dist/main.js --name electrical-backend

# Monitor
pm2 monit

# Logs
pm2 logs electrical-backend

# Restart
pm2 restart electrical-backend
```

### Via Docker (Optional)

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

## 📋 Roadmap

- [x] Database schema dengan partitioning
- [x] Backend API (REST + WebSocket)
- [x] Redis caching layer
- [x] Data ingestion dengan buffering
- [x] Real-time broadcasting
- [x] Scheduled jobs (partitioning, rollup)
- [ ] API authentication & authorization
- [ ] Rate limiting
- [ ] Alert notifications (email/SMS)
- [ ] Historical data export (CSV/Excel)
- [ ] Grafana integration
- [ ] Docker deployment
- [ ] CI/CD pipeline
- [ ] Load testing & optimization

## 🤝 Contributing

Untuk development:
1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

Untuk pertanyaan atau issues:
- Check documentation: DATABASE_GUIDE.md, BACKEND_STACK.md, FRONTEND_INTEGRATION.md
- Review troubleshooting sections
- Check backend logs: `npm run dev` atau `pm2 logs`
- Check MySQL slow query log
- Monitor Redis: `redis-cli MONITOR`

---

**Tech Stack:** Node.js 20 + TypeScript + Fastify + Socket.io + MySQL 8 + Redis 7 + Prisma

**Last Updated:** 2026-11-08
