import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.rol)) {
    // Redirige al panel correspondiente según su rol real
    const rutaPorRol = {
      ADMIN: '/admin',
      DOCENTE: '/docente',
      ESTUDIANTE: '/estudiante'
    };
    return <Navigate to={rutaPorRol[user.rol] || '/login'} replace />;
  }

  return children;
}