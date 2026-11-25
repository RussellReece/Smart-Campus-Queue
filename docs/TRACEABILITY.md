# TRACEABILITY.md — Sequence 1–6 & FR Must (SRS v1.2 Bagian 7)

Tanggal: 2026-11-24  
Status yang digunakan: `Terverifikasi browser`, `Terverifikasi kode`, `Belum diuji`.

---

## Sequence 1 — Public Mengambil Tiket Antrean

| Langkah Diagram | FR / AT (SRS 7 & 15) | Bukti Kode (`file:baris`) | Status | Catatan |
|---|---|---|---|---|
| Memuat layanan aktif (`GET /api/services`) | FR-PUB-02, FR-PUB-03, AT-01 | `src/services/adapters/demo.js:321-340`, `src/pages/public/TakeQueue.jsx:23-26, 169-178` | Terverifikasi kode | Jam operasional & persyaratan layanan tampil sebelum submit |
| Validasi field wajib (nama wajib, kontak opsional), cegah submit ganda | FR-PUB-04, FR-PUB-10, FR-PUB-16, AT-02 | `src/services/adapters/demo.js:349-363`, `src/pages/public/TakeQueue.jsx:40-54, 197-229` | Terverifikasi kode | `isSubmitting` + `idempotency_key`; error 422 per field |
| `lockDailySequence` (`SELECT FOR UPDATE`) | FR-PUB-05, FR-PUB-11, AT-17 | `src/services/adapters/demo.js:273-282` | Terverifikasi kode (mock sinkron); Belum diuji (BE) | Ditiru sinkron di mock |
| Bentuk `display_number` & `ticket_code` acak 8 char | FR-PUB-05, FR-PUB-11, AT-17 | `src/services/adapters/demo.js:236-267, 369-375` | Terverifikasi kode | Prefix `P-`/`T-` + 8 karakter acak unik |
| `createTicket(status=waiting, counter_id=null)` + `StatusHistory` | FR-PUB-01, FR-PUB-06, NFR-17 | `src/services/adapters/demo.js:376-399` | Terverifikasi kode | `counter_id: null` |
| Tampilkan `TicketCard` & tautan `/track/:code` | FR-PUB-06, FR-PUB-07, AT-01 | `src/pages/public/TakeQueue.jsx:75-105` | Terverifikasi kode | — |

**Ringkasan Sequence 1:** Terverifikasi kode: 6 (1 menunggu bukti konkurensi BE) | Terverifikasi browser: 0 | Belum diuji: 0

---

## Sequence 2 — Guest Melacak Status Antrean & Lobby Display

| Langkah Diagram | FR / AT (SRS 7 & 15) | Bukti Kode (`file:baris`) | Status | Catatan |
|---|---|---|---|---|
| Buka `/track` atau `/track/:code` (hanya `ticket_code`) | FR-PUB-07, FR-PUB-12, AT-03, AT-04 | `src/routes/AppRoutes.jsx:39-40`, `src/services/adapters/demo.js:405-419` | Terverifikasi kode | Menolak format `display_number` (`P-012`) dengan 404 |
| Cari by `ticket_code` tanpa nama/kontak Guest | FR-PUB-12, FR-PUB-16, NFR-16, AT-03 | `src/services/adapters/demo.js:421-445` | Terverifikasi kode | Nama & kontak tidak dikembalikan ke publik |
| Tampilkan `TicketCard` (estimasi hanya bila data ada) | FR-PUB-09, AT-03 | `src/pages/public/TrackQueue.jsx:68-89`, `src/components/ui/TicketCard.jsx:1-46` | Terverifikasi kode | Tidak menampilkan angka estimasi kosong |
| Polling 10 detik (berhenti saat tab tidak terlihat) | FR-PUB-08, FR-PUB-13, NFR-13, AT-18 | `src/hooks/usePolling.js:1-47`, `src/pages/public/TrackQueue.jsx:35` | Terverifikasi kode | Pakai `visibilitychange` |
| Halaman read-only `/display` | FR-PUB-14, NFR-16, AT-18 | `src/pages/public/LobbyDisplay.jsx:1-147` | Terverifikasi kode | Nomor dipanggil/serving + Counter + 4 berikutnya tanpa data pribadi |

**Ringkasan Sequence 2:** Terverifikasi kode: 5 | Terverifikasi browser: 0 | Belum diuji: 0

---

## Sequence 3 — Student Booking & Pembatalan Appointment

| Langkah Diagram | FR / AT (SRS 7 & 15) | Bukti Kode (`file:baris`) | Status | Catatan |
|---|---|---|---|---|
| `GET /api/lecturers/{id}/slots` (slot konkret 4 minggu) | FR-STU-03, FR-STU-04, AT-07 | `src/services/availabilityService.js:10-14`, `src/pages/student/Booking.jsx:14-18, 125-145` | Terverifikasi kode | Membaca slot konkret dari `AvailabilityRule` & `Exception` |
| Validasi lead time ≥ 2 jam, maks 2 aktif, tidak overlap | FR-STU-06, AT-07, AT-20 | `src/services/adapters/demo.js:766-788` | Terverifikasi kode (mock sinkron); Belum diuji (BE) | Error `409`/`422` |
| `lockSlot` (`SELECT FOR UPDATE`) & tandai `booked` | FR-STU-05, AT-08, AT-20 | `src/services/adapters/demo.js:790-797` | Terverifikasi kode (mock sinkron); Belum diuji (BE) | Konkurensi nyata di Backend |
| `create(status=confirmed)` + `StatusHistory` + notifikasi Student & Lecturer | FR-STU-13, NFR-17, AT-07 | `src/services/adapters/demo.js:799-826` | Terverifikasi kode | Email disiapkan di Backend |
| Pembatalan Student (pemilik, `confirmed`, ≥ 2 jam sebelum mulai) + Reschedule | FR-STU-07, FR-STU-08, FR-STU-12, AT-22 | `src/services/adapters/demo.js:829-904`, `src/pages/student/MyAppointments.jsx:30-39` | Terverifikasi kode | Reschedule = cancel + booking baru tanpa status baru |

**Ringkasan Sequence 3:** Terverifikasi kode: 5 (2 menunggu bukti konkurensi BE) | Terverifikasi browser: 0 | Belum diuji: 0

---

## Sequence 4 — Lecturer Mengelola AvailabilityRule, Slot, dan Exception

| Langkah Diagram | FR / AT (SRS 7 & 15) | Bukti Kode (`file:baris`) | Status | Catatan |
|---|---|---|---|---|
| Baca `AvailabilityRule`, `Exception`, dan slot konkret 4 minggu | FR-LEC-03, FR-LEC-04, FR-LEC-12 | `src/services/availabilityService.js:4-8`, `src/pages/lecturer/LecturerAvailability.jsx:31-36` | Terverifikasi kode | — |
| Buat/ubah `AvailabilityRule` mingguan (masa berlaku, validasi jam & overlap) | FR-LEC-04, FR-LEC-05, FR-LEC-06, AT-09 | `src/services/adapters/demo.js:646-690` | Terverifikasi kode | Menolak jam tidak valid dan overlap (`422`) |
| Buat `AvailabilityException` (blokir tanggal libur) | FR-LEC-05, FR-LEC-12, AT-09 | `src/services/adapters/demo.js:693-710` | Terverifikasi kode | Slot belum booked menjadi `blocked` |
| Tutup slot `booked` lewat "Batalkan dan Beri Tahu" (alasan wajib) | FR-LEC-07, FR-LEC-11, FR-LEC-13, FR-ADM-06, AT-10, AT-21 | `src/services/adapters/demo.js:713-744`, `src/pages/admin/ScheduleManagement.jsx:69-81` | Terverifikasi kode | Appointment → `cancelled_by_lecturer`, slot → `blocked`, notifikasi Student |

**Ringkasan Sequence 4:** Terverifikasi kode: 4 | Terverifikasi browser: 0 | Belum diuji: 0

---

## Sequence 5 — Student Mengajukan Surat & Admin Memproses

| Langkah Diagram | FR / AT (SRS 7 & 15) | Bukti Kode (`file:baris`) | Status | Catatan |
|---|---|---|---|---|
| `POST /api/student/letters` (`status=submitted`, tanpa attachment) | FR-STU-09, FR-STU-10, AT-11 | `src/services/adapters/demo.js:908-928`, `src/pages/student/LetterRequests.jsx:36-44` | Terverifikasi kode | — |
| `GET /api/admin/letters` & ubah status (`processing`, `revision`, `ready_for_pickup`, `rejected`, `completed`) | FR-ADM-08, FR-ADM-09, AT-12, AT-24 | `src/services/adapters/demo.js:980-1010`, `src/pages/admin/LetterManagement.jsx:23-35` | Terverifikasi kode | Catatan wajib (`422`) untuk `revision`/`rejected`; `StatusHistory` & notifikasi |
| Student lihat catatan revisi, kirim ulang dari `revision` (`resubmission_count`+1) | FR-STU-11, FR-STU-14, AT-12, AT-23 | `src/services/adapters/demo.js:930-957`, `src/pages/student/LetterRequests.jsx:51-59` | Terverifikasi kode | — |
| Student batalkan surat (`cancelled_by_student`) | FR-STU-15 | `src/services/adapters/demo.js:959-977`, `src/pages/student/LetterRequests.jsx:61-65` | Terverifikasi kode | — |
| Tombol "Ambil antrean Tata Usaha" pada `ready_for_pickup` (bawa `letter_ref`) | FR-STU-16, AT-24 | `src/pages/student/LetterRequests.jsx:153-159`, `src/pages/public/TakeQueue.jsx:17, 45-52` | Terverifikasi kode | — |

**Ringkasan Sequence 5:** Terverifikasi kode: 5 | Terverifikasi browser: 0 | Belum diuji: 0

---

## Sequence 6 — Admin Memantau & Call-Next Atomik Berdasarkan Counter

| Langkah Diagram | FR / AT (SRS 7 & 15) | Bukti Kode (`file:baris`) | Status | Catatan |
|---|---|---|---|---|
| Manajemen Counter (`code`, `name`, `location`, `service_id`, `is_active`) | FR-ADM-13 | `src/services/adapters/demo.js:450-472`, `src/pages/admin/QueueManagement.jsx:124-141, 470-550` | Terverifikasi kode | — |
| Call-next atomik per Counter & aturan 1 tiket aktif (`called`/`serving`) | FR-ADM-04, FR-ADM-14, AT-13, AT-16 | `src/services/adapters/demo.js:474-518` | Terverifikasi kode (mock sinkron); Belum diuji (BE) | Memilih `waiting` tertua sesuai `service_id` Counter |
| `start-serving` (`started_at`), `complete` (`finished_at`), `recall` (maks 2x), `skip`, `requeue` (maks 1x), timer no-show 3 menit | FR-ADM-05, FR-ADM-15, FR-ADM-16, NFR-17, AT-19 | `src/services/adapters/demo.js:520-628`, `src/pages/admin/QueueManagement.jsx:29-37, 87-122` | Terverifikasi kode | Validasi transisi ketat; timer dikonfigurasi di Settings |
| Filter tanggal/status/layanan, `StatusHistory`, konfirmasi, CSV export | FR-ADM-03, FR-ADM-11, FR-ADM-12 | `src/pages/admin/QueueManagement.jsx:143-167, 444-468`, `src/pages/admin/AppointmentManagement.jsx:27-43` | Terverifikasi kode | — |

**Ringkasan Sequence 6:** Terverifikasi kode: 4 (1 menunggu bukti konkurensi BE) | Terverifikasi browser: 0 | Belum diuji: 0

---

## Total Keseluruhan (Sequence 1–6)
- **Terverifikasi kode:** 29 langkah (4 di antaranya bergantung pada pembuktian konkurensi di Backend pada Fase F)
- **Terverifikasi browser:** 0 langkah (pengujian browser otomatis/manual belum dijalankan)
- **Belum diuji:** 0 langkah kode (seluruh uji browser & konkurensi Backend masih berstatus belum diuji secara runtime)
