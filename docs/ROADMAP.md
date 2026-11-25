# ROADMAP — Frontend sampai Freeze, lalu Backend

Per 20 November 2026. Disusun dari progres 18 November, `FLOW_TESTS.md`, audit Tahap 0, dan SRS/PlantUML v1.2. Status "dugaan" di bawah berasal dari dokumen, **bukan inspeksi kode**; Fase B langkah 1 memverifikasinya.

## Posisi sekarang

- Flow Tahap 1 hampir seluruhnya dilaporkan selesai (status map, tiket, polling, `/display`, call-next, booking, availability, surat, notifikasi, guard, clock).
- Audit Tahap 0 menyisakan: akses `localStorage` langsung di 3 file, `new Date()` langsung di 3 file, dan durasi mentah (spinner, stagger) di `components.css`.
- Style: dilaporkan 0 hex di luar token dan elemen dekoratif terbuang. Perlu bukti (grep, screenshot, kontras).
- SRS v1.2 menambah hal yang belum tampak di progres: requeue, no-show timer, manajemen Counter, CSV export, `StatusHistory`, retry CSRF/Sanctum, kontrak API.
- Catatan: `FLOW_TESTS.md` #1 lulus karena mock sinkron. Itu bukan bukti konkurensi; AT-16 dan AT-20 baru terbukti di Backend.

## Fase

| Fase | Tujuan | Isi utama | Kriteria selesai |
|---|---|---|---|
| **A. Tutup audit** (kecil) | Patuh AGENTS.md v2 | Pindahkan `localStorage` ke service (settings, availability, track history). Semua tanggal lewat `clock.js`. Token `--stagger-step`, `--dur-spin`. Perbarui "Kondisi terbaru" di progres. | `grep` bersih; lint dan build lolos |
| **B. Kesesuaian SRS v1.2** (besar) | Tiap Sequence 1–6 dan FR Must terpenuhi di Frontend | Verifikasi per sequence, tulis `TRACEABILITY.md`, tutup gap (tabel di bawah) | Semua FR Must berstatus ✔ atau tercatat alasan; skenario AT yang dapat diuji di FE lulus |
| **C. Kesiapan integrasi** (sedang) | Backend tinggal dicolokkan | Adapter `demo` dan `http` satu antarmuka; bentuk data snake_case sesuai SRS bagian 12; kesiapan Sanctum SPA; `docs/API_CONTRACT.md` dan `openapi.yaml` dari SRS bagian 16 plus contoh respons dan error; fixture JSON | Mode `api` berjalan terhadap server tiruan sesuai kontrak; tidak ada kebocoran bentuk khusus UI |
| **S. Terapkan Style Guide** (sedang) | Tampilan sesuai `STYLE_GUIDE.md` | Token baru, kontras AA, TicketCard dan StatusBadge, motion dan reduced motion, buang elemen dekoratif, rapikan Home. *Fase ini terlewat di versi pertama ROADMAP; itu sebabnya Home belum berubah.* | `grep` hex/dekoratif bersih (output mentah dilampirkan); screenshot 390 dan 1440px; tabel kontras |
| **D. Kualitas** (sedang) | Bukti, bukan klaim | Tes unit logika service (aturan booking, state machine antrean, generator slot); E2E smoke tiap role; audit aksesibilitas (axe), kontras, responsif 5 viewport, reduced motion. *Butuh persetujuan dependensi (Vitest, Testing Library, Playwright, axe).* | Tes hijau; laporan kontras dan screenshot terlampir |
| **E. Freeze dan serah-terima** (kecil) | Paket untuk Backend dan stakeholder | Tag `fe-v1-rc`; entri `FE-FREEZE`; naskah demo; daftar gap dan TBD; `API_CONTRACT`, fixture, state machine, daftar AT yang menunggu Backend | Review stakeholder; keputusan TBD yang menghalangi Backend sudah jelas |
| **F. Backend Laravel** (tim Backend) | Implementasi nyata | Skema dan migrasi (unique `ticket_code`, `QueueDailySequence`, partial unique slot aktif), Sanctum, Queue (call-next atomik), Availability/Slot, Appointment, Letter, Notification, CSV; integrasi dengan membalik `VITE_API_MODE=api` | AT-01..AT-24 lulus, termasuk konkurensi AT-08, AT-16, AT-20 |

## Gap yang diduga (verifikasi di Fase B)

| Requirement | Dugaan | Aksi |
|---|---|---|
| FR-ADM-05, FR-ADM-15 requeue 1×, timer no-show 3 menit | Recall dan skip ada; requeue dan timer tidak tersebut | Tambah `requeueTicket`, hitung mundur, nilai timeout di Settings |
| FR-ADM-13/14 manajemen Counter, satu tiket aktif per Counter | Hanya "pilih loket aktif" | Halaman Counter (kode, nama, lokasi, layanan, aktif); aturan satu tiket aktif |
| FR-ADM-16, NFR-17 `StatusHistory` | Timestamp ada; history tidak tersebut | Catat di mock; tampilkan riwayat di detail tiket/appointment/surat |
| FR-ADM-11/12 filter dan CSV export | Tidak tersebut | Filter tanggal/status/layanan/dosen/mahasiswa; export CSV antrean dan appointment |
| FR-STU-12 cancel appointment (aturan 2 jam) | Tidak tersebut | Tombol batal dengan alasan aturan, ditolak bila < 2 jam |
| FR-PUB-03/10/15/16 detail layanan, submit ganda, email opsional | Tidak jelas | Cek form; field kontak (HP atau email) opsional |
| FR-PUB-09 estimasi tunggu | Ada, hanya bila data tersedia | Pastikan tidak menampilkan angka kosong |
| FR-ADM-08 surat `completed` setelah diambil | Tidak jelas | Aksi Admin "Tandai sudah diambil" |
| NFR-15 `delivery_status` dan `read_at` notifikasi | In-app ada | Tambah penanda baca; `delivery_status` pada mock |
| FR-AUTH + Sanctum | Guard dan mode demo ada | Kesiapan CSRF dan cookie di adapter `http` |

## Keputusan yang dibutuhkan dari Anda

1. Setujui penambahan dependensi tes (Fase D). Rekomendasi: Vitest + Testing Library, Playwright, axe.
2. Setujui `API_CONTRACT.md` dan `openapi.yaml` sebagai deliverable Frontend (membantu Backend mulai lebih cepat).
3. Putuskan atau tunda OQ-02 (field form PMB/TU) dan OQ-09 (pemroses surat selain Admin); keduanya memengaruhi kontrak API.
4. Selaraskan SRS 6.1 dengan STYLE_GUIDE (warna teks sekunder).
5. Kapan FE dibekukan: usul setelah Fase D lulus dan satu sesi demo.

## Risiko

- Mock dan Backend berbeda perilaku (kunci risiko integrasi). Mitigasi: adapter satu antarmuka, kontrak dan fixture bersama, mock meniru error 409/422/429.
- Scope creep ke Outreach/WhatsApp. Mitigasi: AGENTS.md bagian 2, `PROPOSED` untuk setiap permintaan baru.
- Keputusan TBD menunda kontrak. Mitigasi: gunakan baseline minimal dan tandai `PROPOSED`.
