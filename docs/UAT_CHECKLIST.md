# UAT Checklist — Uji Manual Mode Demo (per peran dan layanan)

Tujuan: membuktikan di browser bahwa alur berjalan, bukan hanya lolos lint/build. Waktu sekitar 60–90 menit. Isi kolom **Hasil** dengan `L` (lulus) / `G` (gagal) dan tulis catatan. Kolom **AT** menunjuk ID acceptance test di SRS v1.2.

## 0. Persiapan

1. `npm install`, `npm run dev`, pastikan `VITE_API_MODE=demo`. Pakai satu profil Chrome biasa.
2. **Jangan memakai jendela incognito untuk skenario lintas peran.** Mode demo menyimpan data di `localStorage` per profil, jadi tiket dari satu jendela hanya terlihat di Admin bila kedua tab berada di profil yang sama. Gunakan beberapa **tab** dalam satu jendela.
3. Reset data sebelum mulai (Console DevTools):
   `Object.keys(localStorage).filter(k=>k.startsWith('smartcampus-')).forEach(k=>localStorage.removeItem(k)); location.reload()`
4. Akun: `student@smartcampus.test / student123`, `lecturer@smartcampus.test / lecturer123`, `admin@smartcampus.test / admin123`.
5. Siapkan 3 tab: **T1** publik, **T2** `/display`, **T3** Admin.

## 1. Publik — layanan PMB

| # | Langkah | Hasil yang diharapkan | AT | Hasil |
|---|---|---|---|---|
| 1.1 | Buka `/` | Ada pintasan Ambil Antrean, Lacak, Login/Portal. Tidak ada orbit, bintang, avatar inisial, kata miring beraksen di judul | – | |
| 1.2 | Buka `/queue/pmb` | PMB terpilih otomatis; detail/persyaratan layanan tampil sebelum submit | 01 | |
| 1.3 | Submit dengan nama kosong | Error di kolom nama; tiket tidak dibuat | 02 | |
| 1.4 | Isi nama saja (HP/email kosong), submit | Tiket jadi: nomor `P-xxx`, kode acak 8 karakter, status Menunggu, tautan `/track/kode` | 01 | |
| 1.5 | Klik submit dua kali cepat | Hanya satu tiket | – | |
| 1.6 | Buat 3 tiket | Nomor berurutan (P-001, P-002, P-003) | 17 | |
| 1.7 | Buka tautan tracking | Status, layanan, posisi; **tanpa nama/kontak** | 03 | |
| 1.8 | Di `/track` ketik `P-001` | Ditolak dengan pesan aman (bukan data tiket) | 04 | |
| 1.9 | Ketik kode acak tak ada | Pesan tidak ditemukan yang aman | 04 | |
| 1.10 | Buka `/track` tanpa kode | Kode terakhir terisi dari penyimpanan | – | |

## 2. Publik — layanan Tata Usaha

Ulangi 1.2–1.9 dengan `/queue/tu`. Harapan tambahan: nomor berawalan `T-`, urutan terpisah dari PMB (T-001 walau P sudah 003). Jika Settings menyediakan layanan tutup atau jam operasional: set tutup, lalu pastikan submit ditolak dengan pesan jelas.

## 3. Lobby display `/display` (tab T2)

| # | Langkah | Hasil yang diharapkan | AT | Hasil |
|---|---|---|---|---|
| 3.1 | Buka saat belum ada panggilan | Keadaan kosong yang jelas, bukan layar rusak | 18 | |
| 3.2 | Admin memanggil tiket (lihat 6.x) | Nomor besar dan loket muncul dalam ≤ 10 detik tanpa reload; empat berikutnya tampil; tanpa nama/kontak | 18 | |
| 3.3 | Pindah ke tab lain 30 detik, kembali | Data langsung segar | 18 | |

## 4. Student

| # | Langkah | Hasil yang diharapkan | AT | Hasil |
|---|---|---|---|---|
| 4.1 | Login dengan sandi salah | Pesan error jelas | – | |
| 4.2 | Login benar | Masuk dashboard Student | 05 | |
| 4.3 | Ketik `/admin/queues` dan `/lecturer/availability` | Ditolak (403 atau redirect), bukan halaman admin | 06 | |
| 4.4 | Booking: pilih dosen | Hanya slot konkret yang dibuat dosen (4 minggu ke depan) | 07 | |
| 4.5 | Pilih slot, isi topik, submit | Appointment **Dikonfirmasi** langsung; slot hilang dari daftar; ada notifikasi di lonceng | 07 | |
| 4.6 | Booking ke-3 saat sudah 2 aktif | Ditolak dengan alasan | – | |
| 4.7 | Booking jam yang bentrok dengan appointment aktif (dosen lain) | Ditolak dengan alasan bentrok | – | |
| 4.8 | Booking slot kurang dari 2 jam dari sekarang | Ditolak dengan alasan lead time | – | |
| 4.9 | Appointment Saya → batal (≥ 2 jam sebelum mulai) | Berhasil; slot kembali tersedia | – | |
| 4.10 | Batal yang kurang dari 2 jam | Ditolak dengan aturan 2 jam | 22 | |
| 4.11 | Reschedule | Berjalan sebagai batal + booking baru; **tidak ada** status "rescheduled" | – | |
| 4.12 | Surat: ajukan | Status Diajukan | 11 | |
| 4.13 | Setelah Admin set Revisi (6.x) | Catatan terlihat; tombol Kirim Ulang berfungsi, status kembali Diajukan | 23 | |
| 4.14 | Batalkan surat yang belum selesai | Status Dibatalkan | – | |
| 4.15 | Surat Siap Diambil → Ambil antrean TU | Tiket TU dibuat dengan referensi nomor surat | 24 | |

## 5. Lecturer

| # | Langkah | Hasil yang diharapkan | AT | Hasil |
|---|---|---|---|---|
| 5.1 | Login, buka Availability | Hanya jadwal milik sendiri | – | |
| 5.2 | Tambah rule Kamis 09:00–11:00, 30 menit | Terbentuk slot per minggu selama 4 minggu | – | |
| 5.3 | Tambah rule yang overlap, dan jam mulai ≥ selesai | Keduanya ditolak dengan alasan | 09 | |
| 5.4 | Tambah exception (libur) pada satu tanggal | Slot tanggal itu menjadi diblokir | – | |
| 5.5 | Tutup slot yang sudah dibooking, alasan kosong | Ditolak | 21 | |
| 5.6 | Tutup slot yang sudah dibooking, isi alasan | Appointment Dibatalkan dosen; slot diblokir; login Student: ada notifikasi | 10, 21 | |
| 5.7 | Buka Appointments | **Tidak ada tombol Terima/Tolak.** Hanya Selesaikan dan Batalkan (alasan wajib) | – | |
| 5.8 | Buka Students | Daftar mahasiswa terkait tampil | – | |

## 6. Admin

| # | Langkah | Hasil yang diharapkan | AT | Hasil |
|---|---|---|---|---|
| 6.1 | Login, buka Dashboard | Ringkasan tampil; data sama dengan halaman lain | – | |
| 6.2 | Kelola Loket: tambah, nonaktifkan, aktifkan | Tersimpan, muncul di pilihan Counter | – | |
| 6.3 | Pilih Loket 1 → Panggil Berikutnya | Tiket `waiting` tertua untuk layanan loket itu menjadi Dipanggil | 13 | |
| 6.4 | Panggil Berikutnya lagi di loket yang sama | Ditolak: loket masih punya tiket aktif | 16 | |
| 6.5 | Pilih Loket 2 → Panggil Berikutnya | Mendapat tiket **berbeda** | 16 | |
| 6.6 | Mulai Layani, lalu Selesai | Status Dilayani lalu Selesai; riwayat status tercatat | 13 | |
| 6.7 | Atur no-show di Settings menjadi 1 menit, panggil tiket, tunggu | Countdown berjalan dan habis | 19 | |
| 6.8 | Recall tiga kali | Recall ke-3 ditolak | 19 | |
| 6.9 | Skip (konfirmasi), lalu Requeue | Kembali Menunggu di akhir antrean; Requeue kedua ditolak | 19 | |
| 6.10 | Filter tanggal/layanan/status; Export CSV | Daftar akurat; file terunduh dan terbuka di Excel | – | |
| 6.11 | Schedules: tutup hari yang punya slot terbooking | Ditolak; harus batalkan appointment dengan alasan | 10 | |
| 6.12 | Appointments: lihat lintas dosen; Export CSV | Data benar | – | |
| 6.13 | Letters: set Revisi/Ditolak tanpa catatan | Ditolak (catatan wajib) | 12 | |
| 6.14 | Letters: Diproses → Siap Diambil → Tandai Sudah Diambil | Status Selesai; riwayat tercatat | 24 | |
| 6.15 | Users: tambah, edit, nonaktifkan | Tersimpan; pengguna nonaktif tidak bisa login | – | |

## 7. Skenario lintas peran (end-to-end)

- **E2E-1 Tamu PMB.** T1 ambil tiket; T2 `/display`; T3 Admin panggil, layani, selesai. Pastikan T1 dan T2 ikut berubah dalam ≤ 10 detik.
- **E2E-2 Konsultasi.** Lecturer buat rule → Student booking → Lecturer batalkan dengan alasan → Student melihat notifikasi dan status → Student booking ulang slot lain.
- **E2E-3 Surat.** Student ajukan → Admin Revisi → Student Kirim Ulang → Admin Siap Diambil → Student Ambil antrean TU → Admin panggil dan layani tiket itu → Admin Tandai Sudah Diambil.

## 8. Ketahanan dan keamanan dasar

| # | Langkah | Hasil yang diharapkan | AT | Hasil |
|---|---|---|---|---|
| 8.1 | Buka `/student/booking`, `/admin/queues`, `/lecturer/availability` tanpa login | Redirect ke login | 06 | |
| 8.2 | Hapus semua key `smartcampus-` saat aplikasi terbuka, lalu muat ulang | Aplikasi tidak crash; ada keadaan kosong atau data awal | 15 | |
| 8.3 | Cari nama/HP/email tamu di halaman tracking dan `/display` | Tidak ada di mana pun | – | |

## 9. Responsif dan aksesibilitas

| # | Langkah | Hasil yang diharapkan | AT | Hasil |
|---|---|---|---|---|
| 9.1 | Lebar 320, 390, 768, 1280, 1440 pada Home, `/queue`, `/track`, `/display`, Booking, Admin Queue | Tidak ada overflow horizontal di halaman; tabel menggulir di dalam wadahnya | 14 | |
| 9.2 | Hanya keyboard: Tab, Enter pada form antrean dan booking | Fokus selalu terlihat; urutan wajar; semua bisa dioperasikan | – | |
| 9.3 | DevTools → Rendering → emulate `prefers-reduced-motion: reduce` | Semua fungsi dan informasi tetap utuh | – | |
| 9.4 | Lighthouse Accessibility pada Home, `/queue`, `/track` | Catat skor; target ≥ 90 | – | |

## 10. Verifikasi Perbaikan Tahap P1 & P2 (10.1 sampai 10.10c)

| # | Langkah | Hasil yang diharapkan | AT | Hasil |
|---|---|---|---|---|
| 10.1 | Periksa semua tombol aksi utama (termasuk "Ambil antrean" di Home, `/queue`, `/track`, Booking, dan Admin) pada lebar 320px, 390px, dan zoom 150% | Teks tombol tidak pernah keluar dari batas tombol, membungkus rapi bila sempit, tinggi min 44px, ikon tidak gepeng | 14 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.2 | Buka `/` dan `/queue`; cek daftar layanan dan buka `/queue?service=advising` serta `/queue?service=tu&ref=SURAT-001` | Hanya **Informasi PMB** dan **Tata Usaha** yang muncul dan bisa dipilih tanpa login; tanpa field NIM/akun; parameter `?service=advising` menampilkan pemberitahuan dan kembali ke layanan publik; `?ref=` tampil sebagai catatan referensi saja | 01, 02 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.3 | Ambil antrean di `/queue` → klik **"Salin tautan pelacakan"** (dan cek **"Bagikan"** jika didukung browser); lalu buka `/track/ZZZZZZZZ` (kode tak ditemukan) | Tautan pelacakan `/track/<kode>` tersalin dengan konfirmasi status; saat kode tidak ditemukan di mode demo, tampil pesan persis *"Mode demo: data tersimpan di browser ini; kode dari perangkat atau browser lain tidak akan ditemukan sampai Backend tersedia."* | 03, 04 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.4 | Buka `/display` dan cek tombol kembali; lalu buka 3 tab di browser biasa yang sama (Tab 1 `/display`, Tab 2 `/track/<kode>`, Tab 3 `/admin/queues` login Admin) dan panggil/mulai/selesaikan tiket di Tab 3 | Tautan **"Kembali ke beranda"** selalu terlihat (kontras tinggi, min 44px, fokus keyboard jelas, tidak tumpang tindih); status koneksi nyata + jam `"Diperbarui HH:MM"` tampil; perubahan dari Tab 3 langsung terpantul real-time di Tab 1 dan Tab 2 tanpa reload manual | 05, 11 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.5 | Login Student → buka `/student/booking` → periksa pemilih tanggal, klik pintasan tanggal terdekat, lalu ganti dosen (termasuk dosen tanpa jadwal bila diuji) | Tidak ada input tanggal bebas; hanya tanggal yang memiliki slot tersedia valid (rentang 4 minggu, bebas exception, ≥ 2 jam, bebas bentrok) yang dapat dipilih; ganti dosen mereset tanggal & slot; pesan kosong jelas bila dosen belum punya jadwal | 07, 08 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.6 | Login Admin (7 menu), Lecturer, dan Student; uji desktop (1280px, tinggi 600px, zoom 150%) dan tablet (768px) dengan menggulir konten panjang dan menekan Tab di sidebar | Sidebar/icon rail tetap menempel (`sticky`), dapat digulir secara mandiri saat tinggi layar pendek, blok **"Kembali ke beranda"** & **"Keluar"** tetap dapat dijangkau di bawah, fokus keyboard menggulir otomatis agar tidak tertutup; di mobile (`< 640px`) bottom-nav tetap berfungsi normal | 14 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.7 | Login Admin → buka `/admin/dashboard` pada lebar 320px, 390px, 768px, 1280px, 1440px; klik tautan di panel **"Perlu tindakan"** dan klik **"Lihat sebagai tabel"** pada ke-5 grafik | Urutan ponsel: **Perlu tindakan → Ringkasan hari ini → 5 Grafik**; tiap item Perlu tindakan membuka halaman terkait dengan filter aktif; 4 angka Ringkasan hari ini tanpa ikon dekoratif/kartu pastel; ke-5 grafik SVG/CSS tampil jelas dengan pola & label serta toggle tabel berisi data identik; tanpa overflow horizontal | 14, 24 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.8 | Uji keadaan kosong panel Perlu tindakan (atau storage kosong) & reduced motion pada `/admin/dashboard` | Saat tak ada item tindakan tampil **"Tidak ada yang perlu ditindak."**; tanpa data palsu; animasi masuk grafik/toast berhenti pada `prefers-reduced-motion: reduce` | 15 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.9 | Buka 2 tab di browser biasa yang sama: Tab 1 Student (`/student/dashboard`), Tab 2 Admin (`/admin/letters`); ubah status surat `SRT-2026-003` menjadi `ready_for_pickup` di Tab 2 | Dalam ≤ 10 detik atau segera lewat event `storage`, Tab 1 menampilkan `AttentionBanner` dengan tombol **"Ambil antrean Tata Usaha"** dan `NotificationToast` non-blokir bertindakan (tidak hilang < 10 detik, jeda saat hover/fokus, tidak berulang pada sesi yang sama); Bell menampilkan jumlah belum dibaca dengan label screen reader dan tombol **"Tandai dibaca"** | 11, 21 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.10 | *(Dipecah ke 10.10a, 10.10b, 10.10c pasca temuan P2)* Uji `AttentionBanner` Student (`revision`, `cancelled_by_lecturer`) dan Lecturer (booking baru sejak login terakhir) | Lihat rincian sub-skenario `10.10a`, `10.10b`, `10.10c` di bawah | 09, 10, 21 | Gagal (2026-12-03; diperbaiki di P2-FIX, uji ulang di 10.10a–c) |
| 10.10a | **Banner surat `revision` (Student di `/student/dashboard`):** Tab 1 login Student (`student@smartcampus.test` / `student123`) dan biarkan tetap terbuka di `/student/dashboard`. Tab 2 login Admin (`admin@smartcampus.test` / `admin123`) → buka `/admin/letters` → pada surat berstatus `submitted` atau `processing` (atau ajukan surat baru dulu di Student), klik **Revisi**, isi catatan wajib (mis. `"Lengkapi semester aktif"`), klik **Simpan Status**. Kembali ke Tab 1 **tanpa reload**, lalu klik **"Kirim ulang"** pada banner. | Banner urgent (`role="alert"`) bertajuk **"Surat perlu revisi (<ID>)"** muncul di `/student/dashboard` tanpa reload; klik **"Kirim ulang"** membawa ke `/student/letters?aksi=kirim-ulang&surat=<ID>` dengan formulir kirim ulang untuk surat itu langsung terbuka dan fokus berada di kolom keterangan; tetap tampil walau toast ditutup. | 10, 21 | Gagal (2026-12-03: Student harus reload agar bisa kirim ulang & klik "Kirim ulang" tanpa reaksi; diperbaiki di P2-FIX-2, uji ulang 10.10a & 10.10d) |
| 10.10b | **Banner appointment dibatalkan dosen (Student):** Tab 1 login Student (`student@smartcampus.test`) dan biarkan tetap terbuka di `/student/dashboard`. Tab 2 login Lecturer (`lecturer@smartcampus.test` / `lecturer123`) → buka `/lecturer/appointments` → pada appointment `confirmed` (`AP-1042` atau booking baru), klik **Batalkan**, isi alasan wajib (mis. `"Rapat mendadak"`), simpan. Kembali ke Tab 1 **tanpa reload**. | Banner urgent (`role="alert"`) bertajuk **"Appointment <ID> dibatalkan dosen"** muncul di `/student/dashboard` tanpa reload, menampilkan alasan pembatalan dan tombol **"Booking ulang"** ke `/student/booking`; tetap tampil walau toast ditutup. | 09, 21 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.10c | **Banner booking baru sejak login terakhir (Lecturer):** Tab 1 login Lecturer (`lecturer@smartcampus.test` / `lecturer123`) dan biarkan terbuka di `/lecturer/dashboard`. Tab 2 login Student (`student@smartcampus.test`) → buka `/student/booking` → pastikan memilih **Dr. Budi Santoso** (`LEC-001`, Akun demo Dosen), pilih tanggal & slot tersedia, isi topik, klik **Konfirmasi Booking**. Kembali ke Tab 1 **tanpa reload** (juga uji jika Student booking lebih dulu lalu Lecturer login untuk pertama kalinya). | Banner persisten (`role="status"`) bertajuk **"<N> booking baru sejak login terakhir"** muncul di `/lecturer/dashboard` tanpa reload (segera lewat `storage` atau ≤ 10 dtk) dengan tombol **"Lihat appointment"** ke `/lecturer/appointments`, dan tidak ikut menghitung seed lama `AP-1042` dari Nov 2026. | 09, 21 | Lulus (pemilik proyek, browser, 2026-12-03) |
| 10.10d | **Aksi toast "Kirim ulang" saat Student sudah berada di `/student/letters`:** Tab 1 login Student (`student@smartcampus.test`), buka `/student/letters`, ajukan 1 surat baru, lalu tetap di `/student/letters`. Tab 2 login Admin (`admin@smartcampus.test`) → buka `/admin/letters` → klik **Revisi** pada surat baru tersebut, isi catatan wajib, simpan. Kembali ke Tab 1 **tanpa reload** → klik tombol **"Kirim ulang"** pada toast (dan uji juga menutup modal lalu klik ulang tautan yang sama di Bell). | Daftar surat di `/student/letters` otomatis terbarui ke status `revision` tanpa reload; klik **"Kirim ulang"** pada toast (maupun klik ulang di Bell) langsung membuka modal **"Kirim Ulang Revisi — <ID>"** dengan fokus di kolom keterangan dan pengumuman `aria-live`; jika surat sudah bukan `revision`, tampil pesan jelas *"Surat <ID> ini tidak lagi perlu direvisi."* | 10, 21 | |
| 10.10e | **Pembaruan otomatis `MyAppointments` tanpa reload:** Tab 1 login Student (`student@smartcampus.test`), buka `/student/appointments` dan biarkan terbuka. Tab 2 login Lecturer (`lecturer@smartcampus.test`) → buka `/lecturer/appointments` → batalkan 1 appointment `confirmed` dengan alasan wajib. Kembali ke Tab 1 **tanpa reload**. | Daftar di `/student/appointments` memperbarui status appointment menjadi **Dibatalkan Dosen** lengkap dengan teks alasan dosen secara otomatis tanpa reload (segera lewat event `storage` atau ≤ 10 detik). | 09, 21 | |

## Kriteria lulus

Semua baris bagian 1–6 dan 7 berstatus L. Setiap G dicatat sebagai bug dengan langkah reproduksi dan dilaporkan ke agen. Baris 1.1 dan seluruh bagian 9 sebagian besar menguji tampilan; kegagalan di sana mengarah ke Fase S, bukan ke alur.
