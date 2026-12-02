
import { useState, useEffect } from 'react';
import { liveQuery } from 'dexie';
import { useAuth } from '../context/AuthContext';
import { notificacionRepository } from '../repositories/notificacionRepository';

import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Calendar,
  Wrench,
  Clock
} from 'lucide-react';

// Formatear fecha de la notificación
function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString('es-EC', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

// Seleccionar icono según la notificación
function obtenerIcono(titulo) {

  const texto = titulo.toLowerCase();

  if (texto.includes('incidencia')) {

    return <Wrench size={22} className="text-amber-600" />;

  }

  if (texto.includes('reserva')) {

    return <Calendar size={22} className="text-indigo-600" />;

  }

  return <Bell size={22} className="text-blue-600" />;

}

export default function Notificaciones() {

  const { user } = useAuth();

  const [notificaciones, setNotificaciones] = useState([]);
  const [filtro, setFiltro] = useState('TODAS');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const usuarioId = user?.id;

  // Consultar notificaciones automáticamente
  useEffect(() => {

    if (!usuarioId) return;

    const consulta = liveQuery(() =>
      notificacionRepository.getNotificaciones(usuarioId)
    );

    const suscripcion = consulta.subscribe({

      next: datos => {

        setNotificaciones(datos);
        setCargando(false);

      },

      error: err => {

        setError(err.message);
        setCargando(false);

      }

    });

    return () => {
      suscripcion.unsubscribe();
    };

  }, [usuarioId]);

  // Marcar una notificación como leída
  async function marcarLeida(id) {

    setError('');

    try {

      await notificacionRepository.marcarComoLeida(
        id,
        usuarioId
      );

    } catch (err) {

      setError(err.message);

    }

  }

  // Marcar todas como leídas
  async function marcarTodas() {

    setError('');

    try {

      await notificacionRepository.marcarTodasComoLeidas(
        usuarioId
      );

    } catch (err) {

      setError(err.message);

    }

  }

  // Eliminar una notificación
  async function eliminar(id) {

    if (!confirm('¿Deseas eliminar esta notificación?')) {
      return;
    }

    setError('');

    try {

      await notificacionRepository.eliminarNotificacion(
        id,
        usuarioId
      );

    } catch (err) {

      setError(err.message);

    }

  }

  // Contadores
  const noLeidas = notificaciones.filter(
    n => !n.leida
  ).length;

  const leidas = notificaciones.filter(
    n => n.leida
  ).length;

  // Filtrar notificaciones
  const notificacionesFiltradas = notificaciones.filter(n => {

    if (filtro === 'NO_LEIDAS') {
      return !n.leida;
    }

    if (filtro === 'LEIDAS') {
      return n.leida;
    }

    return true;

  });

  return (

    <section className="space-y-5">

      {/* ENCABEZADO */}

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

        <div className="flex flex-wrap justify-between items-center gap-4">

          <div>

            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">

              <Bell size={24} />

              Notificaciones

              {noLeidas > 0 && (

                <span className="bg-red-600 text-white text-xs rounded-full px-2 py-1">

                  {noLeidas}

                </span>

              )}

            </h2>

            <p className="text-sm text-slate-500 mt-1">

              Consulta las novedades sobre tus reservas
              e incidencias.

            </p>

          </div>

          <button
            type="button"
            disabled={noLeidas === 0}
            onClick={marcarTodas}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm"
          >

            <CheckCheck size={18} />

            Marcar todas como leídas

          </button>

        </div>

      </div>

      {/* MENSAJES DE ERROR */}

      {error && (

        <div
          role="alert"
          className="bg-red-100 border border-red-200 text-red-800 p-4 rounded-xl text-sm"
        >

          {error}

        </div>

      )}

      {/* CONTADORES */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            Total de notificaciones
          </p>

          <p className="text-3xl font-bold text-slate-800 mt-1">

            {notificaciones.length}

          </p>

        </div>

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            Sin leer
          </p>

          <p className="text-3xl font-bold text-blue-600 mt-1">

            {noLeidas}

          </p>

        </div>

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            Leídas
          </p>

          <p className="text-3xl font-bold text-emerald-600 mt-1">

            {leidas}

          </p>

        </div>

      </div>

      {/* FILTROS */}

      <div className="flex flex-wrap gap-2">

        {[
          { valor: 'TODAS', nombre: 'Todas' },
          { valor: 'NO_LEIDAS', nombre: 'Sin leer' },
          { valor: 'LEIDAS', nombre: 'Leídas' }

        ].map(opcion => (

          <button
            key={opcion.valor}
            type="button"
            onClick={() => setFiltro(opcion.valor)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border ${
              filtro === opcion.valor
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >

            {opcion.nombre}

          </button>

        ))}

      </div>

      {/* CARGANDO */}

      {cargando && (

        <div className="bg-white border rounded-xl p-8 text-center text-slate-500">

          Cargando notificaciones...

        </div>

      )}

      {/* SIN NOTIFICACIONES */}

      {!cargando && notificacionesFiltradas.length === 0 && (

        <div className="bg-white border rounded-xl p-10 text-center">

          <Bell
            size={40}
            className="mx-auto text-slate-300 mb-3"
          />

          <h3 className="font-semibold text-slate-700">

            No tienes notificaciones para mostrar

          </h3>

          <p className="text-sm text-slate-500 mt-2">

            Las novedades del sistema aparecerán aquí.

          </p>

        </div>

      )}

      {/* LISTADO */}

      {notificacionesFiltradas.map(notificacion => (

        <article
          key={notificacion.id}
          className={`border rounded-xl p-5 shadow-sm ${
            notificacion.leida
              ? 'bg-white border-slate-200'
              : 'bg-blue-50 border-blue-200'
          }`}
        >

          <div className="flex items-start gap-4">

            {/* ICONO */}

            <div className="bg-white border rounded-xl p-3 shrink-0">

              {obtenerIcono(notificacion.titulo)}

            </div>

            {/* CONTENIDO */}

            <div className="flex-1 min-w-0">

              <div className="flex flex-wrap items-center gap-2">

                <h3 className="font-bold text-slate-800">

                  {notificacion.titulo}

                </h3>

                {!notificacion.leida && (

                  <span className="bg-blue-600 text-white rounded-full px-2 py-0.5 text-xs">

                    Nueva

                  </span>

                )}

              </div>

              <p className="text-sm text-slate-700 mt-2 break-words">

                {notificacion.mensaje}

              </p>

              <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">

                <Clock size={14} />

                {formatearFecha(notificacion.fecha_creacion)}

              </p>

              {/* ACCIONES */}

              <div className="flex flex-wrap gap-2 mt-4">

                {!notificacion.leida && (

                  <button
                    type="button"
                    onClick={() => marcarLeida(notificacion.id)}
                    className="flex items-center gap-1 text-sm text-blue-700 bg-white border border-blue-200 hover:bg-blue-100 px-3 py-1.5 rounded-lg"
                  >

                    <Check size={16} />

                    Marcar como leída

                  </button>

                )}

                <button
                  type="button"
                  onClick={() => eliminar(notificacion.id)}
                  className="flex items-center gap-1 text-sm text-red-600 bg-white border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg"
                >

                  <Trash2 size={16} />

                  Eliminar

                </button>

              </div>

            </div>

          </div>

        </article>

      ))}

    </section>

  );

}
