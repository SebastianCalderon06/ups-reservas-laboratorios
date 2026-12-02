import ReportesAdmin from '../components/ReportesAdmin';
import { BarChart3 as IconoReportes } from 'lucide-react';

import Notificaciones from '../components/Notificaciones';
import CampanaNotificaciones from '../components/CampanaNotificaciones';

import GestionIncidencias from '../components/GestionIncidencias';
import { Wrench } from 'lucide-react';

import GestionReservas from '../components/GestionReservas';
import CalendarioSemanal from '../components/CalendarioSemanal';

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminRepository } from '../repositories/adminRepository';
import {
  Server,
  Cpu,
  Users,
  Plus,
  Edit2,
  Trash2,
  LogOut,
  Clock
} from 'lucide-react';

import GestionHorarios from '../components/GestionHorarios';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('laboratorios');

  // Estados de listas
  const [labs, setLabs] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  // Formularios
  const [labForm, setLabForm] = useState({
    id: null,
    nombre: '',
    ubicacion: '',
    capacidad: 20,
    software_instalado: '',
    foto_url: '',
    estado: 'DISPONIBLE'
  });

  const [eqForm, setEqForm] = useState({
    id: null,
    codigo: '',
    tipo: '',
    laboratorio_id: '',
    estado: 'OPERATIVO'
  });

  const [usrForm, setUsrForm] = useState({
    id: null,
    nombre: '',
    correo: '',
    password: '',
    rol: 'ESTUDIANTE',
    activo: true
  });

  // Cargar datos
  const cargarTodo = async () => {
    const [l, e, u] = await Promise.all([
      adminRepository.getLaboratorios(),
      adminRepository.getEquiposConLab(),
      adminRepository.getUsuarios()
    ]);

    setLabs(l);
    setEquipos(e);
    setUsuarios(u);

    if (l.length > 0) {
      setEqForm(prev => ({
        ...prev,
        laboratorio_id: prev.laboratorio_id || l[0].id
      }));
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  // ==========================
  // GESTIÓN DE LABORATORIOS
  // ==========================

  const limpiarLab = () => {
    setLabForm({
      id: null,
      nombre: '',
      ubicacion: '',
      capacidad: 20,
      software_instalado: '',
      foto_url: '',
      estado: 'DISPONIBLE'
    });
  };

  const handleSaveLab = async (e) => {
    e.preventDefault();

    try {
      await adminRepository.saveLaboratorio(labForm);
      limpiarLab();
      await cargarTodo();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteLab = async (id) => {
    if (!confirm('¿Eliminar este laboratorio y todos sus equipos?')) {
      return;
    }

    try {
      await adminRepository.deleteLaboratorio(id);
      await cargarTodo();
    } catch (err) {
      alert(err.message);
    }
  };

  // ==========================
  // GESTIÓN DE EQUIPOS
  // ==========================

  const limpiarEq = () => {
    setEqForm({
      id: null,
      codigo: '',
      tipo: '',
      laboratorio_id: labs[0]?.id || '',
      estado: 'OPERATIVO'
    });
  };

  const handleSaveEq = async (e) => {
    e.preventDefault();

    try {
      await adminRepository.saveEquipo(eqForm);
      limpiarEq();
      await cargarTodo();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteEq = async (id) => {
    if (!confirm('¿Eliminar este equipo?')) {
      return;
    }

    try {
      await adminRepository.deleteEquipo(id);
      await cargarTodo();
    } catch (err) {
      alert(err.message);
    }
  };

  // ==========================
  // GESTIÓN DE USUARIOS
  // ==========================

  const limpiarUsr = () => {
    setUsrForm({
      id: null,
      nombre: '',
      correo: '',
      password: '',
      rol: 'ESTUDIANTE',
      activo: true
    });
  };

  const handleSaveUsr = async (e) => {
    e.preventDefault();

    try {
      await adminRepository.saveUsuario(usrForm);
      limpiarUsr();
      await cargarTodo();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteUsr = async (id) => {
    if (!confirm('¿Eliminar este usuario?')) {
      return;
    }

    try {
      await adminRepository.deleteUsuario(id);
      await cargarTodo();
    } catch (err) {
      alert(err.message);
    }
  };

  // ==========================
  // INTERFAZ DEL ADMINISTRADOR
  // ==========================

  return (
    <div className="min-h-screen bg-slate-100">

      {/* ENCABEZADO */}

      <header className="bg-slate-900 text-white shadow-md">

        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap justify-between items-center gap-4">

          <div>

            <span className="text-xs uppercase tracking-wider bg-amber-500 text-slate-950 font-bold px-2 py-0.5 rounded">
              Administrador
            </span>

            <h1 className="text-xl font-bold mt-1">
              Panel de Control de Laboratorios
            </h1>

          </div>

          <div className="flex items-center gap-4">

            <span className="text-sm text-slate-300">
              {user?.nombre}
            </span>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-sm border border-slate-700"
            >
              <LogOut size={16} />
              Salir
            </button>

          </div>

        </div>

        {/* NAVEGACIÓN */}

        <nav className="max-w-7xl mx-auto px-4 flex gap-2 overflow-x-auto border-t border-slate-800">

          <button
            type="button"
            onClick={() => setTab('laboratorios')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
              tab === 'laboratorios'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Server size={16} />
            Laboratorios ({labs.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('equipos')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
              tab === 'equipos'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Cpu size={16} />
            Equipos ({equipos.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('usuarios')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
              tab === 'usuarios'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Users size={16} />
            Usuarios ({usuarios.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('horarios')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
              tab === 'horarios'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Clock size={16} />
            Horarios
          </button>

                  <button
            type="button"
            onClick={() => setTab('calendario')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
              tab === 'calendario'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Clock size={16} />
            Calendario
          </button>

          <button
            type="button"
            onClick={() => setTab('reservas')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
              tab === 'reservas'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Reservas
          </button>

          <button
            type="button"
            onClick={() => setTab('incidencias')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
              tab === 'incidencias'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Wrench size={16} />
            Incidencias
          </button>


          <button
            type="button"
            onClick={() => setTab('notificaciones')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
              tab === 'notificaciones'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <CampanaNotificaciones />
            Notificaciones
          </button>


          <button
            type="button"
            onClick={() => setTab('reportes')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
              tab === 'reportes'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <IconoReportes size={16} />
            Reportes
          </button>

</nav>

      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6">

        {/* ========================== */}
        {/* PESTAÑA 1: LABORATORIOS    */}
        {/* ========================== */}

        {tab === 'laboratorios' && (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <form
              onSubmit={handleSaveLab}
              className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3 h-fit"
            >

              <h2 className="font-bold text-slate-800 flex items-center gap-2">
                <Plus size={18} />
                {labForm.id
                  ? 'Editar Laboratorio'
                  : 'Nuevo Laboratorio'}
              </h2>

              <input
                type="text"
                required
                placeholder="Nombre (ej. Lab de Redes)"
                value={labForm.nombre}
                onChange={e => setLabForm({
                  ...labForm,
                  nombre: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <input
                type="text"
                required
                placeholder="Ubicación (ej. Bloque A - Piso 2)"
                value={labForm.ubicacion}
                onChange={e => setLabForm({
                  ...labForm,
                  ubicacion: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <div className="grid grid-cols-2 gap-2">

                <div>

                  <label className="text-xs text-slate-500">
                    Capacidad
                  </label>

                  <input
                    type="number"
                    min="1"
                    required
                    value={labForm.capacidad}
                    onChange={e => setLabForm({
                      ...labForm,
                      capacidad: e.target.value
                    })}
                    className="w-full p-2 border rounded-lg text-sm"
                  />

                </div>

                <div>

                  <label className="text-xs text-slate-500">
                    Estado
                  </label>

                  <select
                    value={labForm.estado}
                    onChange={e => setLabForm({
                      ...labForm,
                      estado: e.target.value
                    })}
                    className="w-full p-2 border rounded-lg text-sm"
                  >
                    <option value="DISPONIBLE">
                      Disponible
                    </option>

                    <option value="MANTENIMIENTO">
                      En Mantenimiento
                    </option>

                  </select>

                </div>

              </div>

              <textarea
                required
                rows="2"
                placeholder="Software instalado (ej. VS Code, Docker, Packet Tracer)"
                value={labForm.software_instalado}
                onChange={e => setLabForm({
                  ...labForm,
                  software_instalado: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <input
                type="url"
                placeholder="URL de foto (opcional)"
                value={labForm.foto_url}
                onChange={e => setLabForm({
                  ...labForm,
                  foto_url: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <div className="flex gap-2 pt-2">

                <button
                  type="submit"
                  className="flex-1 bg-slate-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-800"
                >
                  {labForm.id ? 'Actualizar' : 'Guardar'}
                </button>

                {labForm.id && (
                  <button
                    type="button"
                    onClick={limpiarLab}
                    className="px-3 py-2 border rounded-lg text-sm"
                  >
                    Cancelar
                  </button>
                )}

              </div>

            </form>

            {/* LISTA DE LABORATORIOS */}

            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">

              {labs.map(lab => (

                <div
                  key={lab.id}
                  className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col"
                >

                  {lab.foto_url && (
                    <img
                      src={lab.foto_url}
                      alt={lab.nombre}
                      className="h-36 w-full object-cover"
                    />
                  )}

                  <div className="p-4 flex-1 flex flex-col justify-between">

                    <div>

                      <div className="flex justify-between items-start gap-2">

                        <h3 className="font-bold text-slate-800">
                          {lab.nombre}
                        </h3>

                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            lab.estado === 'DISPONIBLE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {lab.estado}
                        </span>

                      </div>

                      <p className="text-xs text-slate-500 mt-1">
                        {lab.ubicacion} • Capacidad: {lab.capacidad} puestos
                      </p>

                      <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded border">
                        <strong>Software:</strong> {lab.software_instalado}
                      </p>

                    </div>

                    <div className="flex justify-end gap-2 mt-4 pt-3 border-t">

                      <button
                        type="button"
                        onClick={() => setLabForm(lab)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                        title="Editar"
                      >
                        <Edit2 size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteLab(lab.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        title="Eliminar"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          </div>

        )}

        {/* ========================== */}
        {/* PESTAÑA 2: EQUIPOS         */}
        {/* ========================== */}

        {tab === 'equipos' && (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <form
              onSubmit={handleSaveEq}
              className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3 h-fit"
            >

              <h2 className="font-bold text-slate-800 flex items-center gap-2">
                <Plus size={18} />
                {eqForm.id ? 'Editar Equipo' : 'Nuevo Equipo'}
              </h2>

              <input
                type="text"
                required
                placeholder="Código (ej. WEB-PC04)"
                value={eqForm.codigo}
                onChange={e => setEqForm({
                  ...eqForm,
                  codigo: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <input
                type="text"
                required
                placeholder="Tipo (ej. PC Escritorio, Router Cisco)"
                value={eqForm.tipo}
                onChange={e => setEqForm({
                  ...eqForm,
                  tipo: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <div>

                <label className="text-xs text-slate-500">
                  Laboratorio asignado
                </label>

                <select
                  required
                  value={eqForm.laboratorio_id}
                  onChange={e => setEqForm({
                    ...eqForm,
                    laboratorio_id: e.target.value
                  })}
                  className="w-full p-2 border rounded-lg text-sm"
                >

                  <option value="">
                    Seleccionar laboratorio
                  </option>

                  {labs.map(l => (
                    <option key={l.id} value={l.id}>
                      {l.nombre}
                    </option>
                  ))}

                </select>

              </div>

              <div>

                <label className="text-xs text-slate-500">
                  Estado operativo
                </label>

                <select
                  value={eqForm.estado}
                  onChange={e => setEqForm({
                    ...eqForm,
                    estado: e.target.value
                  })}
                  className="w-full p-2 border rounded-lg text-sm"
                >

                  <option value="OPERATIVO">
                    Operativo
                  </option>

                  <option value="DANADO">
                    Dañado
                  </option>

                  <option value="EN_REPARACION">
                    En Reparación
                  </option>

                </select>

              </div>

              <div className="flex gap-2 pt-2">

                <button
                  type="submit"
                  className="flex-1 bg-slate-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-800"
                >
                  {eqForm.id ? 'Actualizar' : 'Guardar'}
                </button>

                {eqForm.id && (
                  <button
                    type="button"
                    onClick={limpiarEq}
                    className="px-3 py-2 border rounded-lg text-sm"
                  >
                    Cancelar
                  </button>
                )}

              </div>

            </form>

            {/* TABLA DE EQUIPOS */}

            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 border-b text-slate-600">

                  <tr>
                    <th className="p-3">Código</th>
                    <th className="p-3">Tipo</th>
                    <th className="p-3">Laboratorio</th>
                    <th className="p-3">Estado</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>

                </thead>

                <tbody className="divide-y">

                  {equipos.map(eq => (

                    <tr
                      key={eq.id}
                      className="hover:bg-slate-50"
                    >

                      <td className="p-3 font-mono font-semibold">
                        {eq.codigo}
                      </td>

                      <td className="p-3">
                        {eq.tipo}
                      </td>

                      <td className="p-3 text-slate-600">
                        {eq.laboratorio_nombre}
                      </td>

                      <td className="p-3">

                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            eq.estado === 'OPERATIVO'
                              ? 'bg-emerald-100 text-emerald-800'
                              : eq.estado === 'DANADO'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {eq.estado}
                        </span>

                      </td>

                      <td className="p-3 text-right space-x-1">

                        <button
                          type="button"
                          onClick={() => setEqForm(eq)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="Editar"
                        >
                          <Edit2 size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteEq(eq.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          title="Eliminar"
                        >
                          <Trash2 size={15} />
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}

        {/* ========================== */}
        {/* PESTAÑA 3: USUARIOS        */}
        {/* ========================== */}

        {tab === 'usuarios' && (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <form
              onSubmit={handleSaveUsr}
              className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3 h-fit"
            >

              <h2 className="font-bold text-slate-800 flex items-center gap-2">
                <Plus size={18} />
                {usrForm.id ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h2>

              <input
                type="text"
                required
                placeholder="Nombre completo"
                value={usrForm.nombre}
                onChange={e => setUsrForm({
                  ...usrForm,
                  nombre: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <input
                type="email"
                required
                placeholder="Correo institucional"
                value={usrForm.correo}
                onChange={e => setUsrForm({
                  ...usrForm,
                  correo: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <input
                type="password"
                required={!usrForm.id}
                placeholder={
                  usrForm.id
                    ? 'Nueva contraseña (dejar vacío para mantener)'
                    : 'Contraseña'
                }
                value={usrForm.password}
                onChange={e => setUsrForm({
                  ...usrForm,
                  password: e.target.value
                })}
                className="w-full p-2 border rounded-lg text-sm"
              />

              <div className="grid grid-cols-2 gap-2">

                <div>

                  <label className="text-xs text-slate-500">
                    Rol
                  </label>

                  <select
                    value={usrForm.rol}
                    onChange={e => setUsrForm({
                      ...usrForm,
                      rol: e.target.value
                    })}
                    className="w-full p-2 border rounded-lg text-sm"
                  >

                    <option value="ESTUDIANTE">
                      Estudiante
                    </option>

                    <option value="DOCENTE">
                      Docente
                    </option>

                    <option value="ADMIN">
                      Administrador
                    </option>

                  </select>

                </div>

                <div>

                  <label className="text-xs text-slate-500">
                    Estado cuenta
                  </label>

                  <select
                    value={usrForm.activo ? 'true' : 'false'}
                    onChange={e => setUsrForm({
                      ...usrForm,
                      activo: e.target.value === 'true'
                    })}
                    className="w-full p-2 border rounded-lg text-sm"
                  >

                    <option value="true">
                      Activo
                    </option>

                    <option value="false">
                      Inactivo
                    </option>

                  </select>

                </div>

              </div>

              <div className="flex gap-2 pt-2">

                <button
                  type="submit"
                  className="flex-1 bg-slate-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-800"
                >
                  {usrForm.id ? 'Actualizar' : 'Guardar'}
                </button>

                {usrForm.id && (
                  <button
                    type="button"
                    onClick={limpiarUsr}
                    className="px-3 py-2 border rounded-lg text-sm"
                  >
                    Cancelar
                  </button>
                )}

              </div>

            </form>

            {/* TABLA DE USUARIOS */}

            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 border-b text-slate-600">

                  <tr>
                    <th className="p-3">Nombre</th>
                    <th className="p-3">Correo</th>
                    <th className="p-3">Rol</th>
                    <th className="p-3">Estado</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>

                </thead>

                <tbody className="divide-y">

                  {usuarios.map(u => (

                    <tr
                      key={u.id}
                      className="hover:bg-slate-50"
                    >

                      <td className="p-3 font-medium">
                        {u.nombre}
                      </td>

                      <td className="p-3 text-slate-600">
                        {u.correo}
                      </td>

                      <td className="p-3">

                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                          {u.rol}
                        </span>

                      </td>

                      <td className="p-3">

                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            u.activo
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </span>

                      </td>

                      <td className="p-3 text-right space-x-1">

                        <button
                          type="button"
                          onClick={() => setUsrForm({
                            ...u,
                            password: ''
                          })}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="Editar"
                        >
                          <Edit2 size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteUsr(u.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          title="Eliminar"
                        >
                          <Trash2 size={15} />
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}

        {/* ========================== */}
        {/* PESTAÑA 4: HORARIOS        */}
        {/* ========================== */}

        {tab === 'horarios' && (

          <div className="space-y-4">

            <div className="bg-white rounded-xl border border-slate-200 p-4">

              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Clock size={22} />
                Gestión de horarios y bloqueos
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Administra las franjas de atención y los bloqueos
                de los laboratorios.
              </p>

            </div>

            <GestionHorarios />

          </div>

        )}

              {/* PESTAÑA 5: CALENDARIO SEMANAL */}
        {tab === 'calendario' && (
          <CalendarioSemanal />
        )}

        {/* PESTAÑA 6: GESTIÓN DE RESERVAS */}
        {tab === 'reservas' && (
          <GestionReservas />
        )}


        {/* PESTAÑA 7: INCIDENCIAS */}

        {tab === 'incidencias' && (
          <GestionIncidencias />
        )}


        {/* NOTIFICACIONES */}

        {tab === 'notificaciones' && (
          <Notificaciones />
        )}


        {/* REPORTES ADMINISTRATIVOS */}

        {tab === 'reportes' && (
          <ReportesAdmin />
        )}

</main>

    </div>
  );
}
