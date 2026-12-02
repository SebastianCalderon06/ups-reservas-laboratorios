
import { useState, useEffect } from 'react';
import { liveQuery } from 'dexie';
import { useAuth } from '../context/AuthContext';
import { incidenciaRepository } from '../repositories/incidenciaRepository';

import {
  AlertTriangle,
  Wrench,
  ClipboardList
} from 'lucide-react';

const formularioInicial = {
  laboratorio_id: '',
  equipo_id: '',
  descripcion: '',
  prioridad: 'MEDIA'
};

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

export default function ReportarIncidencias() {

  const { user } = useAuth();

  const [laboratorios, setLaboratorios] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [incidencias, setIncidencias] = useState([]);

  const [form, setForm] = useState(formularioInicial);

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [filtro, setFiltro] = useState('TODAS');

  const usuarioId = user?.id;
  const laboratorioId = form.laboratorio_id;

  // Cargar laboratorios
  useEffect(() => {

    let activo = true;

    async function cargarLaboratorios() {

      try {

        const lista =
          await incidenciaRepository.getLaboratorios();

        if (!activo) return;

        setLaboratorios(lista);

        setForm(prev => ({
          ...prev,
          laboratorio_id: lista[0]?.id || ''
        }));

      } catch (err) {

        if (activo) {
          setError(err.message);
        }

      }

    }

    cargarLaboratorios();

    return () => {
      activo = false;
    };

  }, []);

  // Consultar equipos del laboratorio seleccionado
  useEffect(() => {

    if (!laboratorioId) return;

    const consulta = liveQuery(() =>
      incidenciaRepository.getEquiposPorLaboratorio(
        laboratorioId
      )
    );

    const suscripcion = consulta.subscribe({

      next: datos => {

        setEquipos(datos);

      },

      error: err => {

        setError(err.message);

      }

    });

    return () => {

      suscripcion.unsubscribe();

    };

  }, [laboratorioId]);

  // Actualizar automáticamente las incidencias personales
  useEffect(() => {

    if (!usuarioId) return;

    const consulta = liveQuery(() =>
      incidenciaRepository.getIncidenciasPorUsuario(
        usuarioId
      )
    );

    const suscripcion = consulta.subscribe({

      next: datos => {

        setIncidencias(datos);

      },

      error: err => {

        setError(err.message);

      }

    });

    return () => {

      suscripcion.unsubscribe();

    };

  }, [usuarioId]);

  // Cambiar los campos del formulario
  function cambiarCampo(campo, valor) {

    setError('');
    setMensaje('');

    if (campo === 'laboratorio_id') {

      setEquipos([]);

      setForm(prev => ({
        ...prev,
        laboratorio_id: valor,
        equipo_id: ''
      }));

    } else {

      setForm(prev => ({
        ...prev,
        [campo]: valor
      }));

    }

  }

  // Registrar una incidencia
  async function handleSave(e) {

    e.preventDefault();

    setError('');
    setMensaje('');
    setGuardando(true);

    try {

      await incidenciaRepository.crearIncidencia(
        form,
        usuarioId
      );

      setForm(prev => ({
        ...prev,
        equipo_id: '',
        descripcion: '',
        prioridad: 'MEDIA'
      }));

      setMensaje(
        'Incidencia registrada correctamente. El administrador revisará tu reporte.'
      );

    } catch (err) {

      setError(err.message);

    } finally {

      setGuardando(false);

    }

  }

  // Obtener información del equipo seleccionado
  const equipoSeleccionado = equipos.find(
    equipo => equipo.id === Number(form.equipo_id)
  );

  // Filtrar incidencias por estado
  const incidenciasFiltradas = incidencias.filter(
    i => filtro === 'TODAS' || i.estado === filtro
  );

  const abiertas = incidencias.filter(
    i => i.estado === 'ABIERTA'
  ).length;

  const enProceso = incidencias.filter(
    i => i.estado === 'EN_PROCESO'
  ).length;

  const resueltas = incidencias.filter(
    i => i.estado === 'RESUELTA'
  ).length;

  return (

    <section className="space-y-5">

      {/* ENCABEZADO */}

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">

          <Wrench size={24} />

          Reporte de incidencias

        </h2>

        <p className="text-sm text-slate-500 mt-1">

          Reporta problemas en los equipos de los laboratorios
          y consulta el estado de tus reportes.

        </p>

      </div>

      {/* MENSAJES */}

      {error && (

        <div
          role="alert"
          className="bg-red-100 text-red-800 border border-red-200 rounded-xl p-4 text-sm"
        >

          {error}

        </div>

      )}

      {mensaje && (

        <div
          role="status"
          className="bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl p-4 text-sm"
        >

          {mensaje}

        </div>

      )}

      {/* RESUMEN */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            Total de reportes
          </p>

          <p className="text-3xl font-bold text-slate-800 mt-1">
            {incidencias.length}
          </p>

        </div>

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            Abiertas
          </p>

          <p className="text-3xl font-bold text-red-600 mt-1">
            {abiertas}
          </p>

        </div>

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            En proceso
          </p>

          <p className="text-3xl font-bold text-amber-600 mt-1">
            {enProceso}
          </p>

        </div>

        <div className="bg-white border rounded-xl p-4 shadow-sm">

          <p className="text-sm text-slate-500">
            Resueltas
          </p>

          <p className="text-3xl font-bold text-emerald-600 mt-1">
            {resueltas}
          </p>

        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* FORMULARIO */}

        <form
          onSubmit={handleSave}
          className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 h-fit"
        >

          <h3 className="font-bold text-slate-800 flex items-center gap-2">

            <AlertTriangle size={20} />

            Nueva incidencia

          </h3>

          {/* LABORATORIO */}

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

          {/* EQUIPO */}

          <div>

            <label className="block text-sm font-medium mb-1">
              Equipo afectado
            </label>

            <select
              required
              value={form.equipo_id}
              onChange={e =>
                cambiarCampo('equipo_id', e.target.value)
              }
              className="w-full border rounded-lg p-2.5 text-sm"
            >

              <option value="">
                Seleccionar equipo
              </option>

              {equipos.map(eq => (

                <option key={eq.id} value={eq.id}>

                  {eq.codigo} - {eq.tipo}

                </option>

              ))}

            </select>

          </div>

          {/* INFORMACIÓN DEL EQUIPO */}

          {equipoSeleccionado && (

            <div className="bg-slate-50 border rounded-lg p-3">

              <p className="text-sm font-semibold">

                {equipoSeleccionado.codigo}

              </p>

              <p className="text-xs text-slate-500 mt-1">

                Estado actual: {equipoSeleccionado.estado}

              </p>

            </div>

          )}

          {/* PRIORIDAD */}

          <div>

            <label className="block text-sm font-medium mb-1">
              Prioridad
            </label>

            <select
              value={form.prioridad}
              onChange={e =>
                cambiarCampo('prioridad', e.target.value)
              }
              className="w-full border rounded-lg p-2.5 text-sm"
            >

              <option value="BAJA">Baja</option>
              <option value="MEDIA">Media</option>
              <option value="ALTA">Alta</option>

            </select>

          </div>

          {/* DESCRIPCIÓN */}

          <div>

            <label className="block text-sm font-medium mb-1">
              Descripción del problema
            </label>

            <textarea
              required
              rows={5}
              placeholder="Ej. El equipo no enciende o presenta problemas de conexión..."
              value={form.descripcion}
              onChange={e =>
                cambiarCampo('descripcion', e.target.value)
              }
              className="w-full border rounded-lg p-2.5 text-sm"
            />

          </div>

          <button
            type="submit"
            disabled={guardando || !form.equipo_id}
            className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-lg py-3 font-medium text-sm"
          >

            {guardando
              ? 'Registrando incidencia...'
              : 'Enviar reporte'}

          </button>

          <p className="text-xs text-slate-500">

            Los equipos reportados como dañados no podrán
            recibir nuevas reservas hasta que se resuelva
            la incidencia.

          </p>

        </form>

        {/* HISTORIAL */}

        <div className="lg:col-span-2 space-y-4">

          <div className="flex flex-wrap justify-between items-center gap-3">

            <h3 className="font-bold text-slate-800 flex items-center gap-2">

              <ClipboardList size={20} />

              Mis incidencias ({incidenciasFiltradas.length})

            </h3>

            <select
              value={filtro}
              onChange={e => setFiltro(e.target.value)}
              className="bg-white border rounded-lg p-2 text-sm"
            >

              <option value="TODAS">Todas</option>
              <option value="ABIERTA">Abiertas</option>
              <option value="EN_PROCESO">En proceso</option>
              <option value="RESUELTA">Resueltas</option>

            </select>

          </div>

          {incidenciasFiltradas.length === 0 && (

            <div className="bg-white border rounded-xl p-8 text-center text-slate-500">

              No existen incidencias para mostrar.

            </div>

          )}

          {incidenciasFiltradas.map(incidencia => (

            <article
              key={incidencia.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
            >

              <div className="flex flex-wrap justify-between items-start gap-3">

                <div>

                  <span className="text-xs text-slate-400">

                    Incidencia #{incidencia.id}

                  </span>

                  <h4 className="font-bold text-slate-800 mt-1">

                    {incidencia.equipo_codigo}

                  </h4>

                  <p className="text-sm text-slate-500">

                    {incidencia.laboratorio_nombre}

                  </p>

                </div>

                <div className="flex flex-wrap gap-2">

                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    coloresPrioridad[incidencia.prioridad] ||
                    'bg-slate-100 text-slate-700'
                  }`}>

                    {incidencia.prioridad}

                  </span>

                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    coloresEstado[incidencia.estado] ||
                    'bg-slate-100 text-slate-700'
                  }`}>

                    {incidencia.estado}

                  </span>

                </div>

              </div>

              <div className="mt-4">

                <p className="text-xs text-slate-500 font-semibold">
                  Fecha del reporte
                </p>

                <p className="text-sm mt-1">

                  {incidencia.fecha_reporte}

                </p>

              </div>

              <div className="mt-4">

                <p className="text-xs text-slate-500 font-semibold">
                  Descripción
                </p>

                <p className="text-sm text-slate-700 mt-1">

                  {incidencia.descripcion}

                </p>

              </div>

              {incidencia.observacion_admin && (

                <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mt-4">

                  <p className="text-xs font-semibold text-blue-800">

                    Observación del administrador

                  </p>

                  <p className="text-sm text-blue-900 mt-1">

                    {incidencia.observacion_admin}

                  </p>

                </div>

              )}

            </article>

          ))}

        </div>

      </div>

    </section>

  );

}
