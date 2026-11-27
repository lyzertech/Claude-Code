STRUKTUR HASIL REFACTOR ANALYSIS

Salin isi folder ini ke folder route monitoring/analysis/ di project Next.js Anda.

Struktur:
- page.tsx
- components/MetricCard.tsx
- components/ChartModal.tsx
- services/monitoringApi.ts
- types/monitoring.ts

Catatan:
1. File ini mempertahankan isi dan logika komponen asli; pemisahan dilakukan pada komponen MetricCard, ChartModal, tipe data, dan fungsi API/tree.
2. Import alias yang sudah ada tetap menggunakan @/components dan @/styles.
3. Pastikan path relatif sesuai dengan lokasi route: seluruh file dalam arsip diasumsikan berada di folder app/.../monitoring/analysis/.
4. Belum dapat dipastikan lolos build karena project lengkap (package.json, tsconfig, komponen UI, dan konfigurasi Next.js) tidak disertakan.
