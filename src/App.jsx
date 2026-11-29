
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DocenteDashboard from './pages/DocenteDashboard';
import EstudianteDashboard from './pages/EstudianteDashboard';

import useEstadosReservas from './hooks/useEstadosReservas';

export default function App() {

  // Actualizar automáticamente los estados
  useEstadosReservas();

  return (

    <AuthProvider>

      <BrowserRouter>

        <Routes>

          {/* LOGIN */}

          <Route
            path="/login"
            element={<Login />}
          />

          {/* ADMINISTRADOR */}

          <Route
            path="/admin/*"
            element={

              <ProtectedRoute allowedRoles={['ADMIN']}>

                <AdminDashboard />

              </ProtectedRoute>

            }
          />

          {/* DOCENTE */}

          <Route
            path="/docente/*"
            element={

              <ProtectedRoute allowedRoles={['DOCENTE']}>

                <DocenteDashboard />

              </ProtectedRoute>

            }
          />

          {/* ESTUDIANTE */}

          <Route
            path="/estudiante/*"
            element={

              <ProtectedRoute allowedRoles={['ESTUDIANTE']}>

                <EstudianteDashboard />

              </ProtectedRoute>

            }
          />

          {/* RUTA POR DEFECTO */}

          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>

      </BrowserRouter>

    </AuthProvider>

  );

}
