# Backend Setup - Quick Reference

## Prerequisites Checklist

Before starting, make sure you have:
- ✅ Node.js 20 LTS or newer
- ✅ MySQL 8.0+ running (Laragon or standalone)
- ✅ Redis 7.x running (Laragon or standalone)

## Setup Steps

### 1. Database Initialization

```bash
# Start MySQL (via Laragon or service)

# Run SQL scripts in order:
mysql -u root -p < sql/01_create_database.sql
mysql -u root -p electrical_monitoring < sql/02_create_tables.sql
mysql -u root -p electrical_monitoring < sql/03_create_procedures.sql
mysql -u root -p electrical_monitoring < sql/04_seed_devices.sql
```

### 2. Backend Installation

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your MySQL & Redis credentials

# Generate Prisma client
npm run prisma:generate
```

### 3. Start Development

```bash
# Start backend
npm run dev
```

Server will be available at `http://localhost:3001`

### 4. Verify Setup

```bash
# Health check
curl http://localhost:3001/health

# Test data injection
curl -X POST http://localhost:3001/api/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "DEV001",
    "timestamp": "2026-11-08T10:30:00.000Z",
    "voltage": 220.5,
    "current": 15.2,
    "power": 3351.6,
    "frequency": 50.0,
    "status": "normal"
  }'

# Get latest reading
curl http://localhost:3001/api/devices/DEV001/latest
```

## Project Status

✅ **Completed:**
- Database schema & partitioning strategy
- SQL initialization scripts (ready to run)
- Environment configuration template
- Package.json with all dependencies
- TypeScript configuration
- Prisma schema matching database
- Complete documentation (4 guides)

⏳ **Next Steps:**
- Implement source code in `src/` following BACKEND_STACK.md
- Setup WebSocket server
- Implement data ingestion service
- Setup scheduled jobs (partitioning, rollup)
- Frontend integration (see FRONTEND_INTEGRATION.md)

## Documentation

- **[README.md](./README.md)** - Project overview & quick start
- **[DATABASE_GUIDE.md](./DATABASE_GUIDE.md)** - Database setup, partitioning, queries, maintenance
- **[BACKEND_STACK.md](./BACKEND_STACK.md)** - Backend architecture, services, implementation guide
- **[FRONTEND_INTEGRATION.md](./FRONTEND_INTEGRATION.md)** - Next.js integration with WebSocket & REST API

## Architecture Summary

```
Devices → Backend API → MySQL (partitioned) + Redis → WebSocket → Frontend
```

**Stack:**
- Node.js 20 + TypeScript
- Fastify (HTTP) + Socket.io (WebSocket)
- MySQL 8 with date-based partitioning
- Redis for caching & pub/sub
- Prisma as ORM

**Key Features:**
- Real-time monitoring (10-second intervals)
- Partitioned tables for query performance
- Auto-create & archive partitions
- Data rollup (1-min, 1-hour aggregations)
- WebSocket broadcasting to dashboard

## Troubleshooting

**Backend won't start:**
- Check MySQL running: `mysql -u root -p -e "SELECT 1"`
- Check Redis running: `redis-cli ping`
- Check port 3001 available: `netstat -ano | findstr :3001`

**Missing dependencies:**
```bash
npm install
npm run prisma:generate
```

**Database issues:**
```sql
-- Verify tables exist
SHOW TABLES FROM electrical_monitoring;

-- Check partitions
CALL get_partition_info();

-- Create missing partitions
CALL create_future_partitions();
```

---

Ready to implement! Follow BACKEND_STACK.md for detailed service implementation.
