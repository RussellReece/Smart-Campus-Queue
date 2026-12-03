import { getAdapter } from './adapters/index.js'

// SEQ-6 ringkasan operasional Admin (read-only); PROPOSED GET /api/admin/dashboard
export function getAdminDashboardSummary(options = {}) {
  const adapter = getAdapter()
  if (typeof adapter.getAdminDashboardSummary !== 'function') {
    return {
      ok: false,
      status: 500,
      message: 'Layanan ringkasan dashboard belum tersedia.',
    }
  }
  return adapter.getAdminDashboardSummary(options)
}
