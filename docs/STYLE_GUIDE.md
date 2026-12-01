# Style Guide v2.1 — Smart Campus Queue

Arah desain: **"Papan Panggil"**. Bahasa visual loket dan papan informasi kampus: tegas, garis tebal, angka raksasa. Dua objek khas: **tiket bertakik** dan **papan flip** yang memanggil nomor. Pratinjau interaktif: `docs/style-guide-react.html`.

Dokumen ini menggantikan `STYLE_GUIDE.md` v1 ("Loket yang tenang"). Bagian 6.1 dan 6.2 pada SRS v1.2 (palet hijau, DM Sans, Manrope) harus diperbarui mengikuti dokumen ini.

Tiga prinsip:
1. **Angka adalah papan nama.** Nomor antrean, loket, dan jam memakai Archivo lebar, tabular, tampil besar.
2. **Garis tebal = batas fungsi.** Outline 2px dan bayangan keras 4px hanya untuk elemen yang bisa ditekan atau objek utama (tiket, papan). Teks biasa tidak diberi kotak.
3. **Kuning hanya untuk "dipanggil".** Satu warna sinyal, satu arti.

Prinsip pendukung: status terbaca tanpa warna (selalu label + bentuk ikon); motion menjelaskan perubahan, bukan menghias.

---

## 1. Token

Semua nilai berasal dari `src/styles/tokens.css`. Tidak ada hex, px spacing, durasi, atau easing mentah di file lain.

```css
:root {
  /* Warna dasar */
  --color-ink: #0E1A3A;            /* teks utama, garis, papan lobi */
  --color-ink-muted: #47526F;      /* teks sekunder (≈6,3:1 di paper) */
  --color-paper: #EDF0F7;          /* latar halaman */
  --color-card: #FFFFFF;           /* kartu, tiket, modal */
  --color-sunk: #E1E6F1;           /* latar cekung, badge netral */
  --color-line: #C9D0E2;           /* pemisah halus */

  /* Aksi & layanan */
  --color-cobalt: #2748D8;         /* aksi utama, layanan PMB */
  --color-teal: #0B7A6F;           /* layanan Tata Usaha */
  --color-call: #FFC72C;           /* HANYA status "dipanggil" */
  --color-on-primary: #FFFFFF;     /* teks di atas cobalt/teal */

  /* Semantic (teks) + latar */
  --color-success: #17734F;  --color-success-bg: #E3F4EB;
  --color-warning: #9A4A07;  --color-warning-bg: #FFEFD9;
  --color-danger:  #C0352B;  --color-danger-bg:  #FCE6E3;
  --color-info:    #2748D8;  --color-info-bg:    #E4EAFF;

  /* Papan lobi (selalu gelap, tidak ikut tema) */
  --board-bg: #0E1A3A;  --board-fg: #F3F5FB;  --board-muted: #9AA6C8;
  --board-cell: #1B2A55; --board-line: #2A3760; --board-step: #0A1126;
  --scrim-bg: rgba(10, 17, 38, 0.55);

  /* Fokus */
  --focus-ring: 3px solid var(--color-cobalt);
  --focus-offset: 2px;

  /* Tipografi */
  --font-display: 'Archivo', 'Arial Narrow', Arial, sans-serif;
  --font-body: 'Instrument Sans', 'Segoe UI', sans-serif;
  --text-ticket: clamp(52px, 14vw, 76px);
  --text-hero: clamp(34px, 8vw, 76px);
  --text-page-title: clamp(24px, 4vw, 30px);
  --text-card: 17px;
  --text-body: 15px;
  --text-label: 13px;
  --text-meta: 12px;               /* minimum untuk teks bermakna */
  --stretch-display: 112%;         /* font-stretch untuk angka & hero */
  --measure: 68ch;                 /* panjang baris maksimum */

  /* Spasi (kelipatan 4) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px; --space-14: 56px;
  --page-pad: clamp(16px, 4vw, 32px);
  --content-max: 1080px;           /* portal; tabel lebar boleh 1280px */
  --step-indent: 44px;

  /* Bentuk */
  --border-w: 2px;
  --radius-sm: 4px;  --radius-md: 10px;  --radius-pill: 9999px;
  --shadow-hard: 4px 4px 0 var(--color-ink);
  --shadow-hard-sm: 2px 2px 0 var(--color-ink);
  --shadow-danger: 3px 3px 0 var(--color-danger);
  --target-min: 44px;              /* target sentuh minimum */

  /* Motion */
  --dur-instant: 100ms; --dur-fast: 160ms; --dur-base: 240ms;
  --dur-flap: 300ms;    --dur-slow: 400ms; --dur-ticket: 600ms;
  --dur-pulse: 1200ms;  --dur-spin: 700ms; --stagger-step: 20ms;
  --ease-out: cubic-bezier(0.2, 0, 0, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);

  /* Z-index (urutan tumpuk: header=20 < bottomnav=22 < popover=25 < scrim=30 < sheet=31 < toast/modal=40) */
  --z-header: 20; --z-bottomnav: 22; --z-popover: 25; --z-scrim: 30; --z-sheet: 31; --z-toast: 40;
}

:root[data-theme="dark"] {
  --color-ink: #EDF0F7;  --color-ink-muted: #A6B0CB;
  --color-paper: #0A1126; --color-card: #121C3A; --color-sunk: #0D1630; --color-line: #2A3760;
  --color-cobalt: #7C97FF; --color-teal: #3CC4B4; --color-on-primary: #0A1126;
  --color-success: #5FD39C; --color-success-bg: #12302A;
  --color-warning: #FFB35C; --color-warning-bg: #35240F;
  --color-danger: #FF8A80;  --color-danger-bg: #3A1A1A;
  --color-info: #9DB1FF;    --color-info-bg: #1A2550;
}

/* Breakpoint (variabel CSS tidak bisa dipakai di @media; konstanta ini dipakai di CSS dan di src/constants/breakpoints.js)
   sm: 640px · nav: 900px (burger ↔ nav horizontal) · lg: 1024px */
```

### Pengecualian `px` yang Diizinkan di Luar `tokens.css`

1. **Garis, offset mikro, dan fallback safe-area (`AGENTS.md` Bagian 6):** `0px` (di `env(safe-area-inset-*, 0px)`), `1px` / `-1px` (divider internal `1px solid`, offset hover tombol `translate(calc(-1 * 1px), calc(-1 * 1px))`, `.sr-only`).
2. **Media query breakpoints (`responsive.css`):** `@media (max-width: 1023px)`, `@media (min-width: 640px) and (max-width: 1023px)`, `@media (max-width: 899px)`, `@media (max-width: 639px)`.
3. **Daftar Bernama Geometri Komponen & Kontainer (Tanpa Kategori Terbuka):**
   - `global.css`: `body { min-width: 320px }`
   - `components.css`:
     - `.ticket-card`: `--tk-cut: 128px`, `max-width: 340px`, `circle 11px`
     - `.ticket-head`: `padding: 10px var(--space-5)`
     - `.ticket-divider`: `margin: 0 14px`
     - `.ticket-body`: `padding: 14px var(--space-5) 18px`
     - `.board-row`: `grid-template-columns: minmax(80px, 140px) 1fr auto`
     - `.flap span`: `min-width: clamp(24px, 7vw, 34px)`, `height: clamp(40px, 10vw, 52px)`, `font-size: clamp(24px, 7vw, 34px)`
     - `.slot-chip-btn`: `min-width: 84px`
     - `.slot-chip-btn[aria-disabled="true"]`: `repeating-linear-gradient(135deg, transparent 0 6px, var(--color-line) 6px 7px)`
     - `.status-badge svg`: `width: 14px; height: 14px`
     - `.sheet-panel`: `width: min(320px, 88vw)`
     - `.sc-search-wrap`: `min-width: 220px`
     - `.sc-modal`: `width: min(520px, 100%)`
   - `public.css`:
     - `.service-grid` *(dihapus di C3)*: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr))`
     - `.services-pair-grid`: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr))` *(lebar minimum kolom 280px agar kartu layanan tetap 1 kolom tanpa overflow di 320px dan otomatis berjejer di >= 640px)*
     - `.track-result-grid`: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr))` *(lebar minimum 280px agar TicketCard dan Timeline bertumpuk di 320–560px lalu berdampingan di >= 640px)*
     - `.queue-form`: `width: min(760px, 100%)`
     - `.ticket-result-wrap`, `.ticket-confirmation`: `width: min(640px, 100%)`
     - `.track-result`: `max-width: 680px`
     - `.login-form-wrap`: `width: min(400px, 100%)`
     - `.lobby-board-full .flap span`: `min-width: clamp(36px, 5vw, 72px)`, `height: clamp(56px, 8vw, 96px)`, `font-size: clamp(32px, 5vw, 68px)`
     - `.lobby-board-full .board-row`: `grid-template-columns: minmax(140px, 260px) 1fr auto`
   - `dashboard.css`:
     - `.portal-sidebar`: `width: 240px; flex: 0 0 240px`
     - `.notif-popover`: `width: min(340px, 88vw); max-height: 380px`
     - `.dashboard-stats`, `.admin-queue-summary`: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr))`
     - `.booking-layout`: `grid-template-columns: 1fr 300px`
     - `.booking-date-label` *(dihapus di C3)*: `max-width: 240px`
   - `responsive.css`:
     - `.portal-sidebar` (tablet rail): `width: 64px; flex: 0 0 64px`

### Kontras (perkiraan hitung manual — verifikasi dengan alat kontras sebelum rilis)

| Pasangan | Rasio | Hasil |
|---|---|---|
| Ink di Paper | ≈ 15:1 | AA/AAA |
| Ink muted di Paper | ≈ 6,3:1 | AA |
| Putih di Cobalt | ≈ 6,6:1 | AA |
| Putih di Teal | ≈ 5,4:1 | AA |
| Ink di Call (kuning) | ≈ 11:1 | AA/AAA |

Lampirkan tabel hasil terverifikasi di PR pertama.

## 2. Tipografi

- Tampilan dan angka: **Archivo** (variable, sumbu `wdth` 62–125, `wght` 500–900). Angka tiket/papan: `font-stretch: 112%`, `font-weight: 800`, `font-variant-numeric: tabular-nums`.
- Isi, form, tombol: **Instrument Sans** 400–700.
- Font harus benar-benar dimuat (Google Fonts atau `@fontsource` setelah persetujuan). Sediakan fallback.
- Judul memakai `clamp()` dan `text-wrap: balance`. Letter-spacing negatif hanya untuk judul ≥ 28px (maks −0.02em).
- Body 15px (14px minimum), label 13px, meta 12px (minimum). Panjang baris maks 68 karakter.

| Peran | Font | Ukuran |
|---|---|---|
| Nomor tiket/papan | Archivo 800, wdth 112, tabular | `--text-ticket`; papan 24–34px (clamp) |
| Hero landing | Archivo 800, wdth 112 | `--text-hero` |
| Judul halaman/section | Archivo 800 | `--text-page-title` |
| Judul kartu | Archivo 700 | `--text-card` |
| Isi, form, tombol | Instrument Sans | 14–15px |

## 3. Bentuk dan elevasi

- Outline 2px `--color-ink` + bayangan keras `--shadow-hard` hanya untuk: tiket, papan, kartu utama, tombol, SlotChip, input. Teks biasa dan baris tabel tidak diberi kotak.
- Radius kecil: 4px untuk kontrol, 10px untuk kartu. Tanpa blur shadow dan tanpa gradien dekoratif.
- Hover tombol: naik 1px (`translate(-1px,-1px)`). Active: turun ke bayangannya (`translate(2px,2px)`, tanpa shadow).

## 4. Komponen

| Komponen | Aturan |
|---|---|
| **TicketCard** | Header berwarna layanan (cobalt = PMB, teal = TU) + tanggal; angka `--text-ticket`; garis putus-putus pemisah; takik kiri-kanan (CSS mask radial-gradient); kode lacak (8 karakter, `overflow-wrap:anywhere`), loket, dan posisi sebagai teks. `display_number` dan `ticket_code` ditampilkan terpisah. Dipakai di hasil ambil antrean, `/track/:code`, Appointment Saya. |
| **StatusBadge** | Ikon + label teks, hanya membaca `src/constants/status.js`. `white-space: nowrap`. |
| **Button** | Primary cobalt. Secondary = card + outline. Danger = merah. Satu primary per layar. State wajib: hover, active, focus-visible, disabled, loading. Tinggi min 44px; teks boleh dua baris, tidak pernah keluar kotak. |
| **BoardPanggil** (`/display`) | Latar `--board-bg` tetap gelap. Baris: loket + layanan, nomor dalam sel flip (`--board-cell`), StatusBadge. Nomor dan loket sebagai teks besar; tidak bergantung suara; `aria-live="polite"`. Mobile: badge turun ke baris sendiri. |
| **SlotChip** | `available`, `selected` (isi ink), `booked` (garis diagonal + ikon ✕ + teks "dipesan"), `blocked` (ikon ⊘ + alasan), `past` (redup). Booked/blocked memakai `aria-disabled` dan alasan sebagai teks di dalam chip, bukan hanya tooltip. |
| **Form** | Label selalu terlihat, hint dan error inline (`aria-describedby`). Error: border + bayangan `--color-danger`, pesan menjelaskan cara memperbaiki (contoh: "Kode lacak 8 karakter, baru 5. Periksa kode di tiket, bukan nomor seperti P-012."). |
| **DataTable** | Selalu dalam wadah `.scroll` (overflow-x auto, `tabindex=0`, `role=region`, aria-label). Header lengket, kolom angka rata kanan dan tabular. Aksi baris dengan optimistic update dan rollback pesan error. Di ponsel: kartu atau geser dalam wadahnya. |
| **Header + Sheet** | Lihat bagian 5. |
| **Stepper** | Alur Ambil Antrean: Layanan → Data → Tiket. Hanya untuk urutan nyata. |
| **Timeline** | `/track/:code`: status vertikal selesai/aktif/menunggu, posisi sebagai bar `scaleX`. |
| **State** | Loading = skeleton (bukan spinner layar penuh). Empty = ilustrasi + kalimat tindakan. Error = penjelasan + tombol coba lagi. Toast: kata kerja sama dengan tombol ("Ambil antrean" → "Antrean diambil"). |

### Peta status

| Status | Label | Bentuk ikon | Warna |
|---|---|---|---|
| waiting | Menunggu | lingkaran kosong | netral (sunk/ink-muted) |
| called | Dipanggil | titik penuh berdenyut (maks 2 siklus) | kuning `--color-call` + teks ink |
| serving | Dilayani | lingkaran bertitik | info |
| completed | Selesai | centang | success |
| skipped | Dilewati | lingkaran bergaris miring | warning |
| cancelled | Dibatalkan | silang | danger |

## 5. Responsif per perangkat

| Perangkat | Navigasi | Tata letak | Aturan |
|---|---|---|---|
| **Ponsel** (< 640px) | Top bar + **burger** yang membuka **sheet** kanan; bottom-nav maks 4 item untuk tujuan utama | 1 kolom; tombol utama lebar penuh; tabel menjadi kartu atau geser dalam wadah | Target sentuh ≥ 44px; aksi utama di jangkauan jempol |
| **Tablet** (640–1023px) | Icon rail 64px, label sebagai nama aksesibel/tooltip | 2 kolom; form 1 kolom maks 560px | Portrait dan landscape; hover bukan satu-satunya cara |
| **Desktop** (≥ 1024px) | Sidebar 208–248px berlabel; breadcrumb | Konten maks 1080px (tabel 1280px); header tabel lengket | Pintasan keyboard, fokus terlihat |
| **Layar lobi** `/display` | Tanpa navigasi | Satu layar, font 2–3× lebih besar, tanpa scroll | Hanya baca; kontras tinggi; tidak bergantung suara |

**Navbar publik:** di ≥ 900px nav horizontal; di bawah 900px tombol burger (`aria-label`, `aria-expanded`, `aria-controls`).

**Sheet (menu mobile):** `role="dialog"` `aria-modal="true"`; lebar `min(320px, 88vw)`; fokus pindah ke item pertama saat dibuka; Tab dikurung di dalam sheet; Esc dan klik scrim menutup; scroll body dikunci selama terbuka; fokus kembali ke tombol burger saat ditutup; memakai safe-area inset.

**Aturan anti-teks-keluar:**
- Grid: `repeat(auto-fit, minmax(min(100%, Npx), 1fr))`; anak grid/flex `min-width: 0`.
- Teks panjang: `overflow-wrap: break-word` (kode dan token: `anywhere`). Tombol boleh dua baris.
- Tabel selalu dalam wadah scroll, bukan membuat halaman bergeser.
- Angka tiket dan papan memakai `clamp()` agar muat sampai 320px.
- Viewport meta `viewport-fit=cover`; padding `env(safe-area-inset-*)` untuk elemen yang menempel tepi layar.
- Uji 320, 390, 768, 1280, 1440px dan font browser 150% tanpa overflow horizontal.

## 6. Ilustrasi

Gaya: garis tinta 2,5px (`--color-ink`), isi datar Cobalt/Kuning/Karcis, tanpa gradien, tanpa wajah. Grid 120×96. Hanya untuk landing, empty state, dan error; bukan latar. Set awal: **loket** (antrean kosong), **kalender** (availability kosong), **surat** (pengajuan surat). Tambahan: layar lobi sepi, tiket dilewati, error koneksi. Sketsa awal ada di pratinjau; gambar ulang sebagai kit SVG tunggal (`src/assets/illustrations/`).

## 7. Motion

Aturan: (1) hanya `transform` dan `opacity` (kecuali `clip-path` pada tiket); (2) setiap animasi punya fungsi; (3) tidak ada animasi berulang selain denyut `called` (maks 2 siklus); (4) hormati `prefers-reduced-motion`.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

| Momen | Perilaku | Durasi |
|---|---|---|
| Tiket dicetak | Naik 12px + fade; angka terungkap lewat `clip-path` dari atas | `--dur-ticket` |
| Angka dipanggil | Digit bergulir (`translateY`), diumumkan lewat `aria-live` | `--dur-flap` |
| Status dipanggil | Titik berdenyut maks 2 siklus | 2 × 1,2s |
| Tombol | Naik 1px saat hover, turun ke bayangan saat ditekan | `--dur-fast` |
| Sheet | Slide dari kanan + scrim fade | `--dur-base` |
| Posisi antrean | Bar `scaleX`, angka cross-fade | `--dur-slow` |
| Halaman | View Transitions API (progressive enhancement), cross-fade | 200ms |

Tidak ada GSAP, WebGL, parallax, kursor kustom, marquee tanpa henti, atau animasi masuk per-section. Library animasi hanya dengan persetujuan.

## 8. Referensi terpilih

Gambar referensi dan situs: diambil polanya, bukan warnanya.

| Sumber | Diambil | Dibuang |
|---|---|---|
| JEDI dashboard | Outline tebal, bayangan keras, nav aktif terbalik | Profil kuning besar, ulasan/rating |
| YouTube Studio concept | Tata letak bento (satu blok besar + blok kecil) | Blok jenuh warna-warni, banner, avatar komentar |
| Neo-Brutalist system | Disiplin token, "satu aksi utama", fokus selalu terlihat, target 44px | Palet CMYK, stiker miring |
| Kartu bertali | Tiket tergantung dengan takik | Kemiringan acak, waveform |
| E-learning kit | Bottom-nav mobile 4 item | Gradien ungu, ilustrasi orang stok |

**21st.dev** (halaman komponen diperiksa langsung; implementasi ulang dengan token kita, bukan menyalin kode Tailwind/shadcn; cek lisensi dulu):

| Komponen | Pembuat · lisensi | Dipakai untuk |
|---|---|---|
| Classic Header with Sheet Menu | ln-dev7 · MIT | Navbar publik: nav tengah → sheet di ponsel |
| Animated Sidebar | starc007 · MIT | Sidebar portal: icon rail → sheet di ponsel |
| Sheet | wensity · MIT | Menu mobile, panel filter, focus trap |
| Stepper / Progress Bar Stepper | Origin UI, ReUI | Alur ambil antrean |
| Timeline | cubby-ui · MIT, Dice UI · MIT | Tracking tiket |
| Data Grid Table, Event Calendar | ReUI | Tabel antrean admin, kalender availability |
| Skeleton, Sonner, Promise Toast, Command | Origin UI, ReUI | Loading, toast, pencarian dosen |

Catatan: "Sheet Navigation Sidebar" (Cnippet) berlisensi "no-license" → hanya acuan, jangan disalin.

**Awwwards:** hanya kategori **Typography Honors** (angka sebagai hero) dan elemen **Navigation / Mobile TOC** (acuan menu ponsel) yang dipakai. Tidak dipakai: WebGL, parallax, scroll horizontal. Tautan situs spesifik belum ditentukan.

## 9. Aksesibilitas

- Kontras WCAG AA: 4,5:1 teks, 3:1 non-teks (fokus, batas kontrol).
- Status tidak hanya warna. Semua input berlabel. Fokus terlihat (`--focus-ring`).
- Dialog/sheet: focus trap, Esc, pengembalian fokus.
- Layar lobi menampilkan nomor dan loket sebagai teks besar; tidak bergantung pada suara.

## 10. Daftar larangan (anti-slop)

- Gradien ungu-biru, glassmorphism, blob, orbit, ilustrasi CSS dekoratif.
- Avatar inisial, rating, atau statistik palsu. Hero memakai data nyata (jumlah menunggu, loket buka) atau tanpa angka.
- Satu kata beraksen warna di judul; label HURUF BESAR di setiap judul; penanda bernomor pada konten yang bukan urutan.
- Baris tiga kartu identik di semua section; ikon pastel seragam.
- Emoji sebagai ikon; ilustrasi orang berwajah dari stok.
- Salinan generik ("Welcome back!"). Pakai salinan spesifik ("Loket 2 memanggil P-012").
- Uji setiap elemen dekoratif: informasi apa yang hilang jika dihapus? Jika tidak ada, hapus.

## 11. Checklist PR tampilan

- [ ] Tidak ada hex/px/durasi mentah di luar `tokens.css` (`grep`).
- [ ] Kontras teks sekunder, teks tombol, dan focus ring lulus AA (tabel hasil dilampirkan).
- [ ] StatusBadge memakai peta status; ada label dan ikon.
- [ ] Loading, empty, error ada.
- [ ] Motion hanya transform/opacity; reduced motion dicek.
- [ ] Tidak ada teks keluar dari kotak/tombol/kartu di 320, 390, 768, 1280, 1440px; font 150% dicek.
- [ ] Burger + sheet diuji keyboard (Tab dikurung, Esc, fokus kembali).
- [ ] Screenshot 390px dan 1440px dilampirkan.
