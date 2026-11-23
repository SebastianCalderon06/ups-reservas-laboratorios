import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, MonitorCheck } from 'lucide-react';

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const usuario = await login(correo, password);
      if (usuario.rol === 'ADMIN') navigate('/admin');
      else if (usuario.rol === 'DOCENTE') navigate('/docente');
      else navigate('/estudiante');
    } catch (err) {
      setError(err.message);
    }
  };

  const autocompletar = (email) => {
    setCorreo(email);
    setPassword('123456');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 border border-slate-200">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-blue-900 text-white p-3 rounded-full mb-3">
            <MonitorCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 text-center">
            Gestión de Laboratorios
          </h1>
          <p className="text-sm text-slate-500">Carrera de Computación - UPS</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Correo Institucional
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="usuario@ups.edu.ec"
                className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-900 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition"
          >
            Iniciar Sesión
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-500 mb-2 text-center font-medium">
            Accesos rápidos de prueba (Clave: 123456):
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => autocompletar('admin@ups.edu.ec')}
              className="py-1.5 px-2 bg-slate-800 text-white rounded hover:bg-slate-700"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => autocompletar('ctimbi@ups.edu.ec')}
              className="py-1.5 px-2 bg-emerald-700 text-white rounded hover:bg-emerald-600"
            >
              Docente
            </button>
            <button
              type="button"
              onClick={() => autocompletar('scalderon@est.ups.edu.ec')}
              className="py-1.5 px-2 bg-indigo-700 text-white rounded hover:bg-indigo-600"
            >
              Estudiante
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}