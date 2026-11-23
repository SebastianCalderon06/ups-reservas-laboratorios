import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';

function PanelTemporal({ titulo, colorBg }) {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className={`${colorBg} text-white p-4 flex justify-between items-center shadow`}>
        <div>
          <h1 className="font-bold text-lg">{titulo}</h1>
          <p className="text-xs opacity-90">{user?.nombre} ({user?.rol})</p>
        </div>
        <button onClick={logout} className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded text-sm">
          Cerrar sesión
        </button>
      </header>
      <main className="p-6 max-w-6xl mx-auto">
        <div className="bg-white p-6 rounded-lg shadow border">
          <p className="text-slate-700">Sesión iniciada correctamente con contraseña verificada por hash.</p>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <PanelTemporal titulo="Panel de Administración" colorBg="bg-slate-900" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/docente/*"
            element={
              <ProtectedRoute allowedRoles={['DOCENTE']}>
                <PanelTemporal titulo="Portal Docente" colorBg="bg-emerald-800" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/estudiante/*"
            element={
              <ProtectedRoute allowedRoles={['ESTUDIANTE']}>
                <PanelTemporal titulo="Portal Estudiante" colorBg="bg-indigo-800" />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}