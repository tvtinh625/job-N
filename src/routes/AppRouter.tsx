import { Routes, Route } from 'react-router-dom'
import ProjectDetail from '../pages/ProjectDetail.tsx'
import ProjectsList from '../pages/ProjectsList.tsx'
import UploadProject from '../pages/UploadProject.tsx'
import Login from '../pages/Login.tsx'
import AppLayout from '../layouts/AppLayout.tsx'

export default function AppRouter() {
  return (
    <Routes>
      {/* Auth pages (no header/footer) */}
      <Route path="login" element={<Login />} />

      {/* All other routes are wrapped by AppLayout so they show header/body/footer */}
      <Route element={<AppLayout />}>
        <Route index element={<ProjectsList />} />

        <Route path="admin/upload" element={<UploadProject />} />
        <Route path="admin/detail/:id" element={<ProjectDetail />} />
      </Route>
    </Routes>
  )
}
