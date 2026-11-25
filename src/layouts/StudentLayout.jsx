import DashboardLayout from '../components/DashboardLayout.jsx'
import { ROLE_NAVIGATION } from '../constants/navigation.js'

export default function StudentLayout() {
  return (
    <DashboardLayout
      title={ROLE_NAVIGATION.student.title}
      menus={ROLE_NAVIGATION.student.menus}
      userName="Andi Pratama"
      role="student"
    />
  )
}
