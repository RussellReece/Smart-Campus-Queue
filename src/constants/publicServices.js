// Hanya layanan publik tanpa login/data mahasiswa (SRS v1.2 v1 baseline: PMB dan Tata Usaha)
export const PUBLIC_QUEUE_SERVICE_IDS = ['pmb', 'tu']

export function filterPublicServices(services = []) {
  return (Array.isArray(services) ? services : []).filter((service) =>
    PUBLIC_QUEUE_SERVICE_IDS.includes(service.id),
  )
}
