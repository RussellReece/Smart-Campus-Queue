import { ArrowRight, ArrowUpRight, CheckCircle2, Clock3, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { queueServices } from '../../mocks/queueData.js'

export default function Home() {
  const openServices = queueServices.filter((s) => s.open)
  const totalWaiting = openServices.reduce((sum, s) => sum + s.waiting, 0)
  const featured = openServices[0] || queueServices[0]

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-pill">
              <span /> {openServices.length} LOKET BUKA · {totalWaiting} ANTREAN MENUNGGU
            </div>
            <h1>Layanan kampus yang tertib, tanpa antre panjang.</h1>
            <p className="hero-description">
              Ambil nomor antrean dari ponsel, pantau posisi Anda secara langsung, dan datang
              tepat saat loket memanggil.
            </p>
            <div className="hero-actions">
              <Link className="button button-cta" to="/queue">
                Ambil antrean <ArrowRight size={16} />
              </Link>
              <Link className="button button-hero-secondary" to="/track">
                Cek status antrean
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="queue-card">
              <div className="queue-card-top">
                <div>
                  <span className="live-dot" /> LOKET AKTIF
                </div>
                <span className="tabular-nums">{openServices.length} loket buka</span>
              </div>
              <div className="queue-card-title">{featured.name}</div>
              <div className="queue-number">P-012</div>
              <div className="queue-position">
                <div>
                  <span>Menunggu saat ini</span>
                  <strong>{featured.waiting} orang</strong>
                </div>
                <div>
                  <span>Estimasi tunggu</span>
                  <strong>{featured.wait}</strong>
                </div>
              </div>
              <div className="queue-progress">
                <span />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)' }}>
                <span>{featured.location}</span>
                <Link className="text-link" to="/display">
                  Layar lobi <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="trust-strip">
        <span>SMART CAMPUS QUEUE SYSTEM</span>
        <div className="trust-items">
          <span>
            <CheckCircle2 size={15} /> {openServices.length} layanan aktif hari ini
          </span>
          <span>
            <Clock3 size={15} /> Pembaruan otomatis tiap 10 detik
          </span>
          <span>
            <MapPin size={15} /> Informasi loket transparan
          </span>
        </div>
      </div>

      <section id="services" className="services-section section-shell">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LAYANAN TERSEDIA</span>
            <h2>Pilih loket sesuai kebutuhan Anda.</h2>
          </div>
          <p>
            Setiap loket menampilkan jumlah antrean menunggu dan lokasi ruangan secara langsung.
          </p>
        </div>

        <div className="service-grid">
          {queueServices.slice(0, 3).map((service) => (
            <article className="service-card" key={service.id}>
              <div className="service-icon">
                <MapPin size={18} />
              </div>
              <span className="service-kicker">{service.open ? 'BUKA' : 'TUTUP'}</span>
              <h3>{service.name}</h3>
              <p>{service.location}</p>
              <div className="service-card-footer">
                <span className={service.open ? '' : 'closed-status'}>
                  <i /> {service.open ? `${service.waiting} menunggu · ${service.wait}` : 'Loket tutup'}
                </span>
                <Link to={`/queue?service=${service.id}`} aria-label={`Ambil antrean ${service.name}`}>
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section">
        <div className="section-shell how-inner">
          <div className="how-heading">
            <span className="eyebrow">ALUR SINGKAT</span>
            <h2>Tiga langkah tanpa menunggu di ruang tunggu.</h2>
            <p>
              Dirancang agar mahasiswa dan tamu dapat mengurus administrasi dengan tenang.
            </p>
          </div>
          <div className="steps-list">
            <div className="step-row">
              <span className="step-number">01</span>
              <div>
                <h3>Ambil nomor & kode tracking</h3>
                <p>Pilih layanan yang dituju dan simpan kode tracking 8 karakter.</p>
              </div>
              <ArrowRight size={16} className="step-arrow" />
            </div>
            <div className="step-row">
              <span className="step-number">02</span>
              <div>
                <h3>Pantau dari mana saja</h3>
                <p>Halaman tracking diperbarui otomatis setiap 10 detik.</p>
              </div>
              <ArrowRight size={16} className="step-arrow" />
            </div>
            <div className="step-row">
              <span className="step-number">03</span>
              <div>
                <h3>Menuju loket saat dipanggil</h3>
                <p>Datang ke loket yang tertera ketika nomor panggil Anda muncul.</p>
              </div>
              <ArrowRight size={16} className="step-arrow" />
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section section-shell">
        <div>
          <span className="eyebrow">SIAP DILAYANI</span>
          <h2>Mulai ambil nomor antrean sekarang.</h2>
        </div>
        <div className="cta-copy">
          <p>Pilih layanan PMB, Tata Usaha, atau konsultasi akademik dalam satu portal.</p>
          <Link className="button button-primary" to="/queue">
            Buka halaman antrean <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  )
}
