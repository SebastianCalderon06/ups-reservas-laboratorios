
import { useState, useEffect } from 'react';
import { liveQuery } from 'dexie';
import { reporteRepository } from '../repositories/reporteRepository';

import {
  BarChart3,
  Calendar,
  Monitor,
  Building2,
  ClipboardList,
  AlertTriangle
} from 'lucide-react';

// Convertir una fecha a formato local
function formatoFecha(fecha) {

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;

}

// Tarjeta reutilizable de estadisticas
function Tarjeta({ titulo, valor, icono, color }) {

  return (

    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

      <div className="flex justify-between items-center">

        <p className="text-sm text-slate-500">
          {titulo}
        </p>

        <div className={color}>
          {icono}
        </div>

      </div>

      <p className={`text-3xl font-bold mt-3 ${color}`}>
        {valor}
      </p>

    </div>

  );

}

// Grafico de barras reutilizable
function Barra({ nombre, valor, maximo, color, unidad = '' }) {

  const porcentaje = maximo > 0
    ? Math.min((valor / maximo) * 100, 100)
    : 0;

  return (

    <div className="space-y-2">

      <div className="flex justify-between gap-3 text-sm">

        <span className="font-medium text-slate-700">
          {nombre}
        </span>

        <span className="font-bold text-slate-800">
          {valor}{unidad}
        </span>

      </div>

      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">

        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${porcentaje}%` }}
        />

      </div>

    </div>

  );

}

export default function ReportesAdmin() {

  const hoy = new Date();

  const [fechaInicio, setFechaInicio] = useState(
    formatoFecha(
      new Date(hoy.getFullYear(), hoy.getMonth(), 1)
    )
  );

  const [fechaFin, setFechaFin] = useState(
    formatoFecha(
      new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)
    )
  );

  const [reporte, setReporte] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Consultar reportes automaticamente
  useEffect(() => {

    const consulta = liveQuery(() =>
      reporteRepository.getReporte(
        fechaInicio,
        fechaFin
      )
    );

    const suscripcion = consulta.subscribe({

      next: datos => {

        setReporte(datos);
        setCargando(false);
        setError('');

      },

      error: err => {

        setReporte(null);
        setError(err.message);
        setCargando(false);

      }

    });

    return () => {

      suscripcion.unsubscribe();

    };

  }, [fechaInicio, fechaFin]);

  // Cambiar el periodo
  function cambiarPeriodo(inicio, fin) {

    setError('');
    setCargando(true);
    setFechaInicio(inicio);
    setFechaFin(fin);

    if (inicio === fechaInicio && fin === fechaFin) {
      setCargando(false);
    }

  }

  // Seleccionar el mes actual
  function mesActual() {

    const fecha = new Date();

    cambiarPeriodo(

      formatoFecha(
        new Date(fecha.getFullYear(), fecha.getMonth(), 1)
      ),

      formatoFecha(
        new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0)
      )

    );

  }

  // Seleccionar los ultimos 30 dias
  function ultimos30Dias() {

    const fin = new Date();
    const inicio = new Date();

    inicio.setDate(inicio.getDate() - 29);

    cambiarPeriodo(
      formatoFecha(inicio),
      formatoFecha(fin)
    );

  }

  // Seleccionar los ultimos 7 dias
  function ultimos7Dias() {

    const fin = new Date();
    const inicio = new Date();

    inicio.setDate(inicio.getDate() - 6);

    cambiarPeriodo(
      formatoFecha(inicio),
      formatoFecha(fin)
    );

  }

  const resumen = reporte?.resumen;

  const estadosReservas = resumen ? [

    {
      nombre: 'Pendientes',
      valor: resumen.reservasPendientes,
      color: 'bg-amber-500'
    },
    {
      nombre: 'Aprobadas',
      valor: resumen.reservasAprobadas,
      color: 'bg-emerald-500'
    },
    {
      nombre: 'Rechazadas',
      valor: resumen.reservasRechazadas,
      color: 'bg-red-500'
    },
    {
      nombre: 'Canceladas',
      valor: resumen.reservasCanceladas,
      color: 'bg-slate-400'
    },
    {
      nombre: 'Finalizadas',
      valor: resumen.reservasFinalizadas,
      color: 'bg-blue-500'
    }

  ] : [];

  const estadosEquipos = resumen ? [

    {
      nombre: 'Operativos',
      valor: resumen.equiposOperativos,
      color: 'bg-emerald-500'
    },
    {
      nombre: 'Dañados',
      valor: resumen.equiposDanados,
      color: 'bg-red-500'
    },
    {
      nombre: 'En reparación',
      valor: resumen.equiposEnReparacion,
      color: 'bg-amber-500'
    }

  ] : [];

  const maxIncidencias = Math.max(
    1,
    ...(reporte?.equiposConIncidencias || []).map(
      e => e.totalIncidencias
    )
  );

  const maxDemanda = Math.max(
    1,
    ...(reporte?.laboratoriosDemanda || []).map(
      l => l.totalReservas
    )
  );

  return (

    <section className="space-y-6">

      {/* ENCABEZADO */}

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">

          <BarChart3 size={25} />

          Reportes administrativos

        </h2>

        <p className="text-sm text-slate-500 mt-1">

          Consulta estadísticas de reservas, ocupación
          de laboratorios e incidencias de equipos.

        </p>

      </div>

      {/* FILTROS DE FECHAS */}

      <div className="bg-white border rounded-xl p-5 shadow-sm space-y-4">

        <h3 className="font-semibold flex items-center gap-2">

          <Calendar size={20} />

          Periodo del reporte

        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div>

            <label className="block text-sm font-medium mb-1">
              Fecha inicial
            </label>

            <input
              type="date"
              value={fechaInicio}
              onChange={e =>
                cambiarPeriodo(e.target.value, fechaFin)
              }
              className="w-full border rounded-lg p-2.5 text-sm"
            />

          </div>

          <div>

            <label className="block text-sm font-medium mb-1">
              Fecha final
            </label>

            <input
              type="date"
              value={fechaFin}
              onChange={e =>
                cambiarPeriodo(fechaInicio, e.target.value)
              }
              className="w-full border rounded-lg p-2.5 text-sm"
            />

          </div>

        </div>

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            onClick={ultimos7Dias}
            className="border rounded-lg px-4 py-2 text-sm hover:bg-slate-100"
          >

            Últimos 7 días

          </button>

          <button
            type="button"
            onClick={ultimos30Dias}
            className="border rounded-lg px-4 py-2 text-sm hover:bg-slate-100"
          >

            Últimos 30 días

          </button>

          <button
            type="button"
            onClick={mesActual}
            className="border rounded-lg px-4 py-2 text-sm hover:bg-slate-100"
          >

            Mes actual

          </button>

        </div>

      </div>

      {/* ERROR Y CARGA */}

      {error && (

        <div className="bg-red-100 border border-red-200 text-red-800 rounded-xl p-4 text-sm">

          {error}

        </div>

      )}

      {cargando && (

        <div className="bg-white border rounded-xl p-8 text-center text-slate-500">

          Generando reportes...

        </div>

      )}

      {!cargando && reporte && (

        <>

          {/* TARJETAS DE RESUMEN */}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

            <Tarjeta
              titulo="Laboratorios"
              valor={resumen.totalLaboratorios}
              icono={<Building2 size={22} />}
              color="text-blue-600"
            />

            <Tarjeta
              titulo="Equipos"
              valor={resumen.totalEquipos}
              icono={<Monitor size={22} />}
              color="text-emerald-600"
            />

            <Tarjeta
              titulo="Reservas del periodo"
              valor={resumen.totalReservas}
              icono={<ClipboardList size={22} />}
              color="text-indigo-600"
            />

            <Tarjeta
              titulo="Incidencias del periodo"
              valor={resumen.totalIncidencias}
              icono={<AlertTriangle size={22} />}
              color="text-amber-600"
            />

          </div>

          {/* OCUPACION Y ESTADOS DE RESERVAS */}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            <div className="bg-white border rounded-xl p-5 shadow-sm space-y-5">

              <h3 className="font-bold text-slate-800">

                Ocupación por laboratorio

              </h3>

              <p className="text-xs text-slate-500">

                Porcentaje de horas-puesto reservadas
                respecto a las disponibles.

              </p>

              {reporte.ocupacionLaboratorios.map(lab => (

                <Barra
                  key={lab.id}
                  nombre={lab.nombre}
                  valor={lab.porcentajeOcupacion}
                  maximo={100}
                  color="bg-indigo-500"
                  unidad="%"
                />

              ))}

              {reporte.ocupacionLaboratorios.length === 0 && (

                <p className="text-sm text-slate-500">

                  No existen laboratorios registrados.

                </p>

              )}

            </div>

            <div className="bg-white border rounded-xl p-5 shadow-sm space-y-5">

              <h3 className="font-bold text-slate-800">

                Distribución de reservas

              </h3>

              {estadosReservas.map(estado => (

                <Barra
                  key={estado.nombre}
                  nombre={estado.nombre}
                  valor={estado.valor}
                  maximo={resumen.totalReservas}
                  color={estado.color}
                />

              ))}

            </div>

          </div>

          {/* EQUIPOS E INCIDENCIAS */}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            <div className="bg-white border rounded-xl p-5 shadow-sm space-y-5">

              <h3 className="font-bold text-slate-800">

                Estado actual de equipos

              </h3>

              {estadosEquipos.map(estado => (

                <Barra
                  key={estado.nombre}
                  nombre={estado.nombre}
                  valor={estado.valor}
                  maximo={resumen.totalEquipos}
                  color={estado.color}
                />

              ))}

            </div>

            <div className="bg-white border rounded-xl p-5 shadow-sm space-y-5">

              <h3 className="font-bold text-slate-800">

                Equipos con más incidencias

              </h3>

              {reporte.equiposConIncidencias.slice(0, 5).map(equipo => (

                <Barra
                  key={equipo.id}
                  nombre={equipo.codigo}
                  valor={equipo.totalIncidencias}
                  maximo={maxIncidencias}
                  color="bg-red-500"
                />

              ))}

              {reporte.equiposConIncidencias.length === 0 && (

                <p className="text-sm text-slate-500">

                  No se registraron incidencias en este periodo.

                </p>

              )}

            </div>

          </div>

          {/* DEMANDA DE LABORATORIOS */}

          <div className="bg-white border rounded-xl p-5 shadow-sm space-y-5">

            <h3 className="font-bold text-slate-800">

              Laboratorios con mayor demanda

            </h3>

            <p className="text-xs text-slate-500">

              Cantidad total de solicitudes y reservas del periodo,
              independientemente de su estado.

            </p>

            {reporte.laboratoriosDemanda.map(lab => (

              <Barra
                key={lab.id}
                nombre={lab.nombre}
                valor={lab.totalReservas}
                maximo={maxDemanda}
                color="bg-blue-500"
              />

            ))}

          </div>

          {/* TABLA DE OCUPACION */}

          <div className="bg-white border rounded-xl p-5 shadow-sm">

            <h3 className="font-bold text-slate-800 mb-4">

              Detalle de ocupación de laboratorios

            </h3>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left">

                <thead className="bg-slate-100 text-slate-600">

                  <tr>

                    <th className="p-3">Laboratorio</th>
                    <th className="p-3">Capacidad</th>
                    <th className="p-3">Reservas válidas</th>
                    <th className="p-3">Horas-puesto disponibles</th>
                    <th className="p-3">Horas-puesto reservadas</th>
                    <th className="p-3">Ocupación</th>

                  </tr>

                </thead>

                <tbody>

                  {reporte.ocupacionLaboratorios.map(lab => (

                    <tr key={lab.id} className="border-b hover:bg-slate-50">

                      <td className="p-3 font-medium">
                        {lab.nombre}
                      </td>

                      <td className="p-3">
                        {lab.capacidad}
                      </td>

                      <td className="p-3">
                        {lab.reservasValidas}
                      </td>

                      <td className="p-3">
                        {lab.horasDisponibles}
                      </td>

                      <td className="p-3">
                        {lab.horasOcupadas}
                      </td>

                      <td className="p-3 font-bold text-indigo-600">

                        {lab.porcentajeOcupacion.toFixed(2)}%

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

          {/* TABLA DE INCIDENCIAS */}

          <div className="bg-white border rounded-xl p-5 shadow-sm">

            <h3 className="font-bold text-slate-800 mb-4">

              Detalle de incidencias por equipo

            </h3>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left">

                <thead className="bg-slate-100 text-slate-600">

                  <tr>

                    <th className="p-3">Equipo</th>
                    <th className="p-3">Laboratorio</th>
                    <th className="p-3">Estado actual</th>
                    <th className="p-3">Abiertas</th>
                    <th className="p-3">En proceso</th>
                    <th className="p-3">Resueltas</th>
                    <th className="p-3">Total</th>

                  </tr>

                </thead>

                <tbody>

                  {reporte.equiposConIncidencias.map(equipo => (

                    <tr key={equipo.id} className="border-b hover:bg-slate-50">

                      <td className="p-3 font-medium">
                        {equipo.codigo}
                      </td>

                      <td className="p-3">
                        {equipo.laboratorio}
                      </td>

                      <td className="p-3">
                        {equipo.estado}
                      </td>

                      <td className="p-3 text-red-600">
                        {equipo.abiertas}
                      </td>

                      <td className="p-3 text-amber-600">
                        {equipo.enProceso}
                      </td>

                      <td className="p-3 text-emerald-600">
                        {equipo.resueltas}
                      </td>

                      <td className="p-3 font-bold">
                        {equipo.totalIncidencias}
                      </td>

                    </tr>

                  ))}

                  {reporte.equiposConIncidencias.length === 0 && (

                    <tr>

                      <td
                        colSpan={7}
                        className="p-6 text-center text-slate-500"
                      >

                        No existen incidencias para este periodo.

                      </td>

                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </div>

          <p className="text-xs text-slate-500">

            Reportes generados automáticamente con los datos
            locales del sistema. La ocupación se calcula
            utilizando las reservas aprobadas y finalizadas,
            la capacidad y los horarios registrados actualmente.

          </p>

        </>

      )}

    </section>

  );

}
