import DashboardLayout from '../components/DashboardLayout.jsx'
import { ROLE_NAVIGATION } from '../constants/navigation.js'

export default function AdminLayout() {
  return (
    <DashboardLayout
      title={ROLE_NAVIGATION.admin.title}
      menus={ROLE_NAVIGATION.admin.menus}
      userName="Jordan Davis"
      role="admin"
    />
  )
}
