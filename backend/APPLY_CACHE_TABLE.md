# Steps untuk Apply Cache Table ke Database

## 1. Push Schema ke Database
Jalankan command ini untuk membuat table di database:

```bash
npm run prisma:push
# atau
npx prisma db push
```

Command ini akan:
- Membaca schema.prisma
- Membuat table `cache` di database `lyzer-nodejs`
- Sync schema tanpa membuat migration files

## 2. Generate Prisma Client
Regenerate Prisma Client agar bisa menggunakan model cache di code:

```bash
npm run prisma:generate
# atau
npx prisma generate
```

## 3. Verify Table Sudah Dibuat
Cek apakah table berhasil dibuat:

```bash
mysql -u root -e "USE \`lyzer-nodejs\`; DESCRIBE cache;"
```

Atau buka Prisma Studio:
```bash
npm run prisma:studio
```

## 4. Gunakan di Code
Setelah Prisma Client di-generate, Anda bisa menggunakan model cache:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Set cache
await prisma.cache.create({
  data: {
    key: 'user:123',
    value: JSON.stringify({ name: 'John' }),
    expires_at: new Date(Date.now() + 3600000) // 1 hour
  }
});

// Get cache
const cached = await prisma.cache.findUnique({
  where: { key: 'user:123' }
});

// Delete expired cache
await prisma.cache.deleteMany({
  where: {
    expires_at: {
      lt: new Date()
    }
  }
});
```

## Summary
1. `npm run prisma:push` - Apply schema ke database
2. `npm run prisma:generate` - Generate Prisma Client
3. Verify dengan MySQL atau Prisma Studio
4. Mulai gunakan model cache di code
