import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import RequireRole from '../components/auth/RequireRole.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import StudentLayout from '../layouts/StudentLayout.jsx'
import LecturerLayout from '../layouts/LecturerLayout.jsx'
import AdminLayout from '../layouts/AdminLayout.jsx'
import Home from '../pages/public/Home.jsx'
import TakeQueue from '../pages/public/TakeQueue.jsx'
import TrackQueue from '../pages/public/TrackQueue.jsx'
import LobbyDisplay from '../pages/public/LobbyDisplay.jsx'
import StudentDashboard from '../pages/student/StudentDashboard.jsx'
import StudentLogin from '../pages/student/StudentLogin.jsx'
import Booking from '../pages/student/Booking.jsx'
import MyAppointments from '../pages/student/MyAppointments.jsx'
import LetterRequests from '../pages/student/LetterRequests.jsx'
import LecturerDashboard from '../pages/lecturer/LecturerDashboard.jsx'
import LecturerLogin from '../pages/lecturer/LecturerLogin.jsx'
import LecturerAvailability from '../pages/lecturer/LecturerAvailability.jsx'
import LecturerAppointments from '../pages/lecturer/LecturerAppointments.jsx'
import LecturerStudents from '../pages/lecturer/LecturerStudents.jsx'
import AdminDashboard from '../pages/admin/AdminDashboard.jsx'
import AdminLogin from '../pages/admin/AdminLogin.jsx'
import QueueManagement from '../pages/admin/QueueManagement.jsx'
import ScheduleManagement from '../pages/admin/ScheduleManagement.jsx'
import AppointmentManagement from '../pages/admin/AppointmentManagement.jsx'
import LetterManagement from '../pages/admin/LetterManagement.jsx'
import UserManagement from '../pages/admin/UserManagement.jsx'
import Settings from '../pages/admin/Settings.jsx'
import NotFound from '../pages/NotFound.jsx'

const StyleGuidePage = import.meta.env.DEV
  ? lazy(() => import('../pages/dev/StyleGuidePage.jsx'))
  : null

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/display" element={<LobbyDisplay />} />

      <Route path="/" element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="queue" element={<TakeQueue />} />
        <Route path="track" element={<TrackQueue />} />
        <Route path="track/:code" element={<TrackQueue />} />
      </Route>

      <Route path="/student/login" element={<StudentLogin />} />
      <Route
        path="/student"
        element={
          <RequireRole role="student">
            <StudentLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="booking" element={<Booking />} />
        <Route path="appointments" element={<MyAppointments />} />
        <Route path="letters" element={<LetterRequests />} />
      </Route>

      <Route path="/lecturer/login" element={<LecturerLogin />} />
      <Route
        path="/lecturer"
        element={
          <RequireRole role="lecturer">
            <LecturerLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<LecturerDashboard />} />
        <Route path="availability" element={<LecturerAvailability />} />
        <Route path="appointments" element={<LecturerAppointments />} />
        <Route path="students" element={<LecturerStudents />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="queues" element={<QueueManagement />} />
        <Route path="schedules" element={<ScheduleManagement />} />
        <Route path="appointments" element={<AppointmentManagement />} />
        <Route path="letters" element={<LetterManagement />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {import.meta.env.DEV && StyleGuidePage && (
        <Route
          path="/dev/style-guide"
          element={
            <Suspense fallback={null}>
              <StyleGuidePage />
            </Suspense>
          }
        />
      )}

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
