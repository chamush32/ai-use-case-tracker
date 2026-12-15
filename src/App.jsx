import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import MyUseCases from './pages/MyUseCases'
import Signup from './pages/Signup'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/my-use-cases" element={<MyUseCases />} />
      </Route>
      <Route path="*" element={<Navigate to="/my-use-cases" replace />} />
    </Routes>
  )
}
