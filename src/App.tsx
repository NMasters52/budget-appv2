import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/hooks/useAuth'
import ProtectedRoute from '@/components/ProtectedRoute'
import { Layout } from '@/components/Layout'
import Dashboard from '@/pages/Dashboard'
import Bills from '@/pages/Bills'
import Transactions from '@/pages/Transactions'
import Upload from '@/pages/Upload'
import Accounts from '@/pages/Accounts'
import Login from '@/pages/Login'
import Signup from '@/pages/Signup'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected routes with layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="bills" element={<Bills />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="upload" element={<Upload />} />
            <Route path="accounts" element={<Accounts />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
