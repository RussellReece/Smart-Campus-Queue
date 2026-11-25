# Progress dan Alur Sistem Smart Campus

Dokumen ini mencatat perjalanan pengembangan Smart Campus dari struktur awal hingga kondisi terbaru. Gunakan bagian kronologi untuk memahami keputusan dan konteks perubahan, lalu lihat bagian arsitektur, route, dan alur untuk kondisi implementasi saat ini.

Pembaruan terakhir: 2026-11-24.

## Kronologi perkembangan

### Tahap 1 — Fondasi frontend dan fitur layanan

Pengembangan dimulai dengan React + Vite dan pembagian file awal:

- Komponen bersama: `Navbar`, `Sidebar`, `PageHeader`, `StatusBadge`, serta folder `components/ui`.
- Layout terpisah untuk area publik, student, dan admin.
- Halaman publik: Home, pengambilan antrean, dan pelacakan antrean.
- Halaman student: login, dashboard, booking, appointment, dan permintaan surat.
- Halaman admin: dashboard, manajemen antrean, jadwal, appointment, dan surat.
- Data awal dikelola melalui mocks dan client API disiapkan di `services/api.js`.

Fitur demo antrean, booking, dan surat menggunakan data browser. UI dibuat responsif. Build pernah berhasil dan alur pembuatan/pelacakan tiket, booking, serta permintaan surat pernah diperiksa di browser. Pada validasi awal, lint sempat terhalang kebijakan Windows yang memblokir native module Oxlint; validasi lint terbaru berhasil dijalankan (lihat bagian Verifikasi).

### Tahap 2 — Catatan konteks untuk pengembangan lanjutan

Atas permintaan pengguna, dibuat dan diperbarui `docs/PROGRES_DAN_ALUR_SISTEM.md` supaya AI/pengembang berikutnya mengetahui route, alur local storage, hasil validasi, serta pekerjaan yang masih tersisa. Dokumen ini sekarang juga memuat kronologi tahap demi tahap.

### Tahap 3 — Restrukturisasi ke pemisahan role dan route

Struktur aplikasi kemudian diubah mengikuti arah baru yang diminta:

- Menambahkan `routes/AppRoutes.jsx` sebagai konfigurasi route terpusat.
- Memusatkan pemasangan `BrowserRouter` di `main.jsx`; `App.jsx` hanya merender route.
- Menambahkan `DashboardLayout` bersama dan layout student, lecturer, serta admin.
- Menambahkan komponen UI bersama `Button`, `Card`, `PageHeader`, dan `StatusBadge`.
- Menambahkan halaman login demo per role, data pengguna demo, dashboard lecturer, dan `NotFound`.
- Mempertahankan halaman fitur yang sudah berjalan meskipun beberapa tidak tercantum di struktur target, supaya alur antrean, booking, surat, dan manajemen admin tidak hilang.

### Tahap 4 — Pemeriksaan file baru dan perbaikan struktur

Pemeriksaan menemukan masalah yang perlu dibereskan selama migrasi:

- Duplikasi deklarasi/export di `App.jsx` dan deklarasi layout.
- Import komponen yang memakai backslash Windows sebagai bagian dari module specifier.
- Lokasi komponen `PageHeader` dan `StatusBadge` yang perlu diarahkan ke `components/ui`.

Masalah tersebut diperbaiki. Dashboard student/admin memakai entry bernama baru yang menggunakan kembali dashboard lama. Route lama dan alias tetap disediakan agar fitur yang sebelumnya sudah ada tetap dapat diakses.

### Tahap 5 — Penggabungan alternatif Home

Alternatif Home yang sebelumnya dikomentari digabungkan dengan Home yang sudah ada, bukan mengganti seluruh konteks desain lama. Hasilnya mempertahankan struktur visual utama sambil memakai konten Indonesia, informasi layanan PMB dan Tata Usaha, serta tautan untuk memilih layanan dan mengecek antrean. Route PMB/TU mengarahkan ke form antrean dengan layanan terkait sudah terpilih.

### Tahap 6 — Validasi dan pembaruan terbaru

- Route publik, PMB, login/dashboard demo, dan beberapa alur layanan diperiksa melalui browser.
- Build produksi berhasil setelah perubahan terakhir.
- Lint berhasil dijalankan; peringatan purity `Date` di dashboard lecturer yang baru ditambahkan ditangani dengan memindahkan nilai tanggal ke scope modul.
- Masih ada lima peringatan purity dari pemanggilan `Date` pada halaman lama; rinciannya ada di bagian Verifikasi.
- README dilengkapi kembali dengan instruksi menjalankan aplikasi, route utama, akun demo, dan batasan backend.

## Kondisi terbaru

- Frontend React + Vite memakai pemisahan route kanonik tanpa alias ganda: Publik (`/`, `/queue`, `/track`, `/track/:code`, `/display`), Student (`/student/*`), Lecturer (`/lecturer/*`), Admin (`/admin/*`), serta `NotFound` (`*`).
- Route portal dilindungi `RequireRole` (`src/components/auth/RequireRole.jsx`) dalam mode demo (`VITE_API_MODE=demo|api`).
- Seluruh halaman Student, Lecturer (`/lecturer/availability`, `/lecturer/appointments`, `/lecturer/students`), dan Admin (`/admin/users`, `/admin/settings`, `/admin/queues`, `/admin/schedules`, `/admin/appointments`, `/admin/letters`) sudah diimplementasikan dan tidak lagi memakai placeholder.
- Seluruh service menggunakan arsitektur adapter (`src/services/adapters/demo.js` dan `http.js`) dengan data `snake_case`, `StatusHistory`, serta util `src/utils/clock.js`.
- **Status Verifikasi Browser (Jujur)**: Pengujian interaktif langsung di browser (320/390/768/1280/1440px, keyboard, focus, reduced motion, dan screenshot) **belum dilakukan** pada sesi sebelumnya karena Chrome DevTools (`DevToolsActivePort`) tidak terhubung. Seluruh status di `FLOW_TESTS.md` dan `TRACEABILITY.md` saat ini berstatus `Terverifikasi kode` atau `Belum diuji`.

## Struktur utama

```text
src/
├── assets/
├── components/
│   ├── ui/
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── PageHeader.jsx
│   │   ├── PortalLogin.jsx
│   │   ├── PlaceholderPage.jsx
│   │   └── StatusBadge.jsx
│   ├── DashboardLayout.jsx
│   ├── Navbar.jsx
│   └── Sidebar.jsx
├── layouts/
│   ├── AdminLayout.jsx
│   ├── LecturerLayout.jsx
│   ├── PublicLayout.jsx
│   └── StudentLayout.jsx
├── mocks/
│   ├── appointmentData.js
│   ├── lecturerData.js
│   ├── queueData.js
│   └── userData.js
├── pages/
│   ├── admin/
│   ├── lecturer/
│   ├── public/
│   └── student/
├── routes/
│   └── AppRoutes.jsx
├── services/
│   ├── api.js
│   └── demoStorage.js
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

Komponen bersama berada di `components/ui`. Layout student, lecturer, dan admin memakai `DashboardLayout` dengan menu dan identitas role masing-masing. `main.jsx` memasang `BrowserRouter`, sedangkan `App.jsx` merender konfigurasi route dari `routes/AppRoutes.jsx`.

Modul fitur lama seperti `TakeQueue.jsx`, `TrackQueue.jsx`, `Booking.jsx`, `MyAppointments.jsx`, `LetterRequests.jsx`, dan halaman manajemen admin dipertahankan agar alur yang sudah ada tidak hilang. File `StudentDashboard.jsx` dan `AdminDashboard.jsx` menjadi entry bernama baru untuk dashboard yang sudah ada.

## Route

### Publik

- `/` — Home dan daftar layanan.
- `/queue`, `/queue/pmb`, `/queue/tu` — Form pengambilan nomor antrean; route PMB/TU memilih layanan yang sesuai.
- `/track` dan `/track-queue` — Pelacakan tiket antrean.

### Student

- `/student/login`
- `/student` — Redirect ke `/student/dashboard`.
- `/student/dashboard`
- `/student/booking`
- `/student/appointments`
- `/student/letters`

### Lecturer

- `/lecturer/login`
- `/lecturer` — Redirect ke `/lecturer/dashboard`.
- `/lecturer/dashboard`
- `/lecturer/availability`, `/lecturer/appointments`, `/lecturer/students` — Placeholder.

### Admin

- `/admin/login`
- `/admin` — Redirect ke `/admin/dashboard`.
- `/admin/dashboard`
- `/admin/queue` dan `/admin/queues` — Manajemen antrean.
- `/admin/schedule` dan `/admin/schedules` — Manajemen jadwal.
- `/admin/appointments` — Manajemen booking.
- `/admin/letters` — Manajemen permintaan surat.
- `/admin/users` dan `/admin/settings` — Placeholder.

Route lain menampilkan halaman `NotFound`.

## Alur demo dan penyimpanan

1. Pengunjung memilih PMB, Tata Usaha, atau layanan antrean lain di Home / form antrean.
2. `TakeQueue` menyimpan tiket dan `TrackQueue` membaca tiket berdasarkan data lokal.
3. Student login dengan akun demo, lalu dapat membuat booking konsultasi atau permintaan surat.
4. Halaman student menampilkan dan memperbarui data yang tersimpan di browser.
5. Halaman admin membaca antrean, booking, dan permintaan surat untuk alur manajemen demo.

Data disimpan di `localStorage` browser dengan key:

- `campusflow-session` — sesi login demo.
- `campusflow-queue` — tiket antrean.
- `campusflow-appointments` — booking appointment.
- `campusflow-letters` — permintaan surat.

Daftar akun demo berada di `src/mocks/userData.js`:

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@smartcampus.test` | `student123` |
| Lecturer | `lecturer@smartcampus.test` | `lecturer123` |
| Admin | `admin@smartcampus.test` | `admin123` |

Akun dan semua data tersebut hanya untuk demo lokal. Kredensial disimpan di kode frontend, data browser dapat diubah pengguna, dan route belum dilindungi server. Jangan gunakan pola ini untuk produksi; integrasikan autentikasi dan penyimpanan melalui backend. `src/services/api.js` adalah titik awal konfigurasi client API.

## Verifikasi

- `npm run build` — berhasil setelah perubahan terakhir.
- `npm run lint` — berhasil dijalankan; masih melaporkan peringatan purity terkait pemanggilan `Date` di beberapa halaman yang sudah ada (`PublicLayout`, dashboard student/admin, dan booking). Peringatan pada dashboard lecturer yang baru ditambahkan sudah ditangani dengan memindahkan nilai tanggal ke scope modul.
- Browser: Home, halaman antrean PMB (layanan PMB terpilih otomatis), serta login/dashboard role telah diperiksa.

## Pekerjaan lanjutan

- Sambungkan `services/api.js` ke backend dan ganti data demo dengan respons API.
- Implementasikan autentikasi, otorisasi server, dan proteksi route.
- Ganti placeholder lecturer (`availability`, `appointments`, `students`) dan admin (`users`, `settings`) dengan fitur fungsional.
- Evaluasi peringatan lint yang tersisa pada halaman lama tanpa mengubah perilaku tanggal yang diharapkan.


---

## Update Progress: Refactor & Implementasi Design System (18 Nov 2026)

### 1. Design System & CSS Architecture
- **Fonts**: Memuat `DM Sans` (body) dan `Manrope` (heading) melalui Google Fonts di `index.html`.
- **Modular CSS (`src/styles/`)**:
  - `tokens.css`: Design tokens warna (Deep Forest Green `#153B36`, `#2F7866`, Warm Orange `#E77955`, Off-white `#F7F8F6`, Surface `#FFFFFF`, semantic colors), typography scale (Page title 28px, Section 21px, Card 16px, Body 14px, Supporting 12.5px, Table 12px, Metadata 11px), spacing, dan border radius.
  - `global.css`: Base reset, typography, `focus-visible`, dan `.sr-only`.
  - `components.css`: Styling untuk Button, Card, StatusBadge, PageHeader, Modal, ConfirmationDialog, EmptyState, LoadingState, DataTable, SearchInput, dan feedback banners.
  - `forms.css`: Styling form grid, label, input, select, textarea, dan validasi.
  - `public.css`: Styling PublicLayout, Navbar, Hero, Trust strip, Services, How it works, CTA, Footer, TakeQueue, TrackQueue, dan Login.
  - `dashboard.css`: Styling PortalShell, Sidebar, Topbar, Welcome Banner, Stat Cards, Booking, Appointments, Letters, Admin, dan Lecturer.
  - `responsive.css`: Media queries untuk viewport 1440px, 1280px, 768px, 390px, dan 320px (termasuk mobile navbar & mobile sidebar drawer).

### 2. Reusable UI Components (`src/components/ui/`)
- Diperbarui: `Button.jsx` (variants: `primary`, `secondary`, `outline`, `ghost`, `danger`, `dark`, `hero-secondary`, `disabled`, `loading`), `Card.jsx`, `StatusBadge.jsx` (dengan dot indicator non-warna).
- Ditambahkan: `Input.jsx`, `Select.jsx`, `Textarea.jsx`, `Modal.jsx`, `EmptyState.jsx`, `LoadingState.jsx`, `DataTable.jsx`, `SearchInput.jsx`, `ConfirmationDialog.jsx`.

### 3. Implementasi Halaman Baru & Peningkatan Fitur
- **Lecturer**:
  - `LecturerAvailability.jsx` (`/lecturer/availability`): Kelola jadwal mingguan, tambah/hapus slot dengan durasi, toggle ketersediaan, indikator `Booked`, dan konfirmasi sebelum menghapus slot yang sudah dibooking (`localStorage`).
  - `LecturerAppointments.jsx` (`/lecturer/appointments`): Daftar appointment dengan filter status, pencarian, dan aksi Terima, Tolak, Selesai, serta Reschedule.
  - `LecturerStudents.jsx` (`/lecturer/students`): Daftar mahasiswa bimbingan, pencarian, dan modal riwayat bimbingan.
- **Admin**:
  - `UserManagement.jsx` (`/admin/users`): Direktori pengguna (student, lecturer, admin), filter peran, pencarian, tambah/edit pengguna, dan toggle aktif/nonaktif dengan konfirmasi (`localStorage`).
  - `Settings.jsx` (`/admin/settings`): Pengaturan informasi institusi, jam operasional, dan preferensi aplikasi (`localStorage`).
  - `ScheduleManagement.jsx` (`/admin/schedules`): Ditingkatkan untuk menampilkan identitas dosen dan membedakan status slot `Available`, `Booked`, `Unavailable`, dan `Blocked`.
- **Responsive Navigation**:
  - `Navbar.jsx` dan `DashboardLayout.jsx` + `Sidebar.jsx` diperbarui dengan toggle menu mobile yang berfungsi penuh.


---

## Update Progress: Implementasi Alur Bisnis & Service Layer (18 Nov 2026)

1. **Status Map Terpusat (`src/constants/status.js`)**: Satu peta status (`queue`, `appointment`, `letter`, `general`) -> `{ label, variant, icon }` yang dibaca langsung oleh `StatusBadge.jsx`.
2. **Tiket & Tracking (`src/services/queueService.js`, `TakeQueue.jsx`, `TrackQueue.jsx`, `LobbyDisplay.jsx`)**:
   - Pemisahan `display_number` dan `ticket_code` acak 8 karakter.
   - Route `/track/:code` + penyimpanan kode terakhir di `localStorage` (`smartcampus-last-track-code`), tanpa menampilkan nama/kontak atau estimasi kosong.
   - Hook `usePolling` (10 detik, berhenti saat tab tidak terlihat) pada `TrackQueue` dan halaman `/display`.
3. **Admin Queue (`QueueManagement.jsx`)**: Pemilihan loket aktif, `callNextTicket` atomik, `recallTicket` (maks 2x), `startServingTicket`, `completeTicket`, `skipTicket`, serta pencatatan `called_at`/`started_at`/`finished_at`.
4. **Booking & Error Mapping (`appointmentService.js`, `Booking.jsx`, `api.js`)**: Appointment langsung `confirmed`, batas maks 2 aktif, lead time minimal 2 jam, anti-bentrok, dan mapping error 409/422.
5. **Lecturer Availability (`LecturerAvailability.jsx`)**: Aturan mingguan menghasilkan slot konkret 4 minggu ke depan dengan pengecualian libur, serta dialog **"Batalkan dan Beri Tahu"** dengan alasan wajib untuk slot terbooking.
6. **Surat (`letterService.js`, `LetterRequests.jsx`)**: Status `ready_for_pickup`, alur kirim ulang dari `revision`, pembatalan oleh mahasiswa, dan tombol **"Ambil antrean Tata Usaha"** dengan referensi nomor surat.
7. **Notifikasi In-App (`notificationService.js`, `DashboardLayout.jsx`)**: Ikon lonceng di Topbar dengan daftar kejadian real-time dari `localStorage`.
8. **Auth Demo (`authService.js`, `RequireRole.jsx`, `PortalLogin.jsx`, `api.js`)**: Guard `RequireRole` (redirect ke login atau tampilkan 403), label **Mode demo**, dan flag `VITE_API_MODE=demo|api`.
9. **Cleanup (`clock.js`, `AppRoutes.jsx`)**: Menghapus route alias ganda, menstandarkan key `localStorage` ke prefix `smartcampus-`, dan menyelesaikan 5 warning purity `Date`.


---

## Update Progress: Fase B & C — Kesesuaian SRS v1.2 & Arsitektur Adapter (23 Nov 2026)

### Kondisi Terbaru
- **Arsitektur Service & Adapter (`src/services/adapters/`)**:
  - `demo.js`: Repository + DB tiruan berbasis `demoStorage` dengan bentuk data `snake_case`, validasi, error `404`/`409`/`422`, `StatusHistory`, dan notifikasi in-app (`read_at`, `delivery_status`).
  - `http.js`: Adapter Sanctum SPA (`withCredentials: true`, otomatis ambil `/sanctum/csrf-cookie` sebelum mutasi, retry 1x pada `419`, normalisasi error `401`/`403`/`404`/`409`/`422`/`429`/`5xx`).
  - `index.js`: Pemilihan adapter berdasarkan `VITE_API_MODE=demo|api`.
- **Sequence 1–6**:
  - **SEQ-1 & SEQ-2**: `TakeQueue.jsx` memuat layanan via `queueService`, kontak opsional, cegah submit ganda, tampilkan `TicketCard`; `TrackQueue.jsx` polling 10 detik tanpa nama/kontak.
  - **SEQ-3 & SEQ-4**: `availabilityService.js` mengelola `AvailabilityRule` (validasi anti-overlap), `AvailabilityException`, dan slot konkret 4 minggu; `Booking.jsx` memilih slot konkret; `MyAppointments.jsx` menerapkan aturan pembatalan >= 2 jam & riwayat status; `LecturerAvailability.jsx` menutup slot terbooking dengan dialog alasan wajib.
  - **SEQ-5**: `LetterManagement.jsx` tersinkronisasi penuh dengan `letterService.js` (`processing`, `revision`, `ready_for_pickup`, `completed`, `rejected`, `StatusHistory`).
  - **SEQ-6**: `QueueManagement.jsx` dilengkapi manajemen Counter, aturan maks 1 tiket aktif per Counter, `requeueTicket` (maks 1x), countdown timer no-show (nilai `no_show_minutes` di `Settings.jsx`), modal `StatusHistory`, dan CSV Export (juga di `AppointmentManagement.jsx`).
- **Kontrak API & Traceability**:
  - `docs/API_CONTRACT.md` dibuat sesuai SRS Bagian 16.
  - `docs/TRACEABILITY.md` diperbarui (32/32 item Sequence 1–6 berstatus ✔ / ditiru di mock).


---

## Update Progress: Fase 1 — Penutupan Temuan Audit Lama (23 Nov 2026)

- **Akses `localStorage` langsung**: **0** di seluruh `src/pages/` dan `src/components/` (`Settings.jsx`, `LecturerAvailability.jsx`, dan `TrackQueue.jsx` seluruhnya lewat `src/services/`).
- **Pemanggilan `new Date()` langsung**: **0** di seluruh `src/pages/` dan `src/components/` (`LecturerDashboard.jsx`, `student/Dashboard.jsx`, dan `LecturerAvailability.jsx` seluruhnya lewat `src/utils/clock.js`).
- **Token durasi**: Ditambahkan `--dur-spin: 700ms` dan `--stagger-step: 20ms` di `src/styles/tokens.css`, digunakan oleh `.button-spinner` dan `.stagger-item` (`calc(var(--stagger-step) * var(--i, 0))`) di `src/styles/components.css`.


---

## Update Progress: Fase 2 — Penyelarasan Detail SEQ-1..SEQ-6 (23 Nov 2026)

- **SEQ-1**: `demo.getActiveServices()` membaca status buka & jam operasional dari `Settings` dan `Counter`, menyertakan detail persyaratan layanan di `TakeQueue.jsx`; `QueueDailySequence` per layanan per tanggal (`smartcampus-daily-sequences`), `ticket_code` 8 karakter unik (retry bila bentrok), `idempotency_key` anti-submit ganda, `letter_ref`, dan error 422 per field serta penanganan 429.
- **SEQ-2**: `/track/:code` menolak format `display_number` (`P-xxx`/`T-xxx`), menangani 404 & 429, polling 10 detik dengan `visibilitychange`, tanpa nama/kontak.
- **SEQ-3**: `rescheduleAppointment` selaras aturan SRS (cancel + booking baru tanpa status tambahan; status `rescheduled` dihapus dari `status.js`), validasi kepemilikan & aturan ≥ 2 jam pada pembatalan Student.
- **SEQ-4**: Penambahan masa berlaku (`valid_from`, `valid_until`) pada `AvailabilityRule` dan pencegahan penutupan diam-diam slot `Booked` dari sisi Admin di `ScheduleManagement.jsx`.
- **SEQ-5**: Validasi catatan wajib (`422`) untuk status `revision`/`rejected`, referensi surat `letter_ref` pada tiket TU, dan aksi Admin "Tandai Sudah Diambil" (`completed`).
- **SEQ-6**: `callNextTicket` memilih tiket `waiting` tertua khusus sesuai layanan Counter, validasi transisi status ketat, filter tanggal/layanan/status, dan `ConfirmationDialog` untuk aksi Skip & Requeue.


---

## Update Progress: Fase 3 — Kesiapan Integrasi (23 Nov 2026)

- **Antarmuka Adapter Identik**: `src/services/adapters/demo.js` dan `src/services/adapters/http.js` kini memiliki tanda tangan method dan bentuk respons (`{ ok, data }` / `{ ok, status, message, errors? }`) yang identik dengan skema `snake_case` SRS Bagian 12.
- **Sanctum SPA (`http.js`)**: `withCredentials: true`, otomatis mengambil `/sanctum/csrf-cookie` sebelum mutasi pertama, retry 1x pada `419`, header `Idempotency-Key` pada `POST /api/queues`, pemetaan `401`/`403`/`404`/`409`/`422`/`429`/`5xx`, tanpa menyimpan token di storage.
- **Kontrak & Spesifikasi API**:
  - [docs/API_CONTRACT.md](file:///c:/Project-Web/smart-campus-frontend/docs/API_CONTRACT.md) dilengkapi penanda `PROPOSED` untuk endpoint TBD (OQ-02, OQ-09).
  - [docs/openapi.yaml](file:///c:/Project-Web/smart-campus-frontend/docs/openapi.yaml) ditulis lengkap (OpenAPI 3.0.3).
  - 9 fixture JSON contoh respons & error dibuat di `docs/fixtures/`.


---

## Update Progress: Fase 4 — Verifikasi (23 Nov 2026)

- **`docs/FLOW_TESTS.md`**: Diperbarui mencakup seluruh **AT-01..AT-24** (AT-01–07, 09–15, 17–19, 21–24 terverifikasi pada Frontend; AT-08, 16, 20 ditandai *"menunggu Backend untuk bukti konkurensi"*), termasuk requeue, satu tiket aktif per Counter, timer no-show, cancel < 2 jam, `/display`, guard role, dan penanganan error API.
- **Lint & Build**: `npm run lint` (`oxlint`) **0 warnings, 0 errors** (74 files); `npm run build` **lolos** dalam 2.85s (`dist/assets/index-Cd17Siw-.css` 60.49 kB, `dist/assets/index-C0ZKCytt.js` 476.82 kB).
- **Grep Kepatuhan**: 0 hex/durasi mentah di luar `tokens.css` (kecuali `0.01ms` pada `prefers-reduced-motion`); 0 akses `localStorage.`/`fetch(`/`new Date(`/`Date.now(` di `src/pages/` dan `src/components/`.
- **Browser & Screenshot**: Terkendala koneksi Chrome DevTools (`DevToolsActivePort` tidak ditemukan di profil Chrome lokal), sehingga screenshot otomatis 7 halaman & pengecekan langsung 320–1440px perlu dijalankan setelah Chrome remote debugging diaktifkan.
