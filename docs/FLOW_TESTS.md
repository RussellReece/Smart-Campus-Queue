# FLOW_TESTS.md — Verifikasi Acceptance Test (SRS v1.2 Bagian 15)

Tanggal: 2026-11-24  
Status yang digunakan: `Terverifikasi browser`, `Terverifikasi kode (file:baris)`, `Belum diuji`.  
*(Catatan: Pengujian interaktif di browser belum dijalankan karena Chrome DevTools `DevToolsActivePort` tidak terhubung; oleh karena itu seluruh butir berstatus `Terverifikasi kode` atau `Belum diuji`.)*

---

## 1. Acceptance Tests (AT-01..AT-24 — Sesuai SRS v1.2 Bagian 15)

| ID | Skenario (SRS 15) | Kriteria Lulus (SRS 15) | Status | Bukti Kode (`file:baris`) |
|---|---|---|---|---|
| **AT-01** | Guest submit form antrean valid | Tiket dibuat, nomor unik, status `waiting` | Terverifikasi kode | `src/pages/public/TakeQueue.jsx:39-67`, `src/services/adapters/demo.js:343-402` |
| **AT-02** | Field wajib kosong | Tiket tidak dibuat; error pada field terkait | Terverifikasi kode | `src/services/adapters/demo.js:349-357`, `src/pages/public/TakeQueue.jsx:197-229` |
| **AT-03** | Tracking kode valid | Status terkini tampil | Terverifikasi kode | `src/pages/public/TrackQueue.jsx:27-89`, `src/services/adapters/demo.js:405-445` |
| **AT-04** | Tracking kode invalid | Pesan tidak ditemukan yang aman | Terverifikasi kode | `src/services/adapters/demo.js:407-419`, `src/pages/public/TrackQueue.jsx:68-77` |
| **AT-05** | Student login valid | Masuk Student Dashboard | Terverifikasi kode | `src/components/ui/PortalLogin.jsx:21-31`, `src/routes/AppRoutes.jsx:44-56` |
| **AT-06** | Student akses Admin route/API | Ditolak di Frontend dan Backend | Terverifikasi kode (FE); Belum diuji (BE) | `src/components/auth/RequireRole.jsx:12-39`, `src/routes/AppRoutes.jsx:75-89` |
| **AT-07** | Booking slot tersedia | Appointment tersimpan dengan status awal `confirmed` | Terverifikasi kode | `src/pages/student/Booking.jsx:39-69`, `src/services/adapters/demo.js:750-820` |
| **AT-08** | Dua booking pada slot sama bersamaan | Maksimal kapasitas slot (1) yang berhasil | Terverifikasi kode (mock sinkron); Belum diuji (konkurensi BE) | `src/services/adapters/demo.js:790-797` |
| **AT-09** | Availability bentrok | Backend menolak dan UI menjelaskan alasan | Terverifikasi kode | `src/services/adapters/demo.js:659-672`, `src/pages/lecturer/LecturerAvailability.jsx:57-73` |
| **AT-10** | Hapus slot yang sudah dibooking | Ditolak atau melalui workflow penanganan ("Batalkan dan Beri Tahu") | Terverifikasi kode | `src/services/adapters/demo.js:709-744`, `src/pages/admin/ScheduleManagement.jsx:69-81` |
| **AT-11** | Student submit surat valid | Status `submitted` | Terverifikasi kode | `src/pages/student/LetterRequests.jsx:36-44`, `src/services/adapters/demo.js:908-928` |
| **AT-12** | Admin ubah surat ke `revision` | Status dan catatan dapat dilihat Student | Terverifikasi kode | `src/pages/admin/LetterManagement.jsx:23-35`, `src/pages/student/LetterRequests.jsx:144-149` |
| **AT-13** | Admin panggil antrean | Status menjadi `called` | Terverifikasi kode | `src/pages/admin/QueueManagement.jsx:75-85`, `src/services/adapters/demo.js:474-518` |
| **AT-14** | Viewport 320–1440px | Tidak ada overflow tak disengaja | Belum diuji (browser) | CSS media queries di `src/styles/responsive.css:1-123` |
| **AT-15** | API gagal/offline | Error state tampil; UI tidak mengklaim sukses | Terverifikasi kode | `src/services/adapters/http.js:23-69`, `src/pages/public/TakeQueue.jsx:55-64` |
| **AT-16** | Dua Admin melakukan call-next bersamaan pada Counter yang sama | Satu transaksi memperoleh tiket; tidak ada tiket ganda atau >1 tiket aktif pada Counter | Terverifikasi kode (mock sinkron); Belum diuji (konkurensi BE) | `src/services/adapters/demo.js:481-491` |
| **AT-17** | Guest membuat tiket PMB/TU | `display_number` berurutan per layanan/tanggal; `ticket_code` acak 8 karakter dan tidak dapat ditebak dari `display_number` | Terverifikasi kode | `src/services/adapters/demo.js:236-267, 369-375` |
| **AT-18** | Guest membuka `/display` dan `/track/:code` | Lobby menampilkan panggilan + Counter dan 4 berikutnya tanpa data pribadi; tracking polling 10 detik | Terverifikasi kode | `src/pages/public/LobbyDisplay.jsx:10-21`, `src/hooks/usePolling.js:1-47` |
| **AT-19** | No-show setelah dipanggil | Setelah 3 menit, recall maksimal 2; kemudian status `skipped`; requeue hanya satu kali | Terverifikasi kode | `src/pages/admin/QueueManagement.jsx:29-37, 211-225`, `src/services/adapters/demo.js:520-628` |
| **AT-20** | Student booking slot yang baru saja dipesan orang lain | Slot lock/transaksi mencegah double booking; request kedua menerima conflict `409` | Terverifikasi kode (mock sinkron); Belum diuji (konkurensi BE) | `src/services/adapters/demo.js:790-797` |
| **AT-21** | Lecturer menutup booked slot tanpa alasan | Request ditolak (`422`); dengan alasan, appointment `cancelled_by_lecturer` dan Student menerima notifikasi | Terverifikasi kode | `src/services/adapters/demo.js:709-744`, `src/pages/lecturer/LecturerAvailability.jsx:103-118` |
| **AT-22** | Student cancel appointment kurang dari 2 jam sebelum mulai | Request ditolak dengan alasan aturan pembatalan | Terverifikasi kode | `src/services/adapters/demo.js:836-845`, `src/pages/student/MyAppointments.jsx:30-39` |
| **AT-23** | Student submit ulang surat dari `revision` | Pengajuan kembali diproses dan status history / `resubmission_count` tersimpan | Terverifikasi kode | `src/services/adapters/demo.js:930-957`, `src/pages/student/LetterRequests.jsx:51-59` |
| **AT-24** | Surat berstatus `ready_for_pickup` | Student dapat mengambil antrean TU dengan referensi surat; setelah diambil status `completed` | Terverifikasi kode | `src/pages/student/LetterRequests.jsx:153-159`, `src/pages/admin/LetterManagement.jsx:115-122` |

---

## 2. Skenario Tambahan (`XT-nn`)

| ID | Skenario Tambahan | Hasil yang Diharapkan | Status | Bukti Kode (`file:baris`) |
|---|---|---|---|---|
| **XT-01** | Cegah submit ganda pada `/queue` | Tombol `disabled` saat submit + `idempotency_key` | Terverifikasi kode | `src/pages/public/TakeQueue.jsx:40-53`, `src/services/adapters/demo.js:359-363` |
| **XT-02** | Rate limit `429` pada `/queue` & `/track` | Menampilkan pesan "Terlalu banyak permintaan. Coba lagi beberapa saat." | Terverifikasi kode | `src/pages/public/TakeQueue.jsx:57-59`, `src/pages/public/TrackQueue.jsx:62-66` |
| **XT-03** | Student batal surat (`cancelled_by_student`) | Surat belum selesai dapat dibatalkan dengan `StatusHistory` | Terverifikasi kode | `src/services/adapters/demo.js:959-977`, `src/pages/student/LetterRequests.jsx:165-169` |
| **XT-04** | Admin kelola Counter (tambah, aktif/nonaktif) | Counter tersimpan dan muncul pada pilihan loket | Terverifikasi kode | `src/pages/admin/QueueManagement.jsx:124-141`, `src/services/adapters/demo.js:455-472` |
| **XT-05** | Admin filter & CSV export (Antrean & Appointment) | Filter tanggal/layanan/status dan unduh CSV | Terverifikasi kode | `src/pages/admin/QueueManagement.jsx:143-158`, `src/pages/admin/AppointmentManagement.jsx:27-43` |
| **XT-06** | Notifikasi in-app (lonceng Topbar) | Menampilkan event antrean dipanggil, booking, pembatalan, perubahan status surat | Terverifikasi kode | `src/components/DashboardLayout.jsx:65-138`, `src/services/adapters/demo.js:285-302` |
| **XT-07** | Keyboard, focus ring, dan `prefers-reduced-motion` | Navigasi Tab, focus ring terlihat, informasi utuh saat animasi dimatikan | Belum diuji (browser) | `src/styles/global.css:49-103` |
