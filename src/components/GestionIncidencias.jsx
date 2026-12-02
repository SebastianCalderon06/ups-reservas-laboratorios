
import { useState, useEffect } from 'react';
import { liveQuery } from 'dexie';
import { useAuth } from '../context/AuthContext';
import { incidenciaRepository } from '../repositories/incidenciaRepository';

import {
  Wrench,
  Search,
  AlertTriangle,
  CheckCircle,
  Clock,
  Save
} from 'lucide-react';

const coloresEstado = {
  ABIERTA: 'bg-red-100 text-red-800',
  EN_PROCESO: 'bg-amber-100 text-amber-800',
  RESUELTA: 'bg-emerald-100 text-emerald-800'
};

const coloresPrioridad = {
  BAJA: 'bg-slate-100 text-slate-700',
  MEDIA: 'bg-amber-100 text-amber-800',
  ALTA: 'bg-red-100 text-red-800'
};

export default function GestionIncidencias() {

  const { user } = useAuth();

  const [incidencias, setIncidencias] = useState([]);
  const [ediciones, setEdiciones] = useState({});

  const [filtroEstado, setFiltroEstado] = useState('TODAS');
  const [filtroPrioridad, setFiltroPrioridad] = useState('TODAS');
  const [busqueda, setBusqueda] = useState('');

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [procesando, setProcesando] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Consultar incidencias automáticamente
  useEffect(() => {

    const consulta = liveQuery(() =>
      incidenciaRepository.getIncidencias()
    );

    const suscripcion = consulta.subscribe({

      next: datos => {

        setIncidencias(datos);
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

  }, []);

  // Obtener los valores del formulario
  function obtenerEdicion(incidencia) {

    return ediciones[incidencia.id] || {
      estado: incidencia.estado,
      observacion: incidencia.observacion_admin || ''
    };

  }

  // Modificar los campos de una incidencia
  function cambiarCampo(incidencia, campo, valor) {

    setEdiciones(prev => ({

      ...prev,

      [incidencia.id]: {

        estado: incidencia.estado,

        observacion: incidencia.observacion_admin || '',

        ...prev[incidencia.id],

        [campo]: valor

      }

    }));

  }

  // Guardar los cambios
  async function guardarIncidencia(incidencia) {

    setError('');
    setMensaje('');

    const datos = obtenerEdicion(incidencia);

    if (
      datos.estado !== incidencia.estado &&
      !datos.observacion.trim()
    ) {

      setError(
        'Escribe una observación antes de cambiar el estado.'
      );

      return;

    }

    if (!confirm('¿Guardar los cambios de esta incidencia?')) {
      return;
    }

    setProcesando(incidencia.id);

    try {

      await incidenciaRepository.actualizarIncidencia(
        incidencia.id,
        datos.estado,
        datos.observacion,
        user.id
      );

      setEdiciones(prev => {

        const copia = { ...prev };

        delete copia[incidencia.id];

        return copia;

      });

      setMensaje(
        'Incidencia actualizada correctamente.'
      );

    } catch (err) {

      setError(err.message);

    } finally {

      setProcesando(null);

    }

  }

  // Contadores
  const abiertas = incidencias.filter(
    i => i.estado === 'ABIERTA'
  ).length;

  const enProceso = incidencias.filter(
    i => i.estado === 'EN_PROCESO'
  ).length;

  const resueltas = incidencias.filter(
    i => i.estado === 'RESUELTA'
  ).length;

  // Filtrar incidencias
  const incidenciasFiltradas = incidencias.filter(i => {

    const coincideEstado =
      filtroEstado === 'TODAS' ||
      i.estado === filtroEstado;

    const coincidePrioridad =
      filtroPrioridad === 'TODAS' ||
      i.prioridad === filtroPrioridad;

    const texto = [
      i.id,
      i.equipo_codigo,
      i.usuario_nombre,
      i.laboratorio_nombre,
      i.descripcion
    ].join(' ').toLowerCase();

    const coincideBusqueda = texto.includes(
      busqueda.trim().toLowerCase()
    );

    return (
      coincideEstado &&
      coincidePrioridad &&
      coincideBusqueda
    );

  });

  return (

    <section className="space-y-5">

      {/* ENCABEZADO */}

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">

          <Wrench size={24} />

          Gestión de incidencias

        </h2>

        <p className="text-sm text-slate-500 mt-1">

          Administra los daños reportados y el estado
          de reparación de los equipos.

        </p>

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

      {/* CONTADORES */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            Total de incidencias
          </p>

          <p className="text-3xl font-bold text-slate-800 mt-1">
            {incidencias.length}
          </p>

        </div>

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500 flex items-center gap-2">

            <AlertTriangle size={16} />

            Abiertas

          </p>

          <p className="text-3xl font-bold text-red-600 mt-1">
            {abiertas}
          </p>

        </div>

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500 flex items-center gap-2">

            <Clock size={16} />

            En proceso

          </p>

          <p className="text-3xl font-bold text-amber-600 mt-1">
            {enProceso}
          </p>

        </div>

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500 flex items-center gap-2">

            <CheckCircle size={16} />

            Resueltas

          </p>

          <p className="text-3xl font-bold text-emerald-600 mt-1">
            {resueltas}
          </p>

        </div>

      </div>

      {/* FILTROS */}

      <div className="bg-white border rounded-xl p-4 flex flex-wrap gap-3">

        <div className="flex items-center gap-2 border rounded-lg px-3 flex-1 min-w-[200px]">

          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Buscar equipo, usuario o laboratorio..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="w-full py-2 text-sm outline-none"
          />

        </div>

        <select
          value={filtroEstado}
          onChange={e => setFiltroEstado(e.target.value)}
          className="border rounded-lg p-2 text-sm bg-white"
        >

          <option value="TODAS">Todos los estados</option>
          <option value="ABIERTA">Abiertas</option>
          <option value="EN_PROCESO">En proceso</option>
          <option value="RESUELTA">Resueltas</option>

        </select>

        <select
          value={filtroPrioridad}
          onChange={e => setFiltroPrioridad(e.target.value)}
          className="border rounded-lg p-2 text-sm bg-white"
        >

          <option value="TODAS">Todas las prioridades</option>
          <option value="BAJA">Baja</option>
          <option value="MEDIA">Media</option>
          <option value="ALTA">Alta</option>

        </select>

      </div>

      {/* CARGA */}

      {cargando && (

        <div className="bg-white border rounded-xl p-8 text-center text-slate-500">

          Cargando incidencias...

        </div>

      )}

      {!cargando && incidenciasFiltradas.length === 0 && (

        <div className="bg-white border rounded-xl p-8 text-center text-slate-500">

          No existen incidencias con los filtros seleccionados.

        </div>

      )}

      {/* LISTADO DE INCIDENCIAS */}

      {!cargando && incidenciasFiltradas.map(incidencia => {

        const edicion = obtenerEdicion(incidencia);

        return (

          <article
            key={incidencia.id}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
          >

            <div className="flex flex-wrap justify-between items-start gap-3">

              <div>

                <span className="text-xs text-slate-400">

                  Incidencia #{incidencia.id}

                </span>

                <h3 className="text-lg font-bold text-slate-800 mt-1">

                  {incidencia.equipo_codigo}

                </h3>

                <p className="text-sm text-slate-500">

                  {incidencia.equipo_tipo}

                </p>

              </div>

              <div className="flex flex-wrap gap-2">

                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  coloresPrioridad[incidencia.prioridad] ||
                  'bg-slate-100 text-slate-700'
                }`}>

                  Prioridad {incidencia.prioridad}

                </span>

                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  coloresEstado[incidencia.estado] ||
                  'bg-slate-100 text-slate-700'
                }`}>

                  {incidencia.estado}

                </span>

              </div>

            </div>

            {/* INFORMACIÓN */}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">

              <div className="bg-slate-50 p-3 rounded-lg">

                <p className="text-xs text-slate-500">
                  Reportado por
                </p>

                <p className="text-sm font-medium mt-1">
                  {incidencia.usuario_nombre}
                </p>

              </div>

              <div className="bg-slate-50 p-3 rounded-lg">

                <p className="text-xs text-slate-500">
                  Laboratorio
                </p>

                <p className="text-sm font-medium mt-1">
                  {incidencia.laboratorio_nombre}
                </p>

              </div>

              <div className="bg-slate-50 p-3 rounded-lg">

                <p className="text-xs text-slate-500">
                  Fecha del reporte
                </p>

                <p className="text-sm font-medium mt-1">
                  {incidencia.fecha_reporte}
                </p>

              </div>

              <div className="bg-slate-50 p-3 rounded-lg">

                <p className="text-xs text-slate-500">
                  Estado del equipo
                </p>

                <p className="text-sm font-medium mt-1">

                  {incidencia.equipo_estado}

                </p>

              </div>

            </div>

            {/* DESCRIPCIÓN */}

            <div className="mt-4">

              <p className="text-xs font-semibold text-slate-500">

                Descripción del problema

              </p>

              <p className="text-sm text-slate-700 mt-1">

                {incidencia.descripcion}

              </p>

            </div>

            {/* GESTIÓN DE LA INCIDENCIA */}

            <div className="border-t mt-5 pt-4 space-y-3">

              <div>

                <label className="block text-sm font-semibold mb-1">

                  Estado de la incidencia

                </label>

                <select
                  value={edicion.estado}
                  onChange={e =>
                    cambiarCampo(
                      incidencia,
                      'estado',
                      e.target.value
                    )
                  }
                  className="w-full md:w-64 border rounded-lg p-2 text-sm"
                >

                  <option value="ABIERTA">Abierta</option>
                  <option value="EN_PROCESO">En proceso</option>
                  <option value="RESUELTA">Resuelta</option>

                </select>

              </div>

              <div>

                <label className="block text-sm font-semibold mb-1">

                  Observación del administrador

                </label>

                <textarea
                  rows={3}
                  placeholder="Describe la reparación o solución aplicada..."
                  value={edicion.observacion}
                  onChange={e =>
                    cambiarCampo(
                      incidencia,
                      'observacion',
                      e.target.value
                    )
                  }
                  className="w-full border rounded-lg p-3 text-sm"
                />

              </div>

              <div className="flex justify-end">

                <button
                  type="button"
                  disabled={procesando !== null}
                  onClick={() => guardarIncidencia(incidencia)}
                  className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >

                  <Save size={18} />

                  {procesando === incidencia.id
                    ? 'Guardando...'
                    : 'Guardar cambios'}

                </button>

              </div>

            </div>

          </article>

        );

      })}

    </section>

  );

}
