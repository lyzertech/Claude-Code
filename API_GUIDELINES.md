# API Architecture Guidelines

## Rules

Semua API untuk fitur pages harus di-backend. Frontend hanya consume API lewat fetch, tidak boleh ada API client library.

### ✅ Benar (Backend API)

```
frontend → fetch('/api/monitoring/devices') → backend/src/controllers/monitoringController.ts
frontend → fetch('/api/finance/accounts') → backend/src/controllers/financeAccountController.ts
```

### ❌ Jangan (Frontend API Client)

```
frontend → import { monitoringApi } from '@/lib/api/monitoring'  // TIDAK BOLEH
frontend → import { financeAccountsApi } from '@/lib/api/financeAccounts'  // TIDAK BOLEH
```

---

## Current State

| Feature | Pages | API Client in Frontend | Status |
|---------|-------|--------------------------|--------|
| Monitoring | `/app/monitoring/**` | ❌ Tidak ada | ✅ Backend-only |
| Finance | `/app/finance/**` | ❌ Dihapus | ✅ Backend-only |
| Chat | `/app/chat/**` | ✅ Ada (`chatConfig.ts`) | ⚠️ Tetap frontend* |

\* Chat tetap ada frontend API karena pola interaksi UI yang kompleks.

---

## How to Add New API

1. **Backend**: Buat di `backend/src/controllers/`
2. **Backend**: Daftarkan di `backend/src/routes/`
3. **Frontend**: Pakai fetch langsung lewat constant

### Frontend API Fetch Template

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

// GET
const response = await fetch(`${API_BASE_URL}/api/endpoint`)
const data = await response.json()

// POST
const response = await fetch(`${API_BASE_URL}/api/endpoint`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload)
})
const result = await response.json()
```

---

## File Checklist

| File | Status |
|------|--------|
| `frontend/lib/api/financeAccounts.ts` | ✅ Dihapus |
| `frontend/lib/api/mappers.ts` | ✅ Dihapus |
| `frontend/lib/api/chatConfig.ts` | ⚠️ Dipelihara (chat UI config) |

---

## Reference

- Backend API: `backend/src/controllers/` + `backend/src/routes/`
- Frontend page: `frontend/app/*/page.tsx`
- API base URL: `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'`