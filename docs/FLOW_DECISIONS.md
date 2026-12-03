# FLOW_DECISIONS.md — Catatan Keputusan & Resolusi Audit

Tanggal pembaruan: 2026-12-03

---

## 1. Status Keputusan Aktif

| ID | Konteks / Keputusan | Status | Referensi Resolusi |
|---|---|---|---|
| **FD-01** | Pisahkan `demo.js` (Repository+DB via `demoStorage`) dan `http.js` (Controller adapter) di bawah `src/services/adapters/` dengan format `snake_case` SRS 12 | `RESOLVED` | `src/services/adapters/demo.js`, `src/services/adapters/http.js`, `src/services/adapters/index.js` |
| **FD-02** | Gunakan `counter_id` / `counter_name` dan catat `StatusHistory` pada `QueueTicket`, `Appointment`, dan `LetterRequest` | `RESOLVED` | `src/services/adapters/demo.js` |
| **FD-03** | Aturan 1 tiket aktif (`called`/`serving`) per Counter & CRUD manajemen Counter | `RESOLVED` | `src/services/adapters/demo.js`, `src/pages/admin/QueueManagement.jsx` |
| **FD-04** | Implementasi `requeueTicket` (maks 1x ke akhir antrean) dan timer no-show 3 menit (dapat diatur di Settings) | `RESOLVED` | `src/services/adapters/demo.js`, `src/pages/admin/QueueManagement.jsx`, `src/pages/admin/Settings.jsx` |
| **FD-05** | `Booking.jsx` membaca slot konkret 4 minggu dari `AvailabilityRule` & `AvailabilityException` | `RESOLVED` | `src/services/availabilityService.js`, `src/pages/student/Booking.jsx` |
| **FD-06** | `cancelByStudent` memvalidasi kepemilikan, status `confirmed`, dan batas minimal 2 jam sebelum mulai | `RESOLVED` | `src/services/adapters/demo.js`, `src/pages/student/MyAppointments.jsx` |
| **FD-07** | Pindahkan seluruh akses `localStorage` dan `new Date()` dari komponen UI ke `src/services/` dan `src/utils/clock.js` | `RESOLVED` | `src/services/demoStorage.js`, `src/utils/clock.js`, `src/pages/admin/Settings.jsx`, `src/pages/lecturer/LecturerAvailability.jsx`, `src/pages/public/TrackQueue.jsx`, `src/pages/student/Dashboard.jsx` |
| **FD-08** | Selaraskan desain visual ke **Style Guide v2.1 ("Papan Panggil")** (menggantikan v1 "Loket yang tenang" dan SRS 6.1/6.2) | `APPROVED` | Disetujui pemilik proyek (24 Nov 2026) — lihat Bagian 3 |
| **FD-09** | Penetapan final **OQ-02** (field form PMB vs TU) dan **OQ-09** (pemroses surat selain Admin) sebelum `FE-FREEZE` | `OPEN` | Baseline v1 sementara: nama wajib + kontak opsional; hanya Admin yang memproses surat |

---

## 2. Arsip Audit Tahap 0 (18–20 November 2026 — Sudah Selesai)

<details>
<summary>Arsip temuan audit awal yang seluruhnya telah berstatus RESOLVED</summary>

1. Akses `localStorage` langsung di `Settings.jsx`, `LecturerAvailability.jsx`, `TrackQueue.jsx` → **RESOLVED** (dipindahkan ke `demoStorage.js` dan `queueService.js`).
2. Pemanggilan `new Date()` langsung di `LecturerDashboard.jsx`, `student/Dashboard.jsx`, `LecturerAvailability.jsx` → **RESOLVED** (dipindahkan ke `src/utils/clock.js`).
3. Durasi mentah `0.7s` dan stagger di `components.css` → **RESOLVED** (diganti token `--dur-spin` dan `--stagger-step`).
4. Elemen dekoratif di `Home.jsx` dan `dashboard.css` → **RESOLVED** (orbit, bintang, kartu melayang, avatar palsu, dan ilustrasi welcome banner dihapus).

</details>


---

## 3. Keputusan Style Guide v2.1 & Ruang Lingkup

Penyetuju: **pemilik proyek** · Pembaruan: **3 Des 2026**.

| ID | Keputusan | Dasar Pesan Pemilik Proyek | Status |
|---|---|---|---|
| **FD-08** | `docs/STYLE_GUIDE.md` & `docs/style-guide.html` (**"Papan Panggil" v2.1**) menggantikan SRS 6.1/6.2 dan aturan warna/font lama. SRS v1.2 tidak diubah; selisih dicatat. | pesan pemilik proyek, 24 Nov 2026: *"A. KEPUTUSAN (catat di docs/FLOW_DECISIONS.md sebagai APPROVED, tanggal 24 Nov 2026...): 1. STYLE_GUIDE.md style-guide.html 'Papan Panggil' menggantikan SRS 6.1/6.2"* | `APPROVED` |
| **FD-10** | Font `Archivo` (variable `wdth,wght`) & `Instrument Sans` dimuat via Google Fonts di `index.html` (`preconnect`, `display=swap`, fallback stack sesuai guide). Tanpa `@fontsource`. | pesan pemilik proyek, 24 Nov 2026: *"2. Font: Google Fonts di index.html (preconnect, display=swap, fallback stack sesuai guide). Tanpa @fontsource."* | `APPROVED` |
| **FD-11** | Plain CSS: hapus `@import "tailwindcss"` dari `src/index.css` hanya setelah grep membuktikan tidak ada kelas utilitas Tailwind yang terpakai di `src/`. | pesan pemilik proyek, 24 Nov 2026: *"3. Plain CSS: hapus `@import \"tailwindcss\"` dari src/index.css HANYA setelah grep membuktikan tidak ada kelas utilitas Tailwind yang terpakai di src/"* | `APPROVED` |
| **FD-12** | Dark theme: sertakan token `[data-theme="dark"]` dan `--board-*` di `tokens.css`, tanpa toggle UI dan tanpa `prefers-color-scheme` otomatis. Toggle = fitur baru (status `OPEN`). | pesan pemilik proyek, 24 Nov 2026: *"4. Dark theme: sertakan token `[data-theme=\"dark\"]` dan `--board-*` di tokens.css, tetapi JANGAN aktifkan: tanpa toggle UI"* | `APPROVED` |
| **FD-13** | Route `/dev/style-guide` hanya aktif bila `import.meta.env.DEV`; tidak tampil di navbar/sidebar; tidak ikut build produksi. | pesan pemilik proyek, 24 Nov 2026: *"5. Route `/dev/style-guide` diizinkan hanya jika `import.meta.env.DEV`; tidak ada di navbar/sidebar; tidak ikut build produksi"* | `APPROVED` |
| **FD-14** | Ilustrasi SVG hanya untuk `EmptyState`, `ErrorState`, `NotFound`. Dilarang sebagai hiasan di Home atau dashboard. | pesan pemilik proyek, 24 Nov 2026: *"6. Ilustrasi SVG hanya untuk EmptyState, ErrorState, NotFound. Dilarang sebagai hiasan di Home atau dashboard."* | `APPROVED` |
| **FD-15** | OQ-02 memakai baseline v1 (nama wajib; HP atau email opsional). OQ-09: hanya Admin yang memproses surat. | pesan pemilik proyek, 24 Nov 2026: *"7. OQ-02: baseline v1 (nama wajib; HP atau email opsional). OQ-09: hanya Admin."* | `APPROVED` |
| **FD-16** | `docs/style-guide-react.html` tidak ada di repo; implementasi mengacu pada `docs/STYLE_GUIDE.md` dan `docs/style-guide.html`. | pesan pemilik proyek, 24 Nov 2026: *"8. `docs/style-guide-react.html` tidak ada; acuan pratinjau adalah `docs/style-guide.html`."* | `APPROVED` |
| **FD-17** | Angka breakpoint literal (`639/640`, `899/900`, `1023/1024`) di dalam `@media` diizinkan di CSS asalkan selaras dengan `src/constants/breakpoints.js`, disertai komentar acuan di `tokens.css`. | pesan pemilik proyek, 1 Des 2026: *"FD-17: SETUJUI."* | `APPROVED` |
| **FD-18** | Penghapusan paket `tailwindcss` dan `@tailwindcss/vite` dari `package.json` ditunda ke C3/Fase 4; penambahan devDependencies pengujian (`vitest`, `jsdom`, `@testing-library/*`, konfigurasi test `vite.config.js`) dan skrip `scripts/check-compliance.mjs` (`npm run check:rules`). | pesan pemilik proyek, 1 Des 2026: *"FD-18 (vitest, jsdom, @testing-library/*, konfigurasi test di vite.config.js): SETUJUI."* | `APPROVED` |
| **FD-19** | Desain halaman `Home.jsx`: pratinjau hero menampilkan jumlah antrean menunggu nyata dari `getActiveServices()` (bukan nomor statis `P-012`), dan section Layanan merender blok setara secara dinamis dari `services.map(...)` dengan tombol nonaktif berlabel alasan saat layanan tutup. | Usulan perbaikan Fase 3A Butir 4 & F3 | `PROPOSED` |
| **FD-20** | Penambahan komponen `Stepper` (`Layanan → Data → Tiket`) dan `Toast` (`"Antrean diambil"`) pada halaman `/queue` (`TakeQueue.jsx`), serta pemisahan `AppointmentCard` (tanpa `ticket_code` / `"KODE LACAK"`) untuk hasil dan ringkasan appointment di `Booking.jsx` & `MyAppointments.jsx` (status commit `5f2366f`: diterima, belum diuji). | Usulan perbaikan Fase 3A Butir 3 & 7 | `PROPOSED` |
| **FD-21** | Sinkronisasi real-time antar-tab pada `src/hooks/usePolling.js` menggunakan event `window` `'storage'` untuk kunci berawalan `smartcampus-` (tetap berhenti saat `document.hidden === true` untuk polling interval dan default publik; lintas perangkat menunggu Backend). | pesan pemilik proyek, 3 Des 2026: *"UAT 10.1 sampai 10.9: LULUS... FD yang hanya bergantung pada UAT 10.1 sampai 10.9 → APPROVED"* (verifikasi UAT 10.4) | `APPROVED` |
| **FD-22** | Penambahan tombol **"Salin tautan pelacakan"** (Clipboard API dengan fallback `document.execCommand('copy')`) dan tombol **"Bagikan"** (tampil kondisional bila `navigator.share` tersedia) pada kartu tiket di `/queue` (`TakeQueue.jsx`). | pesan pemilik proyek, 3 Des 2026: *"UAT 10.1 sampai 10.9: LULUS... FD yang hanya bergantung pada UAT 10.1 sampai 10.9 → APPROVED"* (verifikasi UAT 10.3) | `APPROVED` |
| **FD-23** | Penambahan pesan penjelas mode demo pada halaman `/track` (`TrackQueue.jsx`) saat kode tiket tidak ditemukan dan `VITE_API_MODE !== 'api'`: *"Mode demo: data tersimpan di browser ini; kode dari perangkat atau browser lain tidak akan ditemukan sampai Backend tersedia."* | pesan pemilik proyek, 3 Des 2026: *"UAT 10.1 sampai 10.9: LULUS... FD yang hanya bergantung pada UAT 10.1 sampai 10.9 → APPROVED"* (verifikasi UAT 10.3) | `APPROVED` |
| **FD-24** | Pemfilteran sementara layanan antrean publik hanya untuk PMB dan Tata Usaha di lapisan UI (`src/constants/publicServices.js` pada `Home.jsx` dan `TakeQueue.jsx` tanpa mengubah `src/services`/`src/mocks`), serta penggantian input tanggal bebas di `Booking.jsx` menjadi pemilih tanggal berbasis slot tersedia 4 minggu dari `getAvailableSlots` (beserta pintasan tanggal terdekat). | pesan pemilik proyek, 3 Des 2026: *"UAT 10.1 sampai 10.9: LULUS... FD yang hanya bergantung pada UAT 10.1 sampai 10.9 → APPROVED"* (verifikasi UAT 10.2, 10.5) | `APPROVED` |
| **FD-25a** | Implementasi Frontend Dashboard Admin: panel Perlu tindakan, Ringkasan hari ini (4 angka), 5 grafik SVG/CSS buatan sendiri dengan toggle tabel (tanpa pustaka grafik baru), fungsi baca-saja `getAdminDashboardSummary` di `src/services/dashboardService.js` + kedua adapter, dan seed riwayat 6 hari `src/mocks/adminDashboardSeed.js` (0 baris terhapus). | pesan pemilik proyek, 3 Des 2026: *"UAT 10.1 sampai 10.9: LULUS... FD yang hanya bergantung pada UAT 10.1 sampai 10.9 → APPROVED"* (verifikasi UAT 10.7, 10.8) | `APPROVED` |
| **FD-25b** | Kontrak REST `GET /api/admin/dashboard` pada `docs/API_CONTRACT.md`, `docs/openapi.yaml`, dan fixture `docs/fixtures/admin_dashboard.json`. Frontend menyetujuinya; tetap berstatus `PROPOSED` menunggu tinjauan tim Backend. | pesan pemilik proyek, 3 Des 2026: *"Kontrak GET /api/admin/dashboard tetap berlabel PROPOSED (menunggu tinjauan Backend); catat bahwa Frontend menyetujuinya."* | `PROPOSED` |
| **FD-26a** | `NotificationToast` non-blokir saat notifikasi baru terdeteksi lewat polling 10 detik + event `storage` (durasi minimal 10 detik, jeda saat hover/fokus, 1 per kejadian, deduplikasi per sesi via `sessionStorage`) serta penandaan dibaca per item (`markNotificationRead` / `POST /api/notifications/{id}/read`) dan label screen reader pada Bell di `DashboardLayout.jsx`. | pesan pemilik proyek, 3 Des 2026: *"UAT 10.1 sampai 10.9: LULUS... FD yang hanya bergantung pada UAT 10.1 sampai 10.9 → APPROVED"* (verifikasi UAT 10.9) | `APPROVED` |
| **FD-26b** | `AttentionBanner` persisten non-modal pada dashboard Student & Lecturer (`role="alert"` khusus mendesak, `role="status"` lainnya), termasuk opsi `syncStorageWhenHidden` di `usePolling.js` untuk sinkronisasi tab tersembunyi dan baseline login harian (`startOfTodayIso()`) pada `notificationSessionService.js`. Menunggu UAT `10.10a`/`10.10b`/`10.10c` lulus. | pesan pemilik proyek, 3 Des 2026: *"FD yang bergantung pada UAT 10.10 (banner Student/Lecturer) → tetap PROPOSED sampai 10.10 lulus."* | `PROPOSED` |
| **FD-27** | Dukungan parameter query `?status=` (dan `?section=counters` pada antrean) di halaman Admin (`QueueManagement.jsx`, `LetterManagement.jsx`, `AppointmentManagement.jsx`) agar setiap tautan dari panel "Perlu tindakan" membuka halaman terkait langsung dalam keadaan terfilter. | pesan pemilik proyek, 3 Des 2026: *"UAT 10.1 sampai 10.9: LULUS... FD yang hanya bergantung pada UAT 10.1 sampai 10.9 → APPROVED"* (verifikasi UAT 10.7) | `APPROVED` |
| **FD-28** | Layanan publik harus dibatasi di sumber Backend: endpoint publik `GET /api/services` hanya mengembalikan layanan publik (**Informasi PMB** dan **Tata Usaha**) atau menyertakan field penanda eksplisit (`is_public` / `requires_login`). Penyaringan melalui `src/constants/publicServices.js` di Frontend bersifat sementara sampai Backend tersedia. | Usulan Tahap P2-FIX Bagian 3c (tindak lanjut catatan UAT 10.2) | `PROPOSED` |
