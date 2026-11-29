import useReservas from '../hooks/useReservas';

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { reservaRepository } from '../repositories/reservaRepository';

import {
  ClipboardList,
  CheckCircle,
  XCircle,
  CalendarDays,
  Clock,
  UserRound,
  Search,
  RefreshCw
} from 'lucide-react';

const coloresEstado = {
  PENDIENTE: 'bg-amber-100 text-amber-800',
  APROBADA: 'bg-emerald-100 text-emerald-800',
  RECHAZADA: 'bg-red-100 text-red-800',
  CANCELADA: 'bg-slate-200 text-slate-700',
  FINALIZADA: 'bg-blue-100 text-blue-800'
};

export default function GestionReservas() {

  const { user } = useAuth();

  const [reservas, setReservas] = useState([]);
  const [filtro, setFiltro] = useState('PENDIENTE');
  const [busqueda, setBusqueda] = useState('');
  const [respuestas, setRespuestas] = useState({});
  const [procesando, setProcesando] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useReservas(null, setReservas, setError);

  const [mensaje, setMensaje] = useState('');

  // Cargar reservas al abrir el componente
  useEffect(() => {

    let activo = true;

    async function cargarDatos() {

      try {

        const lista = await reservaRepository.getReservas();

        if (activo) {
          setReservas(lista);
        }

      } catch (err) {

        if (activo) {
          setError(err.message);
        }

      } finally {

        if (activo) {
          setCargando(false);
        }

      }

    }

    cargarDatos();

    return () => {
      activo = false;
    };

  }, []);

  // Actualizar listado de reservas
  async function recargarReservas() {

    const lista = await reservaRepository.getReservas();

    setReservas(lista);

  }

  // Actualización manual
  async function handleRecargar() {

    setError('');
    setCargando(true);

    try {

      await recargarReservas();

    } catch (err) {

      setError(err.message);

    } finally {

      setCargando(false);

    }

  }

  // Guardar el mensaje de respuesta
  function cambiarRespuesta(id, valor) {

    setRespuestas(prev => ({
      ...prev,
      [id]: valor
    }));

  }

  // Aprobar o rechazar una reserva
  async function responderReserva(id, estado) {

    setError('');
    setMensaje('');

    const respuesta = (respuestas[id] || '').trim();

    if (!respuesta) {

      setError(
        'Debes escribir un mensaje de respuesta para la reserva #' + id
      );

      return;

    }

    const accion = estado === 'APROBADA'
      ? 'aprobar'
      : 'rechazar';

    if (!confirm(`¿Deseas ${accion} esta solicitud?`)) {
      return;
    }

    setProcesando(id);

    try {

      await reservaRepository.responderSolicitud(
        id,
        estado,
        respuesta,
        user.id
      );

      await recargarReservas();

      setRespuestas(prev => ({
        ...prev,
        [id]: ''
      }));

      setMensaje(
        estado === 'APROBADA'
          ? 'Reserva aprobada correctamente.'
          : 'Reserva rechazada correctamente.'
      );

    } catch (err) {

      setError(err.message);

    } finally {

      setProcesando(null);

    }

  }

  // Contadores de reservas
  const pendientes = reservas.filter(
    r => r.estado === 'PENDIENTE'
  ).length;

  const aprobadas = reservas.filter(
    r => r.estado === 'APROBADA'
  ).length;

  const rechazadas = reservas.filter(
    r => r.estado === 'RECHAZADA'
  ).length;

  // Aplicar filtros y búsqueda
  const reservasFiltradas = reservas.filter(r => {

    const coincideEstado =
      filtro === 'TODAS' || r.estado === filtro;

    const texto = [
      r.id,
      r.usuario_nombre,
      r.laboratorio_nombre,
      r.asignatura,
      r.motivo,
      r.equipo_codigo
    ].join(' ').toLowerCase();

    const coincideBusqueda = texto.includes(
      busqueda.trim().toLowerCase()
    );

    return coincideEstado && coincideBusqueda;

  });

  // Obtener descripción del tipo de reserva
  function tipoReserva(reserva) {

    switch (reserva.tipo_reserva) {

      case 'LABORATORIO_COMPLETO':
        return 'Laboratorio completo';

      case 'EQUIPO':
        return `Equipo: ${reserva.equipo_codigo}`;

      case 'PUESTO':
        return 'Puesto de trabajo';

      default:
        return reserva.tipo_reserva;

    }

  }

  return (

    <section className="space-y-5">

      {/* ENCABEZADO */}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">

        <div className="flex flex-wrap justify-between items-center gap-3">

          <div>

            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">

              <ClipboardList size={24} />

              Gestión de reservas

            </h2>

            <p className="text-sm text-slate-500 mt-1">

              Administra las solicitudes de docentes y las
              reservas de estudiantes.

            </p>

          </div>

          <button
            type="button"
            onClick={handleRecargar}
            disabled={cargando || procesando !== null}
            className="flex items-center gap-2 border px-3 py-2 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-50"
          >

            <RefreshCw size={16} />

            Actualizar

          </button>

        </div>

      </div>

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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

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

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            Rechazadas
          </p>

          <p className="text-3xl font-bold text-red-600 mt-1">
            {rechazadas}
          </p>

        </div>

      </div>

      {/* FILTROS */}

      <div className="bg-white border rounded-xl p-4 flex flex-wrap gap-3">

        <div className="flex items-center gap-2 border rounded-lg px-3 flex-1 min-w-[200px]">

          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Buscar usuario, laboratorio o asignatura..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="w-full py-2 text-sm outline-none"
          />

        </div>

        <select
          value={filtro}
          onChange={e => setFiltro(e.target.value)}
          className="border rounded-lg p-2 text-sm bg-white"
        >

          <option value="TODAS">Todas las reservas</option>
          <option value="PENDIENTE">Pendientes</option>
          <option value="APROBADA">Aprobadas</option>
          <option value="RECHAZADA">Rechazadas</option>
          <option value="CANCELADA">Canceladas</option>
          <option value="FINALIZADA">Finalizadas</option>

        </select>

      </div>

      {/* LISTADO */}

      {cargando && (

        <div className="bg-white border rounded-xl p-8 text-center text-slate-500">

          Cargando reservas...

        </div>

      )}

      {!cargando && reservasFiltradas.length === 0 && (

        <div className="bg-white border rounded-xl p-8 text-center text-slate-500">

          No existen reservas con los filtros seleccionados.

        </div>

      )}

      {!cargando && reservasFiltradas.map(reserva => (

        <article
          key={reserva.id}
          className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
        >

          {/* INFORMACIÓN PRINCIPAL */}

          <div className="flex flex-wrap justify-between items-start gap-3">

            <div>

              <span className="text-xs text-slate-400">
                Reserva #{reserva.id}
              </span>

              <h3 className="text-lg font-bold text-slate-800">

                {reserva.laboratorio_nombre}

              </h3>

              <p className="text-sm font-medium text-slate-500 mt-1">

                {tipoReserva(reserva)}

              </p>

            </div>

            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              coloresEstado[reserva.estado] ||
              'bg-slate-100 text-slate-700'
            }`}>

              {reserva.estado}

            </span>

          </div>

          {/* DETALLES */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">

            <div className="bg-slate-50 p-3 rounded-lg">

              <p className="text-xs text-slate-500 flex items-center gap-1">

                <UserRound size={14} />

                Solicitante

              </p>

              <p className="text-sm font-medium mt-1">

                {reserva.usuario_nombre}

              </p>

            </div>

            <div className="bg-slate-50 p-3 rounded-lg">

              <p className="text-xs text-slate-500 flex items-center gap-1">

                <CalendarDays size={14} />

                Fecha

              </p>

              <p className="text-sm font-medium mt-1">

                {reserva.fecha}

              </p>

            </div>

            <div className="bg-slate-50 p-3 rounded-lg">

              <p className="text-xs text-slate-500 flex items-center gap-1">

                <Clock size={14} />

                Horario

              </p>

              <p className="text-sm font-medium mt-1">

                {reserva.hora_inicio} - {reserva.hora_fin}

              </p>

            </div>

          </div>

          {/* ASIGNATURA */}

          {reserva.asignatura && (

            <div className="mt-4">

              <p className="text-xs text-slate-500 font-semibold">
                Asignatura
              </p>

              <p className="text-sm text-slate-800 mt-1">

                {reserva.asignatura}

              </p>

            </div>

          )}

          {/* MOTIVO */}

          <div className="mt-4">

            <p className="text-xs text-slate-500 font-semibold">
              Motivo de la reserva
            </p>

            <p className="text-sm text-slate-800 mt-1">

              {reserva.motivo || 'Sin descripción'}

            </p>

          </div>

          {/* RESPUESTA EXISTENTE */}

          {reserva.mensaje_admin && (

            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mt-4">

              <p className="text-xs font-semibold text-blue-800">

                Respuesta registrada

              </p>

              <p className="text-sm text-blue-900 mt-1">

                {reserva.mensaje_admin}

              </p>

            </div>

          )}

          {/* APROBAR O RECHAZAR */}

          {reserva.estado === 'PENDIENTE' && (

            <div className="border-t mt-5 pt-4 space-y-3">

              <label className="block text-sm font-semibold text-slate-700">

                Mensaje de respuesta

              </label>

              <textarea
                rows={3}
                placeholder="Escribe el motivo de aprobación o rechazo..."
                value={respuestas[reserva.id] || ''}
                onChange={e =>
                  cambiarRespuesta(reserva.id, e.target.value)
                }
                className="w-full border rounded-lg p-3 text-sm"
              />

              <div className="flex flex-wrap justify-end gap-3">

                <button
                  type="button"
                  disabled={procesando !== null}
                  onClick={() =>
                    responderReserva(reserva.id, 'RECHAZADA')
                  }
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >

                  <XCircle size={18} />

                  {procesando === reserva.id
                    ? 'Procesando...'
                    : 'Rechazar'}

                </button>

                <button
                  type="button"
                  disabled={procesando !== null}
                  onClick={() =>
                    responderReserva(reserva.id, 'APROBADA')
                  }
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >

                  <CheckCircle size={18} />

                  {procesando === reserva.id
                    ? 'Procesando...'
                    : 'Aprobar'}

                </button>

              </div>

            </div>

          )}

        </article>

      ))}

    </section>

  );

}
