# Progress dan Alur Sistem Smart Campus

Dokumen ini merupakan **konteks utama menyeluruh** (tujuan proyek, kronologi dari awal hingga sekarang, arsitektur aktual, peta route, aturan bisnis, status bukti, dan pekerjaan tersisa) bagi **AI generatif lain maupun pengembang baru** yang melanjutkan repositori `smart-campus-frontend`.

> **Pembaruan terakhir:** 2026-12-03 · **Commit acuan:** `e360e8b` (Tahap P2-FIX-2 selesai) · **Fase Proyek:** **FRONTEND** (Backend Laravel belum dimulai sebelum ada entri `FE-FREEZE` berstatus `APPROVED` di `docs/FLOW_DECISIONS.md`).

----

## 1. Tujuan Proyek & Ruang Lingkup

**Smart Campus Queuing System** adalah aplikasi web responsif untuk mengelola layanan tatap muka dan akademik kampus secara terpadu pada satu portal, mencakup:

1. **Area Publik (tanpa login):** Informasi layanan antrean publik (**Informasi PMB** dan **Tata Usaha** saja), pengambilan tiket antrean, pelacakan status tiket berbasis `ticket_code` acak 8 karakter (tanpa menampilkan nama/kontak), dan layar lobi (`/display`).
2. **Portal Mahasiswa (`/student/*`):** Ringkasan aktivitas & notifikasi penting (`AttentionBanner`), booking konsultasi dosen berbasis ketersediaan slot konkret 4 minggu, manajemen appointment (pembatalan ≥ 2 jam & reschedule), serta pengajuan/revisi/pembatalan surat keterangan aktif (tanpa upload lampiran di v1).
3. **Portal Dosen (`/lecturer/*`):** Ringkasan bimbingan hari ini & banner booking baru sejak login terakhir, pengaturan aturan ketersediaan mingguan (`AvailabilityRule`) + pengecualian libur (`AvailabilityException`), daftar appointment (hanya **Selesaikan** dan **Batalkan dengan alasan wajib** — dosen tidak menerima/menolak), serta daftar mahasiswa bimbingan.
4. **Portal Admin (`/admin/*`):** Dashboard operasional real-time (**Perlu tindakan** berfilter, **Ringkasan hari ini**, **5 grafik SVG/CSS buatan sendiri** dengan toggle tabel), kendali antrean & Counter (maks 1 tiket aktif per Counter, recall maks 2x, timer no-show, skip, requeue maks 1x), manajemen jadwal dosen, manajemen appointment lintas dosen, pemrosesan surat keterangan aktif, manajemen pengguna, pengaturan sistem, serta ekspor CSV antrean & appointment.
5. **Kesiapan Integrasi Backend:** Service layer terpisah dengan dua adapter berantarmuka identik (`demo.js` berbasis `localStorage` dan `http.js` berbasis Sanctum SPA cookie HttpOnly) serta kontrak OpenAPI 3.0.3 (`docs/openapi.yaml`, `docs/API_CONTRACT.md`, dan 10 fixture JSON di `docs/fixtures/`).

### Di Luar Ruang Lingkup (Out-of-Scope v1)
- Kode Backend Laravel, migrasi, skema database (fase berikutnya setelah `FE-FREEZE`).
- WhatsApp, SMS, push eksternal, pengiriman email nyata (Backend mengirim email; Frontend hanya mengumpulkan email opsional & menampilkan `delivery_status`).
- Impor Excel/CSV massal, broadcast, modul Outreach (v2), upload lampiran surat, tanda tangan digital/QR verifikasi, pembayaran, SSO, kalender eksternal, video call, aplikasi native.
- Pustaka grafik eksternal, toggle dark theme UI (token `[data-theme="dark"]` sudah ada di `tokens.css`, namun belum diaktifkan).
- Item TBD SRS yang belum boleh diasumsikan: **OQ-02** (field wajib PMB vs TU; sementara memakai baseline v1: nama wajib, kontak opsional) dan **OQ-09** (pemroses surat selain Admin; sementara hanya Admin).

---

## 2. Hierarki Sumber Kebenaran & Aturan Wajib AI

Setiap agen AI wajib membaca dan mematuhi urutan prioritas berikut (detail lengkap ada di `AGENTS.md`):

1. `AGENTS.md` — aturan kerja, batasan ruang lingkup, aturan kode, dan format laporan akhir (A–F).
2. `docs/FLOW_DECISIONS.md` — **hanya** entri berstatus `APPROVED` yang mengikat; agen hanya boleh menambahkan entri baru berstatus `PROPOSED`.
3. `docs/SRS.md` v1.2 — kebutuhan fungsional, aturan bisnis, status, dan acceptance test `AT-01..AT-24`.
4. `docs/sequences/` (PlantUML v1.2) — urutan langkah proses `SEQ-1..SEQ-6`.
5. `docs/STYLE_GUIDE.md` v2.1 (**"Papan Panggil"**) dan `docs/style-guide.html` — sumber tunggal tampilan (menggantikan SRS Bagian 6.1 & 6.2).
6. `docs/ROADMAP.md`, `docs/TRACEABILITY.md`, `docs/UAT_CHECKLIST.md`.
7. `docs/PROGRES_DAN_ALUR_SISTEM.md` (file ini) — konteks kronologis & status implementasi aktual; bila ragu, selalu cocokkan dengan kode.

### Larangan Teknis Ketat (Diverifikasi oleh `npm run check:rules`)
- **Dilarang hex warna mentah** di luar `src/styles/tokens.css`.
- **Dilarang nilai `px` mentah** di CSS di luar `tokens.css`, kecuali `0`/`1px`/`-1px`, breakpoint `@media` (`639`/`640`/`899`/`900`/`1023`/`1024`), dan 31 selector bernama pada allowlist resmi di `scripts/check-compliance.mjs` & `docs/STYLE_GUIDE.md`. Jangan melonggarkan allowlist untuk menyiasati error.
- **Dilarang `localStorage`, `fetch(`, `new Date(`, `Date.now(`** di dalam `src/pages/` maupun `src/components/` — seluruh storage lewat `src/services/` dan tanggal/waktu lewat `src/utils/clock.js`.
- **Dilarang `white-space: nowrap` atau `height` tetap** pada `.button*`.
- **Dilarang tombol `Terima`/`Tolak`** pada halaman Lecturer (`src/pages/lecturer/`).
- **Dilarang kelas dekoratif** (`stat-violet`, `stat-peach`, `welcome-art`, `welcome-sun`, `floating-card`, `hero-orbit`); ilustrasi SVG (`LoketIllustration`, `KalenderIllustration`, `SuratIllustration`) hanya untuk `EmptyState`, `ErrorState`, dan `NotFound`.
- **Aturan kejujuran bukti:** Jangan pernah mengklaim *"Lulus"* atau *"Terverifikasi browser"* tanpa eksekusi nyata di browser; hasil Vitest selalu diberi label **`Terverifikasi uji unit (jsdom)`**.

---

## 3. Kondisi Terbaru, Hasil UAT Pemilik, & Status Bukti (3 Des 2026)

### Hasil UAT Pemilik (Browser Nyata — 3 Des 2026)
- **Lulus di browser nyata (`Terverifikasi browser (pemilik proyek)`):**
  - `10.1` Tombol tidak keluar batas (320/390px/zoom 150%).
  - `10.2` Layanan publik hanya PMB/TU (catatan: filter masih di UI; `FD-28` `PROPOSED` mencatat Backend harus membatasi di sumber `/api/services`).
  - `10.3` Tracking, catatan mode demo `localStorage`, Salin/Bagikan (pelacakan lintas perangkat menunggu Backend).
  - `10.4` Layar lobi `/display`: tautan kembali permanen, status koneksi, sinkron antar-tab.
  - `10.5` Tanggal booking mengikuti ketersediaan dosen (`Booking.jsx` perilaku P1-5 terverifikasi).
  - `10.6` Sidebar sticky dan scrollable (desktop & tablet icon rail).
  - `10.7` & `10.8` Dashboard Admin: urutan ponsel, panel Perlu tindakan berfilter, 4 angka Ringkasan hari ini, 5 grafik SVG/CSS + toggle tabel, keadaan kosong & reduced motion.
  - `10.9` Toast non-blokir & Bell lintas tab Admin → Student.
  - `10.10b` Banner appointment dibatalkan dosen di Student Dashboard.
  - `10.10c` Banner booking baru sejak login terakhir di Lecturer Dashboard.
- **Gagal pada putaran UAT P2-FIX → Diperbaiki di Tahap P2-FIX-2 (menunggu uji ulang browser):**
  - `10.10a` Banner / aksi "Kirim ulang" surat `revision`: sebelumnya Student harus reload dan klik "Kirim ulang" saat sudah di `/student/letters` tidak bereaksi. Diperbaiki di P2-FIX-2 lewat `usePolling` (`syncStorageWhenHidden`) pada `LetterRequests.jsx` & `MyAppointments.jsx`, deep link `/student/letters?aksi=kirim-ulang&surat=<ID>` + `state.actionTrigger`, fokus otomatis + `aria-live`, pesan jelas bila status bukan `revision`, serta peringatan sesi demo berubah lintas tab di `DashboardLayout.jsx` (`10.10a`, `10.10d`, `10.10e` lulus 5/5 uji unit jsdom).
- **Tetap belum diuji browser:** `10.10a`, `10.10d`, `10.10e` pasca P2-FIX-2, `MyAppointments.jsx` (*diterima, belum diuji*), dan UAT Bagian 1–9 penuh.

| Aspek | Kondisi Aktual di Kode (`e360e8b`) | Status Bukti |
|---|---|---|
| **Compliance rules (`npm run check:rules`)** | **PASSED** — 102 file sumber diperiksa (7 CSS, 59 UI); `Named px allowlist selectors: 31`; 0 pelanggaran. | Terverifikasi kode |
| **Unit test (`npm test`)** | **24/24 file lulus, 49/49 tes lulus** (Vitest + Testing Library + jsdom, termasuk 5 tes regresi `Uat1010aDeepLink.test.jsx`). | Terverifikasi uji unit (jsdom) |
| **Build produksi (`npm run build`)** | **Lolos** — ukuran CSS/JS terbaru dicatat pada laporan P2-FIX-2. | Terverifikasi kode |
| **Lint (`npm run lint` / `oxlint`)** | `lint: dijalankan pemilik proyek` (binary `oxlint` terblokir kebijakan OS di sandbox agen). | Dijalankan pemilik proyek |
| **UAT 10.1–10.9, 10.10b, 10.10c** | **LULUS** di browser nyata oleh pemilik proyek (`Booking.jsx` P1-5 terverifikasi; `MyAppointments.jsx` tetap *diterima, belum diuji*). | Terverifikasi browser (pemilik proyek) |
| **UAT 10.10a, 10.10d, 10.10e (Deep link revisi & polling halaman Student)** | Diperbaiki pada Tahap P2-FIX-2 dan lulus uji unit regresi (`Uat1010aDeepLink.test.jsx`, 5/5). | Terverifikasi uji unit (jsdom); belum diuji ulang browser |
| **Integritas file terproteksi (`adc362f..HEAD`)** | `src/routes/AppRoutes.jsx`, `src/constants/status.js`, `src/components/auth/RequireRole.jsx`: **0 file berubah**. `src/services/*` & `src/mocks/*`: `git diff --numstat` kolom baris terhapus = **0** pada seluruh file. | Terverifikasi kode |
| **Keputusan di `docs/FLOW_DECISIONS.md`** | `FD-01..FD-07` (`RESOLVED`), `FD-08`, `FD-10..FD-18`, `FD-21..FD-24`, `FD-25a`, `FD-26a`, `FD-27`, `FD-28` (`APPROVED`), `FD-09` (`OPEN`), `FD-19`, `FD-20`, `FD-25b`, `FD-26b`, `FD-29`, `FD-30` (`PROPOSED`). | Tercatat |

---

## 4. Kronologi Lengkap Perkembangan (Dari Awal Hingga Sekarang)

### Tahap Awal (Tahap 1–6 — Fondasi Prototipe)
- Dibangun aplikasi awal React + Vite dengan pemisahan layout publik, student, dan admin, komponen bersama awal, data demo lokal (`campusflow-*` pada versi awal), lalu direstrukturisasi ke route terpusat `src/routes/AppRoutes.jsx`, pemasangan `BrowserRouter` di `main.jsx`, `DashboardLayout` bersama, akun demo per peran, dan halaman `NotFound`.

### Tahap Refactor Design System v1 & Alur Bisnis (18 Nov 2026)
- Memperkenalkan arsitektur CSS modular (`tokens.css`, `global.css`, `components.css`, `forms.css`, `public.css`, `dashboard.css`, `responsive.css`), komponen UI reusable (`Button`, `Card`, `Input`, `Select`, `Textarea`, `Modal`, `ConfirmationDialog`, `EmptyState`, `LoadingState`, `DataTable`, `SearchInput`), serta melengkapi seluruh halaman Lecturer & Admin yang sebelumnya placeholder.
- Menstandarkan peta status terpusat (`src/constants/status.js`), memindahkan prefix storage ke `smartcampus-`, memisahkan `display_number` dan `ticket_code` 8 karakter, menambahkan `usePolling`, `clock.js`, dan guard `RequireRole`.

### Fase B, C, & Penyelarasan SRS v1.2 (23–24 Nov 2026)
- Memisahkan service layer ke pola adapter (`src/services/adapters/demo.js` dan `http.js`, dipilih via `VITE_API_MODE=demo|api`) dengan bentuk data `snake_case` SRS Bagian 12, `StatusHistory`, serta penanganan Sanctum SPA (`withCredentials`, `/sanctum/csrf-cookie`, retry 1x pada `419`, normalisasi `401/403/404/409/422/429/5xx`).
- Melengkapi seluruh aturan bisnis `SEQ-1..SEQ-6`: `QueueDailySequence`, `idempotency_key`, 1 tiket aktif per Counter, recall maks 2x, timer no-show, requeue maks 1x, slot konkret 4 minggu dari `AvailabilityRule` & `AvailabilityException`, pembatalan Student ≥ 2 jam, penutupan slot terbooking Lecturer dengan alasan wajib, alur revisi/siap-ambil surat, dan CSV export.
- Menyusun `docs/API_CONTRACT.md`, `docs/openapi.yaml` (OpenAPI 3.0.3), 9 fixture awal di `docs/fixtures/`, `docs/TRACEABILITY.md`, dan `docs/FLOW_TESTS.md`.
- Menutup temuan audit lama: **0** akses `localStorage`/`new Date()` langsung di komponen UI.

### Migrasi Design System ke Style Guide v2.1 "Papan Panggil" — Fase 1, 2, & 3A (24 Nov – 1 Des 2026)
- Mengganti desain visual lama (palet hijau DM Sans/Manrope) ke **Style Guide v2.1 ("Papan Panggil")** (`FD-08`..`FD-16` `APPROVED`): palet tinta/kertas/cobalt/teal/call-amber, tipografi `Archivo` (variable `wdth,wght`) + `Instrument Sans` via Google Fonts, plain CSS murni tanpa `@import "tailwindcss"` di `src/index.css` (penghapusan paket npm Tailwind dijadwalkan di C3), komponen `BoardPanggil`, `TicketCard`, `AppointmentCard`, `SlotChip`, `Stepper`, `Field`, `Timeline`, `Sheet`, dan `Toast`, serta halaman pratinjau `/dev/style-guide` khusus DEV.
- Merombak navigasi responsif: Navbar publik memakai burger + `Sheet` di `< 900px`; portal memakai sidebar `240px` (`≥ 1024px`), icon rail `64px` (`640–1023px`), dan bottom-nav (`< 640px`, maks 4 item; Admin memakai tombol "Lainnya" → `Sheet` 7 menu tanpa burger topbar; Student/Lecturer memakai 4 item langsung + burger akun).
- Menambahkan skrip kepatuhan otomatis `scripts/check-compliance.mjs` (`npm run check:rules`) dengan allowlist `px` berbasis selector (31 selector) dan memasang rangkaian uji unit Vitest + jsdom (`FD-17`, `FD-18` `APPROVED`).
- Menerapkan Style Guide v2.1 ke halaman publik (`Home`, `TakeQueue`, `TrackQueue`, `LobbyDisplay`, `PortalLogin`, `NotFound`) serta `Booking` & `MyAppointments` (`5f2366f`, status: diterima, belum diuji browser).

### Gelombang C1 — Konsistensi Portal Student & Lecturer (1 Des 2026)
- Memperbarui `DataTable` (wadah `.scroll`, header lengket, kolom angka rata kanan, rollback + `actionError` saat aksi baris gagal), `student/Dashboard.jsx` (data nyata dari service, `AppointmentCard`, `StatusBadge`, `EmptyState`), `LetterRequests.jsx` (`Field`, `Timeline`, banner revisi), `LecturerDashboard.jsx`, `LecturerAvailability.jsx` (`SlotChip` 5-state), `LecturerAppointments.jsx` (hanya Selesaikan & Batalkan dengan alasan wajib), dan `LecturerStudents.jsx` (`DataTable` + modal riwayat).

### Tahap P1 — Perbaikan 6 Temuan UAT Parsial Pemilik Proyek (2 Des 2026, commit `e1a12ca`..`5862926`)
1. **P1-1 Tombol:** Memperbaiki aturan CSS `.service-card-footer > a` yang sebelumnya menyusutkan tombol `"Ambil antrean"` menjadi `44×44px` hingga teks meluap; menambahkan aturan `check:rules` yang melarang `white-space: nowrap` & fixed `height` pada `.button*`.
2. **P1-2 Layanan publik:** Memfilter `/` dan `/queue` di lapisan UI (`src/constants/publicServices.js`) agar hanya **Informasi PMB** dan **Tata Usaha** yang tampil tanpa login; menangani `?service=` tak dikenal dan menjaga `?ref=` sebagai catatan referensi tanpa field NIM.
3. **P1-3 Tracking & mode demo:** Menambahkan catatan eksplisit mode demo `localStorage` pada `/track` saat kode tidak ditemukan (`VITE_API_MODE !== 'api'`), serta tombol **"Salin tautan pelacakan"** (Clipboard API + fallback) dan **"Bagikan"** (Web Share API kondisional) pada `TicketCard` di `/queue`.
4. **P1-4 `/display` & `usePolling`:** Menambahkan tautan **"Kembali ke beranda"** permanen di `/display`, indikator status koneksi nyata + `"Diperbarui HH:MM"`, dan sinkronisasi real-time antar-tab via `window` `'storage'` event (`smartcampus-*`) di `src/hooks/usePolling.js`.
5. **P1-5 Booking berbasis ketersediaan:** Mengganti input tanggal bebas di `Booking.jsx` menjadi pemilih tanggal yang hanya menampilkan tanggal dengan slot tersedia valid (rentang 4 minggu, bebas exception, ≥ 2 jam, bebas bentrok) beserta pintasan tanggal terdekat.
6. **P1-6 Sidebar sticky & scrollable:** Membuat `.portal-sidebar` sticky (`height: 100dvh; overflow-y: auto; overscroll-behavior: contain`) di desktop dan icon rail tablet dengan blok bawah `"Kembali ke beranda"` + `"Keluar"` menempel di bawah dan `scroll-margin` untuk fokus keyboard.
7. **P1-7 Dokumen:** Menambahkan Bagian 10 (`10.1`–`10.6`) ke `docs/UAT_CHECKLIST.md` dan `FD-21`..`FD-24` (`PROPOSED`) ke `docs/FLOW_DECISIONS.md`.

### Tahap P2 — Dashboard Admin, Notifikasi Penting, & Pengelolaan Notifikasi (3 Des 2026, commit `0b92702`..`264e1ed`)
1. **Agregat baca-saja & kontrak API:** Menambahkan seed riwayat 6 hari (`src/mocks/adminDashboardSeed.js`), `getAdminDashboardSummary` & `markNotificationRead` di `dashboardService.js`, `notificationSessionService.js`, `demo.js`, dan `http.js` (0 baris terhapus), serta `GET /api/admin/dashboard` (`PROPOSED`) di `API_CONTRACT.md`, `openapi.yaml`, dan `docs/fixtures/admin_dashboard.json`.
2. **Admin Dashboard (`/admin/dashboard`):** Mengganti dashboard lama dengan urutan ponsel **Perlu tindakan** (6 kondisi nyata dengan tautan berfilter ke `/admin/queues`, `/admin/letters`, `/admin/appointments`; kosong: *"Tidak ada yang perlu ditindak."*) → **Ringkasan hari ini** (4 angka bermakna tanpa ikon dekoratif/kartu pastel) → **5 Grafik SVG/CSS buatan sendiri** (`DashboardChart.jsx`, tanpa pustaka grafik baru, lengkap dengan `<figure>`, `<figcaption>`, `role="img"`, pola + warna token, dan tombol **"Lihat sebagai tabel"**), serta state loading, empty (tanpa angka palsu), dan error.
3. **Notifikasi penting & pengelolaan notifikasi:** Menambahkan `AttentionBanner` persisten (`role="alert"` khusus mendesak, `role="status"` lainnya) pada dashboard Student (surat siap diambil, revisi, appointment dibatalkan dosen) dan Lecturer (booking baru sejak login terakhir); menambahkan `NotificationToast` non-blokir pada `DashboardLayout` (polling 10 detik + `storage` event, durasi ≥ 10 detik, jeda saat hover/fokus, 1 per kejadian, deduplikasi sesi via `sessionStorage`); meningkatkan popover Bell (label screen reader jumlah belum dibaca + tombol **"Tandai dibaca"** per item dan **"Tandai semua dibaca"**).
4. **Tes & Dokumen:** Menambahkan 4 file uji unit baru (`AdminDashboard`, `AttentionBanner`, `NotificationToast`, `dashboardService` — total kini 22 file / 41 tes lulus), baris `10.7`–`10.10` di `UAT_CHECKLIST.md`, dan `FD-25`..`FD-27` (`PROPOSED`) di `FLOW_DECISIONS.md`.

---

## 5. Struktur Direktori Aktual

```text
smart-campus-frontend/
├── docs/
│   ├── API_CONTRACT.md              # Kontrak REST API (termasuk PROPOSED)
│   ├── FLOW_DECISIONS.md            # Catatan keputusan FD-01..FD-27
│   ├── FLOW_TESTS.md                # Matriks uji AT-01..AT-24
│   ├── PROGRES_DAN_ALUR_SISTEM.md   # Dokumen konteks & progres ini
│   ├── ROADMAP.md                   # Peta fase Frontend -> FE-FREEZE -> Backend
│   ├── SRS.md                       # Spesifikasi kebutuhan v1.2
│   ├── STYLE_GUIDE.md               # Design system v2.1 "Papan Panggil"
│   ├── style-guide.html             # Pratinjau interaktif Style Guide v2.1
│   ├── TRACEABILITY.md              # Pemetaan FR -> file -> AT
│   ├── UAT_CHECKLIST.md             # Daftar uji manual Bagian 1..10 (10.1..10.10)
│   ├── openapi.yaml                 # Spesifikasi OpenAPI 3.0.3
│   ├── sequences/                   # Diagram PlantUML SEQ-1..SEQ-6
│   └── fixtures/                    # 10 fixture JSON (termasuk admin_dashboard.json)
├── scripts/
│   └── check-compliance.mjs         # Pemeriksa otomatis (npm run check:rules)
└── src/
    ├── assets/illustrations/        # Illustrations.jsx (Loket, Kalender, Surat)
    ├── components/
    │   ├── auth/RequireRole.jsx     # Guard role UX (redirect login / 403)
    │   ├── ui/                      # 28 komponen UI (Button, Card, Field, Sheet,
    │   │                            # SlotChip, TicketCard, AppointmentCard,
    │   │                            # BoardPanggil, Stepper, Timeline, DataTable,
    │   │                            # AttentionBanner, DashboardChart,
    │   │                            # NotificationToast, StatusBadge, Modal, dll.)
    │   ├── __tests__/               # 20 file uji unit komponen & halaman (jsdom)
    │   ├── DashboardLayout.jsx      # Shell portal + Topbar + Bell + Toast + Sheet + Bottom-nav
    │   ├── Navbar.jsx               # Navbar publik + burger + Sheet (< 900px)
    │   └── Sidebar.jsx              # Sidebar sticky/scrollable (240px / 64px rail)
    ├── constants/
    │   ├── breakpoints.js           # sm: 640, nav: 900, lg: 1024
    │   ├── navigation.js            # Konfigurasi menu & pola Sheet per peran
    │   ├── publicServices.js        # Filter layanan publik (pmb, tu)
    │   └── status.js                # Peta status tunggal (queue, appointment, letter)
    ├── hooks/
    │   ├── usePolling.js            # Polling 10 dtk + pause saat hidden + storage sync
    │   └── __tests__/usePolling.test.jsx
    ├── layouts/                     # PublicLayout, StudentLayout, LecturerLayout, AdminLayout
    ├── mocks/                       # appointmentData, lecturerData, queueData, userData,
    │                                # adminDashboardSeed (riwayat 6 hari D-6..D-1)
    ├── pages/
    │   ├── public/                  # Home, TakeQueue, TrackQueue, LobbyDisplay
    │   ├── student/                 # StudentLogin, Dashboard, Booking, MyAppointments, LetterRequests
    │   ├── lecturer/                # LecturerLogin, LecturerDashboard, LecturerAvailability,
    │   │                            # LecturerAppointments, LecturerStudents
    │   ├── admin/                   # AdminLogin, Dashboard, QueueManagement, ScheduleManagement,
    │   │                            # AppointmentManagement, LetterManagement, UserManagement, Settings
    │   ├── dev/StyleGuidePage.jsx   # Khusus import.meta.env.DEV (/dev/style-guide)
    │   └── NotFound.jsx
    ├── routes/AppRoutes.jsx         # Route kanonik tunggal tanpa alias ganda
    ├── services/
    │   ├── adapters/                # demo.js, http.js, index.js (VITE_API_MODE=demo|api)
    │   ├── __tests__/dashboardService.test.js
    │   ├── api.js                   # Konfigurasi API_MODE & axios client
    │   ├── authService.js           # Sesi demo (smartcampus-auth-user)
    │   ├── demoStorage.js           # Pembungkus tunggal localStorage mode demo
    │   ├── queueService.js          # Antrean, Counter, tracking
    │   ├── availabilityService.js   # AvailabilityRule, Exception, slot 4 minggu
    │   ├── appointmentService.js    # Booking, cancel, complete, reschedule
    │   ├── letterService.js         # Pengajuan, revisi, status surat
    │   ├── notificationService.js   # Daftar & tandai semua dibaca
    │   ├── notificationSessionService.js # Mark single read, last-login, seen-toasts (sessionStorage)
    │   ├── dashboardService.js      # Agregat baca-saja Admin Dashboard
    │   └── settingsService.js       # Pengaturan operasional (termasuk no_show_minutes)
    ├── styles/                      # tokens.css, global.css, components.css, forms.css,
    │                                # public.css, dashboard.css, responsive.css
    └── utils/                       # clock.js (sumber tunggal Date/waktu), csvExport.js
```

---

## 6. Peta Route Kanonik & Peran (`src/routes/AppRoutes.jsx`)

| Area | Route Kanonik | Akses & Catatan |
|---|---|---|
| **Publik** | `/`, `/queue`, `/track`, `/track/:code`, `/display` | Tanpa login. `/queue` mendukung `?service=pmb\|tu` dan `?ref=<nomor_surat>` (catatan referensi saja). |
| **Student** | `/student/login`, `/student` (→ `dashboard`), `/student/dashboard`, `/student/booking`, `/student/appointments`, `/student/letters` | Dilindungi `RequireRole role="student"`. |
| **Lecturer** | `/lecturer/login`, `/lecturer` (→ `dashboard`), `/lecturer/dashboard`, `/lecturer/availability`, `/lecturer/appointments`, `/lecturer/students` | Dilindungi `RequireRole role="lecturer"`. |
| **Admin** | `/admin/login`, `/admin` (→ `dashboard`), `/admin/dashboard`, `/admin/queues`, `/admin/schedules`, `/admin/appointments`, `/admin/letters`, `/admin/users`, `/admin/settings` | Dilindungi `RequireRole role="admin"`. `/admin/queues`, `/admin/letters`, `/admin/appointments` membaca query `?status=` (dan `?section=counters` di queues). |
| **Dev Only** | `/dev/style-guide` | Hanya aktif bila `import.meta.env.DEV`; tidak tampil di navbar/sidebar dan tidak masuk build produksi. |
| **Fallback** | `*` | Menampilkan `NotFound.jsx`. |

---

## 7. Alur Sistem, Penyimpanan Demo, & Akun Demo

### Kunci Penyimpanan Browser (Mode Demo — `VITE_API_MODE=demo`)
Seluruh penyimpanan demo hanya berada di `localStorage` dan `sessionStorage` browser lokal (sehingga **data tidak tersinkronisasi lintas perangkat/browser berbeda** sebelum Backend Laravel tersedia; sinkronisasi real-time lintas tab bekerja di jendela browser biasa yang sama melalui event `storage`).

- `localStorage` (prefix `smartcampus-`):
  - `smartcampus-auth-user` — akun demo aktif (`authService.js`).
  - `smartcampus-queues`, `smartcampus-daily-sequences`, `smartcampus-counters` — antrean, nomor urut harian per layanan, dan daftar loket.
  - `smartcampus-last-track-code` — kode lacak terakhir di halaman `/track`.
  - `smartcampus-lecturer-availability`, `smartcampus-appointments` — aturan/exception dosen & daftar appointment.
  - `smartcampus-letters` — daftar pengajuan surat keterangan aktif.
  - `smartcampus-notifications`, `smartcampus-settings` — notifikasi in-app & pengaturan sistem.
  - `smartcampus-last-login-<role>` — stempel waktu login sebelumnya untuk mendeteksi booking baru dosen.
- `sessionStorage`:
  - `smartcampus-seen-toasts-<role>` — daftar ID notifikasi yang sudah pernah ditampilkan sebagai toast pada sesi tab saat ini agar tidak berulang.

### Akun Demo (`src/mocks/userData.js`)

| Peran | Email | Kata Sandi |
|---|---|---|
| **Student** | `student@smartcampus.test` | `student123` |
| **Lecturer** | `lecturer@smartcampus.test` | `lecturer123` |
| **Admin** | `admin@smartcampus.test` | `admin123` |

---

## 8. Panduan Cepat & Pekerjaan Tersisa untuk AI Generatif / Pengembang Berikutnya

### Perintah Verifikasi Utama
```powershell
npm run dev           # Jalankan server lokal (http://localhost:5173)
npm run check:rules   # Pemeriksa aturan token/px/API/tombol (wajib PASSED)
npm test              # Rangkaian uji unit Vitest (jsdom) — saat ini 22 file / 41 tes
npm run build         # Build produksi Vite
npm run lint          # Oxlint (dijalankan di terminal pemilik proyek bila sandbox memblokir)
```

### Hal yang Belum Selesai (Urutan Langkah Berikutnya)
1. **UAT Manual di Browser Nyata oleh Pemilik Proyek:** Menjalankan `docs/UAT_CHECKLIST.md` secara penuh (termasuk Bagian 1–9 serta Bagian 10 baris `10.1`–`10.10` untuk P1 & P2, `Booking.jsx`, `MyAppointments.jsx`, dan `npm run lint`), lalu memperbaiki temuan jika ada.
2. **Keputusan Pemilik atas Entri `PROPOSED`:** Meninjau dan menyetujui/menolak `FD-19`..`FD-27` di `docs/FLOW_DECISIONS.md` (termasuk kontrak `GET /api/admin/dashboard`), serta memutuskan item terbuka `FD-09` (`OQ-02` & `OQ-09`).
3. **Gelombang C2 & C3 (Pembersihan Akhir Frontend):** Audit halaman Admin operasional tersisa bila diperlukan (C2), serta pembersihan kelas CSS usang dan penghapusan paket `tailwindcss` & `@tailwindcss/vite` dari `package.json` setelah `grep` memastikan 0 penggunaan utilitas Tailwind (C3).
4. **Frontend Freeze (`FE-FREEZE`):** Setelah UAT browser & lint lolos, catat entri `FE-FREEZE` berstatus `APPROVED` di `docs/FLOW_DECISIONS.md` sebelum memulai pengembangan Backend Laravel yang mengimplementasikan `docs/openapi.yaml` dan mengganti `VITE_API_MODE=api`.
