import { ArrowRight, ArrowUpRight, CheckCircle2, Clock3, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { LoketIllustration } from '../../assets/illustrations/Illustrations.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import { getActiveServices } from '../../services/queueService.js'

export default function Home() {
  const [state, setState] = useState(() => {
    const res = getActiveServices()
    return {
      loading: false,
      error: res.ok ? '' : res.message || 'Gagal memuat daftar layanan.',
      services: res.ok ? res.data || [] : [],
    }
  })

  function handleRetry() {
    setState((s) => ({ ...s, loading: true, error: '' }))
    const res = getActiveServices()
    setState({
      loading: false,
      error: res.ok ? '' : res.message || 'Gagal memuat daftar layanan.',
      services: res.ok ? res.data || [] : [],
    })
  }

  const services = state.services
  const openServices = services.filter((s) => s.open)
  const totalWaiting = openServices.reduce((sum, s) => sum + (Number(s.waiting) || 0), 0)
  const featured = openServices[0] || services[0] || null

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            {services.length > 0 && (
              <div className="hero-pill">
                <span className={openServices.length > 0 ? '' : 'is-closed'} aria-hidden="true" />
                {openServices.length > 0
                  ? `${openServices.length} LAYANAN BUKA · ${totalWaiting} ANTREAN MENUNGGU`
                  : 'SEMUA LOKET SEDANG TUTUP'}
              </div>
            )}
            <h1>Nomor Anda, terbaca jelas dari seberang lobi.</h1>
            <p className="hero-description">
              Ambil tiket antrean Informasi PMB atau Tata Usaha dari ponsel, simpan kode lacak 8
              karakter, dan datang ke loket tepat saat nomor Anda dipanggil.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/queue">
                Ambil antrean <ArrowRight size={16} />
              </Link>
              <Link className="button button-outline" to="/track">
                Lacak kode tiket
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            {state.loading ? (
              <div className="queue-card">
                <LoadingState lines={4} />
              </div>
            ) : featured ? (
              <div className="queue-card">
                <div className="queue-card-top">
                  <div>
                    <span
                      className={`live-dot${featured.open ? '' : ' is-closed'}`}
                      aria-hidden="true"
                    />
                    {featured.open ? 'STATUS LAYANAN: BUKA' : 'STATUS LAYANAN: TUTUP'}
                  </div>
                  {featured.hours && <span className="tabular-nums">{featured.hours}</span>}
                </div>
                <div className="queue-card-title">{featured.name}</div>
                <div className="queue-number tabular-nums">
                  {featured.waiting} <span className="queue-number-unit">menunggu</span>
                </div>
                <div className="queue-position">
                  <div>
                    <span>Status operasional</span>
                    <strong>{featured.open ? 'Melayani antrean' : 'Tutup'}</strong>
                  </div>
                  {featured.wait && (
                    <div>
                      <span>Estimasi tunggu</span>
                      <strong>{featured.wait}</strong>
                    </div>
                  )}
                </div>
                <div className="queue-card-foot">
                  <span>{featured.location}</span>
                  <Link className="text-link" to="/display">
                    Layar lobi <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="trust-strip">
        <span>PAPANKAMPUS · ANTREAN TERPADU</span>
        <div className="trust-items">
          {services.length > 0 && (
            <span>
              <CheckCircle2 size={15} /> {openServices.length} dari {services.length} layanan buka
            </span>
          )}
          <span>
            <Clock3 size={15} /> Pembaruan status tiap 10 detik
          </span>
          <span>
            <MapPin size={15} /> Tanpa menampilkan data pribadi di layar publik
          </span>
        </div>
      </div>

      <section id="services" className="services-section section-shell">
        <div className="section-heading">
          <div>
            <span className="eyebrow">STATUS LOKET KAMPUS</span>
            <h2>Pilih layanan sesuai keperluan administrasi Anda.</h2>
          </div>
          <p>
            Jumlah antrean menunggu, jam operasional, dan persyaratan dokumen ditampilkan langsung
            sebelum Anda mengambil tiket.
          </p>
        </div>

        {state.loading ? (
          <LoadingState lines={4} />
        ) : state.error ? (
          <ErrorState
            illustration={<LoketIllustration />}
            title="Gagal memuat daftar layanan"
            description={state.error}
            onRetry={handleRetry}
          />
        ) : services.length === 0 ? (
          <EmptyState
            illustration={<LoketIllustration />}
            title="Belum ada layanan aktif"
            description="Saat ini belum ada layanan loket yang terdaftar."
          />
        ) : (
          <div className="services-bento">
            <article className="service-featured-block">
              <div className="service-featured-head">
                <span className="eyebrow">
                  {featured.open ? `BUKA · ${featured.hours || ''}` : 'TUTUP'}
                </span>
                <h3>{featured.name}</h3>
                <p>{featured.location}</p>
              </div>
              {featured.requirements && (
                <p className="service-req-note">
                  <strong>Persyaratan:</strong> {featured.requirements}
                </p>
              )}
              <div className="service-featured-stats">
                <div>
                  <span>Antrean menunggu</span>
                  <strong className="tabular-nums">{featured.waiting} orang</strong>
                </div>
                {featured.wait && (
                  <div>
                    <span>Perkiraan tunggu</span>
                    <strong className="tabular-nums">{featured.wait}</strong>
                  </div>
                )}
              </div>
              <div className="service-card-footer">
                <span className={featured.open ? '' : 'closed-status'}>
                  <i aria-hidden="true" />{' '}
                  {featured.open
                    ? `${featured.name}: buka, ${featured.waiting} menunggu`
                    : `${featured.name}: tutup`}
                </span>
                <Link
                  className="button button-outline button-sm"
                  to={`/queue?service=${featured.id}`}
                >
                  Pilih layanan <ArrowUpRight size={15} />
                </Link>
              </div>
            </article>

            <div className="service-side-list">
              {services.slice(1).map((service) => (
                <article className="service-row-card" key={service.id}>
                  <div className="service-row-main">
                    <span className="service-kicker">
                      {service.open ? `BUKA · ${service.hours || ''}` : 'TUTUP'}
                    </span>
                    <h3>{service.name}</h3>
                    <p>{service.location}</p>
                  </div>
                  <div className="service-card-footer">
                    <span className={service.open ? '' : 'closed-status'}>
                      <i aria-hidden="true" />{' '}
                      {service.open
                        ? `${service.waiting} menunggu${service.wait ? ` · ${service.wait}` : ''}`
                        : 'Loket tutup'}
                    </span>
                    <Link
                      to={`/queue?service=${service.id}`}
                      aria-label={`Ambil antrean ${service.name}`}
                    >
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="how-section">
        <div className="section-shell how-inner">
          <div className="how-heading">
            <span className="eyebrow">CARA KERJA</span>
            <h2>Tiga langkah berurutan dari ambil tiket hingga dilayani.</h2>
            <p>
              Kode lacak 8 karakter terpisah dari nomor antrean agar privasi pengunjung tetap
              terjaga.
            </p>
          </div>
          <div className="steps-list">
            <div className="step-row">
              <span className="step-number">01</span>
              <div>
                <h3>Pilih layanan dan ambil tiket</h3>
                <p>Dapatkan nomor antrean (mis. P-012) beserta kode lacak 8 karakter unik.</p>
              </div>
              <ArrowRight size={16} className="step-arrow" aria-hidden="true" />
            </div>
            <div className="step-row">
              <span className="step-number">02</span>
              <div>
                <h3>Lacak posisi dengan kode 8 karakter</h3>
                <p>Halaman lacak memperbarui jumlah antrean di depan Anda setiap 10 detik.</p>
              </div>
              <ArrowRight size={16} className="step-arrow" aria-hidden="true" />
            </div>
            <div className="step-row">
              <span className="step-number">03</span>
              <div>
                <h3>Hadir di loket saat status Dipanggil</h3>
                <p>Tunjukkan nomor antrean kepada petugas loket sebelum batas waktu panggil habis.</p>
              </div>
              <ArrowRight size={16} className="step-arrow" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section section-shell">
        <div>
          <span className="eyebrow">PORTAL LAYANAN</span>
          <h2>Perlu mengambil nomor atau mengecek tiket yang sudah ada?</h2>
        </div>
        <div className="cta-copy">
          <p>Gunakan menu ambil antrean untuk pengunjung baru atau lacak tiket yang sudah dicetak.</p>
          <Link className="button button-outline" to="/queue">
            Ke formulir ambil antrean <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  )
}
