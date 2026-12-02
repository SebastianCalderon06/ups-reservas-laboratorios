import Notificaciones from '../components/Notificaciones';
import CampanaNotificaciones from '../components/CampanaNotificaciones';

import ReportarIncidencias from '../components/ReportarIncidencias';
import { Wrench } from 'lucide-react';

import useReservas from '../hooks/useReservas';

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { reservaRepository } from '../repositories/reservaRepository';
import CalendarioSemanal from '../components/CalendarioSemanal';

import {
  GraduationCap,
  Plus,
  ClipboardList,
  CalendarDays,
  LogOut,
  XCircle
} from 'lucide-react';

const formularioInicial = {
  laboratorio_id: '',
  fecha: '',
  hora_inicio: '08:00',
  hora_fin: '10:00',
  asignatura: '',
  motivo: ''
};

const coloresEstado = {
  PENDIENTE: 'bg-amber-100 text-amber-800',
  APROBADA: 'bg-emerald-100 text-emerald-800',
  RECHAZADA: 'bg-red-100 text-red-800',
  CANCELADA: 'bg-slate-200 text-slate-700',
  FINALIZADA: 'bg-blue-100 text-blue-800'
};

function fechaActual() {
  const fecha = new Date();

  return `${fecha.getFullYear()}-${String(
    fecha.getMonth() + 1
  ).padStart(2, '0')}-${String(
    fecha.getDate()
  ).padStart(2, '0')}`;
}

export default function DocenteDashboard() {

  const { user, logout } = useAuth();

  const [tab, setTab] = useState('nueva');
  const [laboratorios, setLaboratorios] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [form, setForm] = useState(formularioInicial);

  const [error, setError] = useState('');

  useReservas(user?.id, setReservas, setError);

  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [filtro, setFiltro] = useState('TODAS');

  const usuarioId = user?.id;

  // Cargar datos iniciales
  useEffect(() => {

    if (!usuarioId) return;

    let activo = true;

    async function cargarDatos() {

      try {

        const [labs, lista] = await Promise.all([
          reservaRepository.getLaboratorios(),
          reservaRepository.getReservasPorUsuario(usuarioId)
        ]);

        if (!activo) return;

        const disponibles = labs.filter(
          lab => lab.estado === 'DISPONIBLE'
        );

        setLaboratorios(disponibles);
        setReservas(lista);

        setForm(prev => ({
          ...prev,
          laboratorio_id: disponibles[0]?.id || '',
          fecha: prev.fecha || fechaActual()
        }));

      } catch (err) {

        if (activo) {
          setError(err.message);
        }

      }

    }

    cargarDatos();

    return () => {
      activo = false;
    };

  }, [usuarioId]);

  // Recargar historial
  async function recargarReservas() {

    const lista =
      await reservaRepository.getReservasPorUsuario(usuarioId);

    setReservas(lista);

  }

  // Actualizar campos del formulario
  function cambiarCampo(campo, valor) {

    setForm(prev => ({
      ...prev,
      [campo]: valor
    }));

  }

  // Cambiar pestaña
  async function cambiarTab(nuevaTab) {

    setTab(nuevaTab);
    setError('');
    setMensaje('');

    if (nuevaTab === 'reservas') {

      try {
        await recargarReservas();
      } catch (err) {
        setError(err.message);
      }

    }

  }

  // Solicitar laboratorio
  async function handleSave(e) {

    e.preventDefault();

    setError('');
    setMensaje('');
    setGuardando(true);

    try {

      await reservaRepository.crearReserva(
        form,
        usuarioId
      );

      await recargarReservas();

      setForm({
        ...formularioInicial,
        laboratorio_id: laboratorios[0]?.id || '',
        fecha: fechaActual()
      });

      setMensaje(
        'Solicitud registrada correctamente. Está pendiente de aprobación.'
      );

      setTab('reservas');

    } catch (err) {

      setError(err.message);

    } finally {

      setGuardando(false);

    }

  }

  // Cancelar una reserva
  async function handleCancelar(id) {

    if (!confirm('¿Deseas cancelar esta reserva?')) {
      return;
    }

    setError('');
    setMensaje('');

    try {

      await reservaRepository.cancelarReserva(
        id,
        usuarioId
      );

      await recargarReservas();

      setMensaje('Reserva cancelada correctamente.');

    } catch (err) {

      setError(err.message);

    }

  }

  // Verificar si una reserva puede cancelarse
  function puedeCancelar(reserva) {

    const inicio = new Date(
      `${reserva.fecha}T${reserva.hora_inicio}:00`
    );

    return (
      ['PENDIENTE', 'APROBADA'].includes(reserva.estado) &&
      inicio > new Date()
    );

  }

  // Laboratorio seleccionado
  const laboratorioSeleccionado = laboratorios.find(
    lab => lab.id === Number(form.laboratorio_id)
  );

  // Filtrar reservas
  const reservasFiltradas = reservas.filter(
    r => filtro === 'TODAS' || r.estado === filtro
  );

  // Contadores
  const pendientes = reservas.filter(
    r => r.estado === 'PENDIENTE'
  ).length;

  const aprobadas = reservas.filter(
    r => r.estado === 'APROBADA'
  ).length;

  return (

    <div className="min-h-screen bg-slate-100">

      {/* ENCABEZADO */}

      <header className="bg-emerald-900 text-white shadow-md">

        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap justify-between items-center gap-4">

          <div>

            <span className="text-xs uppercase tracking-wider bg-emerald-300 text-emerald-950 font-bold px-2 py-0.5 rounded">
              Docente
            </span>

            <h1 className="text-xl font-bold mt-1 flex items-center gap-2">

              <GraduationCap size={24} />

              Portal Docente

            </h1>

          </div>

          <div className="flex items-center gap-4">

            <span className="text-sm text-emerald-100">
              {user?.nombre}
            </span>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg text-sm"
            >

              <LogOut size={16} />

              Salir

            </button>

          </div>

        </div>

        {/* NAVEGACIÓN */}

        <nav className="max-w-7xl mx-auto px-4 flex gap-2 overflow-x-auto border-t border-emerald-800">

          <button
            type="button"
            onClick={() => cambiarTab('nueva')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
              tab === 'nueva'
                ? 'border-emerald-300 text-emerald-300'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >

            <Plus size={16} />

            Nueva reserva

          </button>

          <button
            type="button"
            onClick={() => cambiarTab('reservas')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
              tab === 'reservas'
                ? 'border-emerald-300 text-emerald-300'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >

            <ClipboardList size={16} />

            Mis reservas ({reservas.length})

          </button>

          <button
            type="button"
            onClick={() => cambiarTab('calendario')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
              tab === 'calendario'
                ? 'border-emerald-300 text-emerald-300'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >

            <CalendarDays size={16} />

            Calendario

          </button>

                  <button
            type="button"
            onClick={() => cambiarTab('incidencias')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
              tab === 'incidencias'
                ? 'border-emerald-300 text-emerald-300'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >
            <Wrench size={16} />
            Incidencias
          </button>


          <button
            type="button"
            onClick={() => cambiarTab('notificaciones')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
              tab === 'notificaciones'
                ? 'border-emerald-300 text-emerald-300'
                : 'border-transparent text-emerald-100 hover:text-white'
            }`}
          >
            <CampanaNotificaciones />
            Notificaciones
          </button>

</nav>

      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-5">

        {/* MENSAJES */}

        {error && (

          <div
            role="alert"
            className="bg-red-100 border border-red-200 text-red-800 p-4 rounded-xl text-sm"
          >

            {error}

          </div>

        )}

        {mensaje && (

          <div
            role="status"
            className="bg-emerald-100 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-sm"
          >

            {mensaje}

          </div>

        )}

        {/* RESUMEN */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          <div className="bg-white border rounded-xl p-4 shadow-sm">

            <p className="text-sm text-slate-500">
              Total de reservas
            </p>

            <p className="text-3xl font-bold text-slate-800 mt-1">
              {reservas.length}
            </p>

          </div>

          <div className="bg-white border rounded-xl p-4 shadow-sm">

            <p className="text-sm text-slate-500">
              Pendientes
            </p>

            <p className="text-3xl font-bold text-amber-600 mt-1">
              {pendientes}
            </p>

          </div>

          <div className="bg-white border rounded-xl p-4 shadow-sm">

            <p className="text-sm text-slate-500">
              Aprobadas
            </p>

            <p className="text-3xl font-bold text-emerald-600 mt-1">
              {aprobadas}
            </p>

          </div>

        </div>

        {/* PESTAÑA 1: NUEVA RESERVA */}

        {tab === 'nueva' && (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <form
              onSubmit={handleSave}
              className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4"
            >

              <h2 className="text-xl font-bold text-slate-800">
                Solicitar laboratorio completo
              </h2>

              <p className="text-sm text-slate-500">
                Completa la información para solicitar un laboratorio
                para tu clase o práctica.
              </p>

              <div>

                <label className="block text-sm font-medium mb-1">
                  Laboratorio
                </label>

                <select
                  required
                  value={form.laboratorio_id}
                  onChange={e =>
                    cambiarCampo('laboratorio_id', e.target.value)
                  }
                  className="w-full border rounded-lg p-2.5 text-sm"
                >

                  <option value="">
                    Seleccionar laboratorio
                  </option>

                  {laboratorios.map(lab => (

                    <option key={lab.id} value={lab.id}>

                      {lab.nombre}

                    </option>

                  ))}

                </select>

              </div>

              <div>

                <label className="block text-sm font-medium mb-1">
                  Fecha de reserva
                </label>

                <input
                  type="date"
                  required
                  min={fechaActual()}
                  value={form.fecha}
                  onChange={e =>
                    cambiarCampo('fecha', e.target.value)
                  }
                  className="w-full border rounded-lg p-2.5 text-sm"
                />

              </div>

              <div className="grid grid-cols-2 gap-4">

                <div>

                  <label className="block text-sm font-medium mb-1">
                    Hora de inicio
                  </label>

                  <input
                    type="time"
                    required
                    value={form.hora_inicio}
                    onChange={e =>
                      cambiarCampo('hora_inicio', e.target.value)
                    }
                    className="w-full border rounded-lg p-2.5 text-sm"
                  />

                </div>

                <div>

                  <label className="block text-sm font-medium mb-1">
                    Hora de fin
                  </label>

                  <input
                    type="time"
                    required
                    value={form.hora_fin}
                    onChange={e =>
                      cambiarCampo('hora_fin', e.target.value)
                    }
                    className="w-full border rounded-lg p-2.5 text-sm"
                  />

                </div>

              </div>

              <div>

                <label className="block text-sm font-medium mb-1">
                  Asignatura
                </label>

                <input
                  type="text"
                  required
                  placeholder="Ej. Programación y Plataformas Web"
                  value={form.asignatura}
                  onChange={e =>
                    cambiarCampo('asignatura', e.target.value)
                  }
                  className="w-full border rounded-lg p-2.5 text-sm"
                />

              </div>

              <div>

                <label className="block text-sm font-medium mb-1">
                  Motivo de la reserva
                </label>

                <textarea
                  required
                  rows={4}
                  placeholder="Describe la actividad que realizarás..."
                  value={form.motivo}
                  onChange={e =>
                    cambiarCampo('motivo', e.target.value)
                  }
                  className="w-full border rounded-lg p-2.5 text-sm"
                />

              </div>

              <button
                type="submit"
                disabled={guardando || laboratorios.length === 0}
                className="w-full bg-emerald-800 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg py-3 font-medium text-sm"
              >

                {guardando
                  ? 'Registrando solicitud...'
                  : 'Enviar solicitud de reserva'}

              </button>

            </form>

            {/* INFORMACIÓN DEL LABORATORIO */}

            <aside className="space-y-4">

              {laboratorioSeleccionado && (

                <div className="bg-white border rounded-xl shadow-sm overflow-hidden">

                  {laboratorioSeleccionado.foto_url && (

                    <img
                      src={laboratorioSeleccionado.foto_url}
                      alt={laboratorioSeleccionado.nombre}
                      className="w-full h-44 object-cover"
                    />

                  )}

                  <div className="p-4 space-y-3">

                    <h3 className="font-bold text-slate-800">

                      {laboratorioSeleccionado.nombre}

                    </h3>

                    <p className="text-sm text-slate-500">

                      {laboratorioSeleccionado.ubicacion}

                    </p>

                    <p className="text-sm">

                      <strong>Capacidad: </strong>

                      {laboratorioSeleccionado.capacidad} puestos

                    </p>

                    <div className="bg-slate-50 border p-3 rounded-lg">

                      <p className="text-xs font-semibold mb-1">
                        Software instalado
                      </p>

                      <p className="text-sm text-slate-600">

                        {laboratorioSeleccionado.software_instalado}

                      </p>

                    </div>

                    <span className="inline-block bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded">

                      Disponible

                    </span>

                  </div>

                </div>

              )}

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">

                <h3 className="font-semibold text-amber-900 text-sm">
                  Información importante
                </h3>

                <p className="text-sm text-amber-800 mt-2">

                  Tu solicitud deberá ser revisada por el administrador
                  antes de quedar confirmada.

                </p>

                <button
                  type="button"
                  onClick={() => cambiarTab('calendario')}
                  className="mt-3 text-sm font-semibold text-amber-900 underline"
                >

                  Consultar calendario semanal

                </button>

              </div>

            </aside>

          </div>

        )}

        {/* PESTAÑA 2: MIS RESERVAS */}

        {tab === 'reservas' && (

          <section className="space-y-4">

            <div className="flex flex-wrap justify-between items-center gap-3">

              <h2 className="text-xl font-bold text-slate-800">
                Mis reservas
              </h2>

              <select
                value={filtro}
                onChange={e => setFiltro(e.target.value)}
                className="bg-white border rounded-lg p-2 text-sm"
              >

                <option value="TODAS">Todos los estados</option>
                <option value="PENDIENTE">Pendientes</option>
                <option value="APROBADA">Aprobadas</option>
                <option value="RECHAZADA">Rechazadas</option>
                <option value="CANCELADA">Canceladas</option>
                <option value="FINALIZADA">Finalizadas</option>

              </select>

            </div>

            {reservasFiltradas.length === 0 && (

              <div className="bg-white border rounded-xl p-8 text-center text-slate-500">

                No existen reservas para mostrar.

              </div>

            )}

            {reservasFiltradas.map(reserva => (

              <article
                key={reserva.id}
                className="bg-white border border-slate-200 rounded-xl shadow-sm p-5"
              >

                <div className="flex flex-wrap justify-between items-start gap-3">

                  <div>

                    <span className="text-xs text-slate-400">

                      Reserva #{reserva.id}

                    </span>

                    <h3 className="font-bold text-lg text-slate-800">

                      {reserva.laboratorio_nombre}

                    </h3>

                    <p className="text-sm text-slate-500">

                      {reserva.asignatura}

                    </p>

                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    coloresEstado[reserva.estado] ||
                    'bg-slate-100 text-slate-700'
                  }`}>

                    {reserva.estado}

                  </span>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">

                  <div className="bg-slate-50 p-3 rounded-lg">

                    <p className="text-xs text-slate-500">
                      Fecha
                    </p>

                    <p className="text-sm font-medium">

                      {reserva.fecha}

                    </p>

                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg">

                    <p className="text-xs text-slate-500">
                      Horario
                    </p>

                    <p className="text-sm font-medium">

                      {reserva.hora_inicio} - {reserva.hora_fin}

                    </p>

                  </div>

                </div>

                <div className="mt-4">

                  <p className="text-xs font-semibold text-slate-500">
                    Motivo
                  </p>

                  <p className="text-sm text-slate-700 mt-1">

                    {reserva.motivo}

                  </p>

                </div>

                {reserva.mensaje_admin && (

                  <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mt-4">

                    <p className="text-xs font-bold text-blue-800">
                      Respuesta del administrador
                    </p>

                    <p className="text-sm text-blue-900 mt-1">

                      {reserva.mensaje_admin}

                    </p>

                  </div>

                )}

                {puedeCancelar(reserva) && (

                  <div className="border-t mt-4 pt-3 flex justify-end">

                    <button
                      type="button"
                      onClick={() => handleCancelar(reserva.id)}
                      className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg text-sm font-medium"
                    >

                      <XCircle size={16} />

                      Cancelar reserva

                    </button>

                  </div>

                )}

              </article>

            ))}

          </section>

        )}

        {/* PESTAÑA 3: CALENDARIO */}

        {tab === 'calendario' && (

          <CalendarioSemanal />

        )}

      
        {/* PESTAÑA 4: INCIDENCIAS */}

        {tab === 'incidencias' && (
          <ReportarIncidencias />
        )}


        {/* NOTIFICACIONES */}

        {tab === 'notificaciones' && (
          <Notificaciones />
        )}

</main>

    </div>

  );

}
