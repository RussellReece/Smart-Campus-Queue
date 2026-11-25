import { useState } from 'react'
import { Check, Save } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Input from '../../components/ui/Input.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Select from '../../components/ui/Select.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import { getSettings, saveSettings } from '../../services/settingsService.js'

export default function Settings() {
  const [settings, setSettings] = useState(() => getSettings())
  const [notice, setNotice] = useState('')

  function handleSave(e) {
    e.preventDefault()
    saveSettings(settings)
    setNotice('Pengaturan sistem berhasil disimpan.')
  }

  return (
    <>
      <PageHeader
        eyebrow="PENGATURAN SISTEM"
        title="Konfigurasi Layanan & Institusi"
        description="Kelola informasi kampus, jam operasional, batas waktu no-show antrean, dan preferensi aplikasi."
      />

      {notice && (
        <div className="inline-success" role="status">
          <Check size={16} /> {notice}
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: 'grid', gap: 16 }}>
        <Card>
          <div className="form-section-title">
            <span className="form-step">01</span>
            <div>
              <h2>Informasi Institusi</h2>
              <p>Identitas resmi yang ditampilkan pada portal publik dan tiket antrean.</p>
            </div>
          </div>
          <div className="form-grid">
            <Input
              id="inst-name"
              label="Nama Institusi"
              value={settings.institution_name || ''}
              onChange={(e) => setSettings({ ...settings, institution_name: e.target.value })}
              required
            />
            <Input
              id="inst-email"
              label="Email Resmi"
              type="email"
              value={settings.institution_email || ''}
              onChange={(e) => setSettings({ ...settings, institution_email: e.target.value })}
              required
            />
            <Input
              id="inst-phone"
              label="Nomor Telepon"
              value={settings.institution_phone || ''}
              onChange={(e) => setSettings({ ...settings, institution_phone: e.target.value })}
            />
            <Textarea
              id="inst-address"
              label="Alamat Kampus"
              value={settings.institution_address || ''}
              onChange={(e) => setSettings({ ...settings, institution_address: e.target.value })}
            />
          </div>
        </Card>

        <Card>
          <div className="form-section-title">
            <span className="form-step">02</span>
            <div>
              <h2>Jam Operasional & Aturan Layanan</h2>
              <p>Atur jam buka loket, durasi default slot, dan batas tunggu no-show.</p>
            </div>
          </div>
          <div className="form-grid">
            <Input
              id="open-hour"
              label="Jam Buka Layanan"
              type="time"
              value={settings.open_hour || '08:00'}
              onChange={(e) => setSettings({ ...settings, open_hour: e.target.value })}
            />
            <Input
              id="close-hour"
              label="Jam Tutup Layanan"
              type="time"
              value={settings.close_hour || '16:00'}
              onChange={(e) => setSettings({ ...settings, close_hour: e.target.value })}
            />
            <Select
              id="slot-duration"
              label="Durasi Default Bimbingan"
              value={String(settings.default_slot_duration || 30)}
              onChange={(e) =>
                setSettings({ ...settings, default_slot_duration: Number(e.target.value) })
              }
              options={[
                { value: '30', label: '30 Menit (Default)' },
                { value: '45', label: '45 Menit' },
                { value: '60', label: '60 Menit' },
              ]}
            />
            <Input
              id="no-show-min"
              label="Batas Tunggu No-Show (Menit)"
              type="number"
              min={1}
              max={15}
              value={settings.no_show_minutes ?? 3}
              onChange={(e) =>
                setSettings({ ...settings, no_show_minutes: Number(e.target.value) })
              }
            />
          </div>
          <div className="form-submit-row">
            <span>Perubahan berlaku langsung pada operasional antrean dan bimbingan.</span>
            <Button type="submit" variant="primary">
              <Save size={16} /> Simpan Pengaturan
            </Button>
          </div>
        </Card>
      </form>
    </>
  )
}
