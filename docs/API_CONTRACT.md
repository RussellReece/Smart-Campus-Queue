# API_CONTRACT.md — Smart Campus Queuing System (v1.2)

Kontrak API antara Frontend (`src/services/adapters/http.js`) dan Backend Laravel (Sanctum SPA, cookie HttpOnly) diselaraskan dengan **SRS v1.2 Bagian 12 & 16**.

## 1. Konvensi Umum & Autentikasi Sanctum SPA
- **Mode**: Dipilih melalui `VITE_API_MODE=demo|api`. Base URL: `VITE_API_URL` (default `/api`).
- **Kredensial**: Semua request memakai `withCredentials: true` (`credentials: 'include'`). Tanpa token di `localStorage`/`sessionStorage`.
- **CSRF**: Sebelum request mutasi pertama (`POST`/`PUT`/`PATCH`/`DELETE`), Frontend memanggil `GET /sanctum/csrf-cookie`. Bila respons `419`, Frontend mengambil ulang CSRF cookie 1 kali lalu mengulang request.
- **Format Waktu**: ISO 8601 UTC (`2026-11-23T03:30:00.000Z`), ditampilkan dalam WIB di Frontend.
- **Format Field**: `snake_case` sesuai SRS v1.2 Bagian 12.

### Standar Respons Error
| HTTP | Arti | Contoh Payload | Perilaku Frontend |
|---|---|---|---|
| `401` | Unauthenticated | `{ "message": "Unauthenticated." }` | Arahkan login ulang |
| `403` | Forbidden | `{ "message": "Forbidden." }` | Tampilkan halaman akses ditolak |
| `404` | Not Found | `{ "message": "Not found." }` | Pesan aman (tanpa bocorkan data) |
| `409` | Conflict | `{ "message": "Slot sudah dibooking." }` | Tampilkan alasan konflik |
| `419` | CSRF Mismatch | `{ "message": "CSRF token mismatch." }` | Ambil ulang `/sanctum/csrf-cookie` 1x |
| `422` | Validation Error | `{ "message": "Validasi gagal.", "errors": { "guest_name": ["Wajib diisi."] } }` | Tampilkan error per field |
| `429` | Too Many Requests | `{ "message": "Too many attempts." }` | Tampilkan "Coba lagi beberapa saat" |
| `5xx` | Server Error | `{ "message": "Server error." }` | Error state dengan tombol coba lagi |

---

## 2. Daftar Endpoint (Selaras SRS v1.2 Bagian 16)

### Auth (Sanctum SPA)
| Method | Endpoint | Request / Query | Respons Sukses |
|---|---|---|---|
| `POST` | `/api/auth/login` | `{ email, password }` | `200` `{ id, name, email, role, status }` (cookie HttpOnly) |
| `POST` | `/api/auth/logout` | — | `200` `{ message: "Logged out" }` |
| `GET` | `/api/auth/me` | — | `200` profil dan role aktif |

### Sequence 1 & 2 — Antrean Publik, Tracking & Lobby Display
| Method | Endpoint | Request / Query | Respons Sukses | Aturan & Status TBD |
|---|---|---|---|---|
| `GET` | `/api/services` | — | `200` array layanan aktif (`id`, `name`, `code_prefix`, `operating_hours`, `active`, `quota`, `waiting`) | Mengikuti Settings & Counter aktif. **`PROPOSED` (`FD-28`)**: endpoint publik ini harus dibatasi di sumber (hanya mengembalikan **Informasi PMB** dan **Tata Usaha**, atau menyertakan field penanda seperti `is_public`/`requires_login`); penyaringan `publicServices.js` di Frontend hanya sementara |
| `POST` | `/api/queues` | `{ service_id, guest_name, contact?, letter_ref?, idempotency_key? }` (+ header `Idempotency-Key`) | `201` `QueueTicket` (`display_number`, `ticket_code`, `status: "waiting"`, `counter_id: null`) | **`PROPOSED` (OQ-02)**: baseline field minimal (nama wajib, HP/email opsional); `QueueDailySequence` unik per layanan/tanggal |
| `GET` | `/api/queues/{ticket_code}` | — | `200` status publik (tanpa `guest_name`/`contact`, berisi `display_number`, `status`, `counter_id`, `waiting_ahead`) | Hanya menerima `ticket_code` 8 karakter; tolak `display_number` (`404`); tangani `429` |
| `GET` | `/api/display` | — | `200` `{ active_calls: [...], next_waiting: [...] }` (4 berikutnya, tanpa nama/kontak) | Read-only; polling 10 detik |

### Sequence 3 — Student & Lecturer Appointment
*(Catatan: Reschedule dilakukan oleh Frontend dengan memanggil `POST /api/appointments/{id}/cancel` lalu `POST /api/appointments`; tidak ada endpoint reschedule terpisah.)*

| Method | Endpoint | Request / Query | Respons Sukses |
|---|---|---|---|
| `GET` | `/api/lecturers` | — | `200` array dosen aktif |
| `GET` | `/api/lecturers/{id}/slots` | `?from=YYYY-MM-DD&to=YYYY-MM-DD` | `200` array `Slot` (`id`, `availability_rule_id`, `lecturer_id`, `starts_at`, `ends_at`, `status: "available"`, `capacity: 1`) |
| `POST` | `/api/appointments` | `{ slot_id, topic, notes? }` | `201` `Appointment` (`status: "confirmed"`). `409` bentrok/terisi, `422` maks 2 aktif / lead time < 2 jam |
| `GET` | `/api/student/appointments` | `?status=` | `200` array `Appointment` milik Student + `status_history` |
| `POST` | `/api/appointments/{id}/cancel` | — | `200` `Appointment` (`status: "cancelled_by_student"`). `409` bila < 2 jam sebelum mulai |
| `GET` | `/api/lecturer/appointments` | `?status=` | `200` array `Appointment` milik Lecturer |
| `POST` | `/api/lecturer/appointments/{id}/complete` | — | `200` `Appointment` (`status: "completed"`) |
| `POST` | `/api/lecturer/appointments/{id}/cancel` | `{ reason }` | `200` `Appointment` (`status: "cancelled_by_lecturer"`). `422` bila `reason` kosong |

### Sequence 4 — Lecturer Availability
| Method | Endpoint | Request / Query | Respons Sukses |
|---|---|---|---|
| `GET` | `/api/lecturer/availability-rules` | — | `200` `{ rules, exceptions, slots }` (4 minggu ke depan) |
| `POST` | `/api/lecturer/availability-rules` | `{ weekday, start_time, end_time, slot_duration_minutes, valid_from?, valid_until?, is_active }` | `201` `AvailabilityRule`. `422` bila overlap atau jam tidak valid |
| `POST` | `/api/lecturer/availability-exceptions` | `{ availability_rule_id?, date, start_time?, end_time?, exception_type, reason? }` | `201` `AvailabilityException` |
| `DELETE` | `/api/lecturer/availability-exceptions/{id}` | — | `200` |
| `POST` | `/api/lecturer/slots/{id}/cancel-booking` | `{ reason }` | `200` slot menjadi `blocked`, appointment menjadi `cancelled_by_lecturer`, notifikasi ke Student. `422` bila alasan kosong |

### Sequence 5 — Surat Keterangan Aktif
| Method | Endpoint | Request / Query | Respons Sukses |
|---|---|---|---|
| `GET` | `/api/student/letters` | `?status=` | `200` array `LetterRequest` milik Student + `status_history` |
| `POST` | `/api/student/letters` | `{ letter_type, form_data }` | `201` `LetterRequest` (`status: "submitted"`) |
| `POST` | `/api/student/letters/{id}/resubmit` | `{ form_data }` | `200` (`status: "submitted"`, `resubmission_count` naik) |
| `POST` | `/api/student/letters/{id}/cancel` | — | `200` (`status: "cancelled_by_student"`) |
| `GET` | `/api/admin/letters` | `?status=` | `200` array `LetterRequest` lintas mahasiswa (**`PROPOSED` (OQ-09)**: hanya Admin) |
| `PATCH` | `/api/admin/letters/{id}/status` | `{ status, admin_note? }` | `200` (`processing`, `revision`, `ready_for_pickup`, `completed`, `rejected`). `422` bila `admin_note` kosong pada `revision`/`rejected` |

### Sequence 6 — Admin Queue, Counter, Users, Reports
| Method | Endpoint | Request / Query | Respons Sukses |
|---|---|---|---|
| `GET` | `/api/admin/counters` | `?active=true` | `200` array `Counter` |
| `POST` | `/api/admin/counters` | `{ code, name, location, service_id }` | `201` `Counter` |
| `PATCH` | `/api/admin/counters/{id}` | `{ is_active }` | `200` `Counter` |
| `GET` | `/api/admin/queues` | `?date=&status=&service_id=` | `200` array `QueueTicket` + `status_history` |
| `POST` | `/api/admin/queues/call-next` | `{ counter_id }` | `200` tiket `called`. `409` bila counter nonaktif atau masih punya tiket aktif (`called`/`serving`) |
| `POST` | `/api/admin/queues/{id}/recall` | — | `200` (`recall_count` maks 2). `422` bila sudah 2x |
| `POST` | `/api/admin/queues/{id}/start-serving` | — | `200` (`status: "serving"`, `started_at`) |
| `POST` | `/api/admin/queues/{id}/complete` | — | `200` (`status: "completed"`, `finished_at`) |
| `POST` | `/api/admin/queues/{id}/skip` | — | `200` (`status: "skipped"`, `finished_at`) |
| `POST` | `/api/admin/queues/{id}/requeue` | — | `200` (`status: "waiting"`, `counter_id: null`, `requeue_count: 1`). `422` bila sudah pernah requeue |
| `GET` / `PATCH` | `/api/admin/appointments` | `?status=&lecturer_id=` | `200` daftar / update appointment lintas dosen |
| `GET` / `POST` / `PATCH` | `/api/admin/users` | `{ name, email, role, status }` | `200` / `201` manajemen pengguna & role |
| `GET` | `/api/reports/queues.csv` | `?date=&service_id=&status=` | `200` `text/csv` export antrean |
| `GET` | `/api/reports/appointments.csv` | `?from=&to=&status=` | `200` `text/csv` export appointment |
| `GET` | `/api/admin/dashboard` | — | `200` agregat operasional Admin (`action_items`, `today_summary`, `charts`; **`PROPOSED` (`FD-25b`)** — disetujui Frontend, menunggu tinjauan Backend; lihat `docs/fixtures/admin_dashboard.json`) |

### Notifikasi & Pengaturan
| Method | Endpoint | Request / Query | Respons Sukses |
|---|---|---|---|
| `GET` | `/api/notifications` | — | `200` array `Notification` (`read_at`, `delivery_status`) |
| `POST` | `/api/notifications/read-all` | — | `200` |
| `GET` / `PUT` | `/api/admin/settings` | `{ institution_name, no_show_minutes, ... }` | `200` |
