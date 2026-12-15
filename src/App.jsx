import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import EditUseCase from './pages/EditUseCase'
import Login from './pages/Login'
import MyUseCases from './pages/MyUseCases'
import NewUseCase from './pages/NewUseCase'
import Review from './pages/Review'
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
        <Route path="/use-cases/new" element={<NewUseCase />} />
        <Route path="/use-cases/:id/edit" element={<EditUseCase />} />
        <Route path="/dashboard" element={<ProtectedRoute managerOnly><Dashboard /></ProtectedRoute>} />
        <Route path="/review" element={<ProtectedRoute managerOnly><Review /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/my-use-cases" replace />} />
    </Routes>
  )
}
