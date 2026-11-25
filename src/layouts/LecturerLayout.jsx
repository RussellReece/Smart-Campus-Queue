import DashboardLayout from '../components/DashboardLayout.jsx'
import { ROLE_NAVIGATION } from '../constants/navigation.js'

export default function LecturerLayout() {
  return (
    <DashboardLayout
      title={ROLE_NAVIGATION.lecturer.title}
      menus={ROLE_NAVIGATION.lecturer.menus}
      userName="Dr. Budi Santoso"
      role="lecturer"
    />
  )
}
