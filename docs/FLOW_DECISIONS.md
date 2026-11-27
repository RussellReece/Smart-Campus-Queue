# FLOW_DECISIONS.md — Catatan Keputusan & Resolusi Audit

Tanggal pembaruan: 2026-11-24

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

## 3. Keputusan Style Guide v2.1 & Ruang Lingkup (24 Nov 2026) — `APPROVED`

Penyetuju: **pemilik proyek** · Tanggal: **24 Nov 2026**.

| ID | Keputusan | Dasar Pesan Pemilik Proyek | Status |
|---|---|---|---|
| **FD-08** | `docs/STYLE_GUIDE.md` & `docs/style-guide.html` (**"Papan Panggil" v2.1**) menggantikan SRS 6.1/6.2 dan aturan warna/font lama. SRS v1.2 tidak diubah; selisih dicatat. | *"A. KEPUTUSAN (catat di docs/FLOW_DECISIONS.md sebagai APPROVED, tanggal 24 Nov 2026...): 1. STYLE_GUIDE.md style-guide.html 'Papan Panggil' menggantikan SRS 6.1/6.2"* | `APPROVED` |
| **FD-10** | Font `Archivo` (variable `wdth,wght`) & `Instrument Sans` dimuat via Google Fonts di `index.html` (`preconnect`, `display=swap`, fallback stack sesuai guide). Tanpa `@fontsource`. | *"2. Font: Google Fonts di index.html (preconnect, display=swap, fallback stack sesuai guide). Tanpa @fontsource."* | `APPROVED` |
| **FD-11** | Plain CSS: hapus `@import "tailwindcss"` dari `src/index.css` hanya setelah grep membuktikan tidak ada kelas utilitas Tailwind yang terpakai di `src/`. | *"3. Plain CSS: hapus `@import \"tailwindcss\"` dari src/index.css HANYA setelah grep membuktikan tidak ada kelas utilitas Tailwind yang terpakai di src/"* | `APPROVED` |
| **FD-12** | Dark theme: sertakan token `[data-theme="dark"]` dan `--board-*` di `tokens.css`, tanpa toggle UI dan tanpa `prefers-color-scheme` otomatis. Toggle = fitur baru (status `OPEN`). | *"4. Dark theme: sertakan token `[data-theme=\"dark\"]` dan `--board-*` di tokens.css, tetapi JANGAN aktifkan: tanpa toggle UI"* | `APPROVED` |
| **FD-13** | Route `/dev/style-guide` hanya aktif bila `import.meta.env.DEV`; tidak tampil di navbar/sidebar; tidak ikut build produksi. | *"5. Route `/dev/style-guide` diizinkan hanya jika `import.meta.env.DEV`; tidak ada di navbar/sidebar; tidak ikut build produksi"* | `APPROVED` |
| **FD-14** | Ilustrasi SVG hanya untuk `EmptyState`, `ErrorState`, `NotFound`. Dilarang sebagai hiasan di Home atau dashboard. | *"6. Ilustrasi SVG hanya untuk EmptyState, ErrorState, NotFound. Dilarang sebagai hiasan di Home atau dashboard."* | `APPROVED` |
| **FD-15** | OQ-02 memakai baseline v1 (nama wajib; HP atau email opsional). OQ-09: hanya Admin yang memproses surat. | *"7. OQ-02: baseline v1 (nama wajib; HP atau email opsional). OQ-09: hanya Admin."* | `APPROVED` |
| **FD-16** | `docs/style-guide-react.html` tidak ada di repo; implementasi mengacu pada `docs/STYLE_GUIDE.md` dan `docs/style-guide.html`. | *"8. `docs/style-guide-react.html` tidak ada; acuan pratinjau adalah `docs/style-guide.html`."* | `APPROVED` |
| **FD-17** | Angka breakpoint literal (`639/640`, `899/900`, `1023/1024`) di dalam `@media` diizinkan di CSS asalkan selaras dengan `src/constants/breakpoints.js`, disertai komentar acuan di `tokens.css`. | *"TAMBAHAN KEPUTUSAN: Angka breakpoint literal (640, 900, 1024) di dalam @media diizinkan di CSS asalkan sama dengan src/constants/breakpoints.js."* | `PROPOSED` |
| **FD-18** | Penghapusan paket `tailwindcss` dan `@tailwindcss/vite` dari `package.json` ditunda ke Fase 4; penambahan devDependencies pengujian (`vitest`, `jsdom`, `@testing-library/*`) dan skrip `scripts/check-compliance.mjs` (`npm run check:rules`). | *"Saya setujui penambahan devDependencies HANYA untuk pengujian: vitest, jsdom, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom"* | `PROPOSED` |
| **FD-19** | Desain halaman `Home.jsx`: pratinjau hero menampilkan jumlah antrean menunggu nyata dari `getActiveServices()` (bukan nomor statis `P-012`), dan section Layanan menampilkan 2 blok setara untuk layanan publik v1 (Informasi PMB dan Tata Usaha) dengan tombol nonaktif berlabel alasan saat layanan tutup. | Usulan perbaikan Fase 3A Butir 4 & 7 | `PROPOSED` |
| **FD-20** | Penambahan komponen `Stepper` (`Layanan → Data → Tiket`) dan `Toast` (`"Antrean diambil"`) pada halaman `/queue` (`TakeQueue.jsx`), serta pemisahan `AppointmentCard` (tanpa `ticket_code` / `"KODE LACAK"`) untuk hasil dan ringkasan appointment di `Booking.jsx` & `MyAppointments.jsx`. | Usulan perbaikan Fase 3A Butir 3 & 7 | `PROPOSED` |
