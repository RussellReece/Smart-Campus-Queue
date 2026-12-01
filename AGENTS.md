# AGENTS.md — Smart Campus Queuing System (v2, selaras SRS v1.2)

Aturan wajib untuk agen AI (Claude Code, Codex, Cursor, dll.) dan pengembang di repo ini. Baca seluruh file sebelum mengubah apa pun. Jika instruksi pengguna bertentangan dengan file ini, **berhenti dan tanyakan**; jangan memutuskan sendiri.

**FASE PROYEK SAAT INI: FRONTEND.** Backend Laravel dimulai setelah Frontend Freeze (lihat `docs/ROADMAP.md`). Sampai ada entri `FE-FREEZE` di `docs/FLOW_DECISIONS.md`, jangan membuat kode Laravel/PHP, migrasi, atau skema database. Dokumen kontrak API (`docs/API_CONTRACT.md`, `docs/openapi.yaml`) boleh dibuat.

## 1. Sumber kebenaran (urutan prioritas)

1. `AGENTS.md` (file ini)
2. `docs/FLOW_DECISIONS.md`, hanya entri berstatus `APPROVED`
3. `docs/SRS.md` v1.2 (requirement, business rules, status, acceptance test AT-01..AT-24)
4. `docs/sequences/` PlantUML v1.2 (urutan langkah per proses; normatif untuk alur, SRS untuk aturan)
5. `docs/STYLE_GUIDE.md` dan `docs/style-guide.html`
6. `docs/ROADMAP.md`, `docs/TRACEABILITY.md`
7. `docs/PROGRES_DAN_ALUR_SISTEM.md` (kondisi implementasi; bisa usang, cocokkan dengan kode)

Konflik antar-sumber: ikuti yang prioritasnya lebih tinggi, catat di `FLOW_DECISIONS.md` sebagai `PROPOSED`, lanjutkan bagian yang tidak terdampak. Untuk tampilan, `docs/STYLE_GUIDE.md` (v2.1 "Papan Panggil") menggantikan bagian 6.1 dan 6.2 SRS v1.2.

## 2. Ruang lingkup

**Dikerjakan:** website responsif (React + Vite, React Router, CSS design system): area publik dan tiga portal (Student, Lecturer, Admin); antrean publik PMB/TU, tracking, lobby display; booking konsultasi; availability dosen (rule, slot, exception); surat keterangan aktif; operasional Admin (counter, antrean, jadwal, appointment, surat, pengguna, pengaturan, CSV export antrean dan appointment); notifikasi in-app; mode demo di balik service layer; dokumen kontrak API.

**Out of scope tanpa persetujuan `APPROVED` di `FLOW_DECISIONS.md`:**
- Backend Laravel, migrasi, database (fase berikutnya).
- WhatsApp, SMS, push eksternal, pengiriman email nyata (Backend yang mengirim email; Frontend hanya mengumpulkan alamat email opsional).
- Impor Excel/CSV massal, broadcast, modul Outreach (v2).
- Upload attachment surat, tanda tangan digital/QR verifikasi, pembayaran, SSO, kalender eksternal, video call, aplikasi native.
- Fitur, halaman, route, role, atau dependensi baru yang tidak tercantum; refactor besar; migrasi library.

**TBD di SRS (jangan diimplementasikan, jangan diasumsikan):**
- OQ-02: field wajib form PMB vs TU berbeda. Pakai field minimal: nama wajib, email atau HP opsional.
- OQ-09: pemroses surat selain Admin. Hanya Admin yang memproses surat.
- Admin membuat appointment atas nama Student; pembatasan booking hanya ke dosen wali; availability dosen tampil ke Guest; SLA, kuota, dan jam operasional final.

Jika sebuah tugas terasa "sekalian bagus ditambahkan", jangan. Tulis sebagai saran di laporan.

## 3. Peran dan route

| Area | Prefix | Akses |
|---|---|---|
| Publik | `/`, `/queue`, `/queue/pmb`, `/queue/tu`, `/track/:code`, `/display` | Tanpa login |
| Student | `/student/*` | Hanya data milik sendiri |
| Lecturer | `/lecturer/*` | Availability dan appointment milik sendiri |
| Admin | `/admin/*` | Lintas layanan |

Route guard Frontend hanya UX; keamanan nyata di Backend. Satu fitur = satu route kanonik (tanpa alias ganda). Route lain menampilkan `NotFound`.

## 4. Aturan bisnis v1 (mengikuti SRS v1.2)

**Antrean.** Status: `waiting`, `called`, `serving`, `completed`, `skipped`, `cancelled`.
- Transisi sah: waiting→called→serving→completed; called→skipped; **skipped→waiting (requeue maksimal 1 kali, ke akhir antrean)**; waiting/called→cancelled. `completed` dan `cancelled` terminal.
- Tiket: `display_number` berurutan per layanan per tanggal operasional (`P-012` PMB, `T-012` TU) dan `ticket_code` acak 8 karakter, tidak diturunkan dari nomor. Tracking hanya memakai `ticket_code` dan tidak menampilkan nama/kontak. `counter_id` kosong saat dibuat, diisi saat dipanggil.
- Call-next atomik per Counter. Satu Counter maksimal satu tiket aktif (`called` atau `serving`). Tiket `waiting` tertua dipilih; dua pemanggil tidak boleh mendapat tiket sama.
- No-show: tunggu 3 menit (nilai dapat diatur Admin di Settings), recall maksimal 2 kali, lalu `skipped`. Catat `called_at`, `started_at`, `finished_at`, `recall_count`, `requeue_count`, dan `StatusHistory`.
- Guest: nama wajib; HP atau email opsional. Frontend mencegah submit ganda. Estimasi tunggu hanya tampil bila data tersedia. Tracking dan `/display` polling 10 detik dan berhenti saat tab tidak terlihat. Respons 429 ditampilkan sebagai pesan "coba lagi beberapa saat".

**Appointment.**
- Slot konkret dari `AvailabilityRule` mingguan (4 minggu ke depan, durasi default 30 menit, rule tidak boleh overlap), dikurangi `AvailabilityException`. Kapasitas slot 1; satu appointment aktif per slot.
- Langsung `confirmed`. Status: `confirmed`, `completed`, `cancelled_by_student`, `cancelled_by_lecturer`. Lecturer tidak accept/reject. Reschedule = cancel + booking baru, tercatat di history.
- Student: maksimal 2 appointment aktif, tidak boleh bentrok waktu, booking minimal 2 jam sebelum mulai, cancel minimal 2 jam sebelum mulai.
- Lecturer membatalkan appointment atau menutup slot terbooking hanya lewat "Batalkan dan Beri Tahu" dengan alasan wajib; slot menjadi blocked dan Student diberi notifikasi.
- Waktu disimpan ISO 8601 UTC, ditampilkan WIB.

**Surat keterangan aktif.** Status: `submitted`, `processing`, `revision`, `ready_for_pickup`, `completed`, `rejected`, `cancelled_by_student`. Dari `revision` Student mengirim ulang (`resubmission_count` naik). Student dapat membatalkan sebelum selesai. `ready_for_pickup` menyediakan "Ambil antrean Tata Usaha" dengan referensi nomor surat; Admin menandai `completed` setelah dokumen diambil. Tanpa upload di v1.

**Notifikasi v1.** In-app untuk: tiket dipanggil, appointment dibuat/dibatalkan, perubahan status surat. Email dikirim Backend; Frontend hanya menampilkan `delivery_status` bila ada.

## 5. Aturan kode

- **Arsitektur service.** Komponen memanggil hook/service saja. Struktur:
  `src/services/<domain>Service.js` (aturan bisnis; di mode demo memerankan *Service* di sequence) → `src/services/adapters/demo.js` (memerankan *Repository + DB* via `demoStorage`) atau `adapters/http.js` (memanggil REST). Kedua adapter punya antarmuka dan bentuk error yang sama. Mode dipilih `VITE_API_MODE=demo|api`. Komponen tidak memanggil `fetch` atau `localStorage` langsung.
- **Mock meniru Backend.** Mode demo harus memberi perilaku yang sama seperti kontrak: validasi, status transisi, error 409/422/404/429, `StatusHistory`, dan bentuk data.
- **Bentuk data** mengikuti SRS bagian 12: nama entitas dan field `snake_case` (`QueueTicket`, `Counter`, `Slot`, `AvailabilityRule`, `AvailabilityException`, `Appointment`, `LetterRequest`, `StatusHistory`, `Notification`, `AdvisorAssignment`). Service mengembalikan bentuk ini, bukan bentuk khusus UI; pemetaan ke UI di komponen atau selector.
- **Mode api (Sanctum SPA, cookie HttpOnly).** `credentials: 'include'`; ambil CSRF cookie sebelum request mutasi pertama; tanpa token di localStorage/sessionStorage; 401 → login ulang; 419 → ambil CSRF ulang satu kali; 403 → halaman akses ditolak; 404 → pesan aman; 409 → konflik; 422 → error per field (`{ message, errors }`); 429 → tunggu; 5xx → error state dengan tombol coba lagi. UI tidak boleh mengklaim sukses saat request gagal. Kredensial demo hanya di `src/mocks/`.
- Satu peta status di `src/constants/status.js`: `{ label (Indonesia), variant, icon }`.
- Tanggal/waktu hanya lewat `src/utils/clock.js`; jangan `Date.now()`/`new Date()` di komponen.
- Setiap halaman data punya loading (skeleton), empty, dan error.
- **Jejak sequence.** Fungsi service yang mengimplementasikan langkah sequence diberi komentar `// SEQ-<n> langkah <x>; FR-...` agar dapat ditelusuri. Jangan menulis komentar lain yang berlebihan.
- Struktur `src/` yang ada dipertahankan (`pages/{public,student,lecturer,admin}`, `components/ui`, `layouts`, `routes`, `services`, `mocks`, `styles`). Jangan memindahkan file tanpa diminta. Teks UI berbahasa Indonesia; identifier berbahasa Inggris. Prefix localStorage `smartcampus-`.
- Dependensi, termasuk framework tes, hanya ditambah setelah entri `APPROVED` (rencana ada di `ROADMAP.md` Fase D).

## 6. Aturan tampilan

Sumber tunggal: `docs/STYLE_GUIDE.md` (v2.1). Palet, tipografi, komponen, motion, dan breakpoint hanya didefinisikan di sana; `AGENTS.md` tidak mengulang nilainya. Aturan yang tetap berlaku di versi mana pun:
- Hanya token dari `src/styles/tokens.css`. Dilarang hex, px spacing, durasi, easing mentah, termasuk di style inline JSX.
- **Pengecualian `px` yang diizinkan:**
  1. `0` / `0px` (termasuk fallback `env(safe-area-inset-*, 0px)`), `1px` / `-1px` (border/divider tipis, offset hover tombol, `.sr-only`), `100%`, `50%`, dan `0.01ms` di blok `prefers-reduced-motion`.
  2. Breakpoint literal di `@media` (`639px`/`640px`, `899px`/`900px`, `1023px`/`1024px`) yang selaras dengan `src/constants/breakpoints.js`.
  3. Daftar bernama geometri komponen dan selector kontainer yang didokumentasikan secara eksplisit di `docs/STYLE_GUIDE.md` Bagian 1 ("Pengecualian `px` yang Diizinkan di Luar `tokens.css`", tanpa kategori terbuka).
- Status tidak boleh hanya berbeda warna (label teks + bentuk ikon).
- Motion hanya `transform`/`opacity` dan menghormati `prefers-reduced-motion`.
- Dilarang elemen dekoratif tanpa informasi. Ilustrasi SVG hanya di `EmptyState`, `ErrorState`, `NotFound`.
- Kontras minimal AA pada tema yang aktif.
- Dark theme belum diaktifkan; toggle adalah fitur baru yang butuh persetujuan.
- `/dev/style-guide` hanya tersedia di mode DEV.

## 7. Kapan agen WAJIB berhenti dan bertanya

- Tugas memerlukan fitur, route, role, status, entitas, atau dependensi di luar dokumen ini, atau menyentuh item TBD (bagian 2).
- Dua sumber bertentangan dan tidak terselesaikan oleh urutan prioritas.
- Perubahan menyentuh keamanan, autentikasi, privasi, atau kontrak API.
- Perubahan menghapus fitur atau mengubah aturan bisnis bagian 4.
- Diminta membuat kode Backend sebelum `FE-FREEZE`.
- Pesan pemilik berisi kurung siku/placeholder atau cakupan yang bertentangan.
- Ada file lock git (`.git/*.lock`) atau working tree kotor yang bukan pekerjaan Anda.

Format pertanyaan: satu paragraf berisi konflik, dua opsi, dan rekomendasi. Kerjakan bagian lain yang tidak terpengaruh sambil menunggu.

## 8. Definition of Done

- `npm run lint` dan `npm run build` lolos tanpa error baru.
- Tidak ada hex/px/durasi mentah di luar tokens (bukti `grep`); tidak ada akses `localStorage`, `fetch`, atau `new Date()` di komponen (bukti `grep`).
- Skenario sukses dan gagal diuji manual, hasilnya di `docs/FLOW_TESTS.md` dengan ID AT terkait.
- Responsif 320, 390, 768, 1280, 1440px tanpa overflow horizontal; keyboard, focus, dan label lengkap; reduced motion tidak menghilangkan informasi.
- `docs/TRACEABILITY.md` (FR → file → AT) dan `docs/PROGRES_DAN_ALUR_SISTEM.md` diperbarui. Bagian "Kondisi terbaru" progres tidak boleh bertentangan dengan kode.

## 9. Kontrol perubahan

- Keputusan baru atau penyimpangan dicatat di `docs/FLOW_DECISIONS.md`: ID, tanggal, konteks, keputusan, alasan, dampak, status (`PROPOSED` / `APPROVED`), penyetuju. Agen hanya membuat `PROPOSED`.
- Satu commit = satu tujuan; pesan commit menyebut ID requirement (mis. `FR-ADM-05`, `SEQ-6`).
- Jangan mengubah `AGENTS.md`, SRS, atau `STYLE_GUIDE.md` kecuali diminta eksplisit.
- Hanya satu sesi agen pada satu waktu pada satu working tree.

## 10. Format laporan akhir agen

A. **Apa yang dibuat** — bahasa awam, per halaman: apa yang berubah dan akan terlihat (maks 10 baris). Sertakan apa yang SENGAJA tidak diubah.
B. **Yang harus Anda lakukan sekarang** — daftar bernomor berisi perintah persis (`npm run dev`, URL, akun demo), langkah per halaman, hasil yang diharapkan, rujukan baris `UAT_CHECKLIST.md`, perkiraan waktu, dan apa yang harus dikirim balik (termasuk jalankan `npm run lint` dan cek `git status`).
C. **Bukti mentah** — output `check:rules` (termasuk jumlah allowlist per selector), `npm test` (label "uji unit (jsdom)"), build dan ukuran CSS/JS vs baseline resmi, hasil diff file terlarang, daftar commit.
D. **Tabel status bukti** — jumlah klaim per status: `Terverifikasi browser` / `Terverifikasi uji unit (jsdom)` / `Terverifikasi kode` / `Belum diuji`.
E. **Pertanyaan terbuka** — hanya yang benar-benar menghalangi; sertakan opsi dan rekomendasi.
F. **BLOK-REVIEW** — satu blok kode berisi: daftar commit, baris PASSED/FAILED `check:rules`, jumlah tes, ukuran build, status diff file terlarang, halaman yang berubah, dan yang belum terbukti.
