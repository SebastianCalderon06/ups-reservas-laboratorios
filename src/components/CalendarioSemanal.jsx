
import { useState, useEffect } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

import { calendarioRepository } from '../repositories/calendarioRepository';

const diasSemana = [
  'LUNES',
  'MARTES',
  'MIERCOLES',
  'JUEVES',
  'VIERNES',
  'SABADO',
  'DOMINGO'
];

const nombresDias = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo'
];

// Formatear fecha local como YYYY-MM-DD
function formatearFecha(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}

// Obtener el lunes de una semana
function obtenerLunes(fecha) {
  const resultado = new Date(fecha);

  const dia = resultado.getDay();
  const diferencia = dia === 0 ? -6 : 1 - dia;

  resultado.setDate(resultado.getDate() + diferencia);
  resultado.setHours(0, 0, 0, 0);

  return resultado;
}

// Sumar días a una fecha
function sumarDias(fecha, cantidad) {
  const resultado = new Date(fecha);

  resultado.setDate(resultado.getDate() + cantidad);

  return resultado;
}

// Verificar si dos intervalos se solapan
function existeSolapamiento(inicio1, fin1, inicio2, fin2) {
  return inicio1 < fin2 && fin1 > inicio2;
}

// Generar horas desde las 00:00 hasta las 24:00
function generarHoras() {
  const resultado = [];

  for (let hora = 0; hora <= 24; hora++) {
    resultado.push(`${String(hora).padStart(2, '0')}:00`);
  }

  return resultado;
}

const estilosEstados = {

  LIBRE: {
    color: 'bg-emerald-100 text-emerald-800',
    texto: 'Libre'
  },

  RESERVADO: {
    color: 'bg-blue-100 text-blue-800',
    texto: 'Reservado'
  },

  PENDIENTE: {
    color: 'bg-amber-100 text-amber-800',
    texto: 'Pendiente'
  },

  BLOQUEADO: {
    color: 'bg-red-100 text-red-800',
    texto: 'Bloqueado'
  },

  CERRADO: {
    color: 'bg-slate-100 text-slate-500',
    texto: 'Cerrado'
  }

};

export default function CalendarioSemanal() {

  const [laboratorios, setLaboratorios] = useState([]);
  const [laboratorioId, setLaboratorioId] = useState('');

  const [lunes, setLunes] = useState(
    () => obtenerLunes(new Date())
  );

  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const fechas = Array.from(
    { length: 7 },
    (_, i) => sumarDias(lunes, i)
  );

  const fechaInicio = formatearFecha(lunes);
  const fechaFin = formatearFecha(sumarDias(lunes, 6));

  // Cargar laboratorios
  useEffect(() => {

    let activo = true;

    async function cargarLaboratorios() {

      try {
        const lista =
          await calendarioRepository.getLaboratorios();

        if (!activo) return;

        setLaboratorios(lista);

        if (lista.length > 0) {
          setLaboratorioId(String(lista[0].id));
        } else {
          setCargando(false);
        }

      } catch (err) {

        if (activo) {
          setError(err.message);
          setCargando(false);
        }

      }

    }

    cargarLaboratorios();

    return () => {
      activo = false;
    };

  }, []);

  // Cargar disponibilidad de la semana seleccionada
  useEffect(() => {

    if (!laboratorioId) return;

    let activo = true;

    async function cargarDisponibilidad() {

      try {

        const resultado =
          await calendarioRepository.getDisponibilidad(
            laboratorioId,
            fechaInicio,
            fechaFin
          );

        if (activo) {
          setDatos(resultado);
          setError('');
          setCargando(false);
        }

      } catch (err) {

        if (activo) {
          setError(err.message);
          setCargando(false);
        }

      }

    }

    cargarDisponibilidad();

    return () => {
      activo = false;
    };

  }, [laboratorioId, fechaInicio, fechaFin]);

  // Cambiar semana
  function cambiarSemana(cantidad) {
    setCargando(true);
    setLunes(anterior => sumarDias(anterior, cantidad * 7));
  }

  // Regresar a la semana actual
  function semanaActual() {

    const actual = obtenerLunes(new Date());

    if (formatearFecha(actual) !== fechaInicio) {
      setCargando(true);
      setLunes(actual);
    }

  }

  // Comprobar si un horario corresponde a determinada fecha
  function correspondeAlDia(horario, fecha, indice) {

    if (horario.fecha_especifica) {
      return horario.fecha_especifica === formatearFecha(fecha);
    }

    if (horario.dia_semana === 'LUNES_A_VIERNES') {
      return indice < 5;
    }

    return horario.dia_semana === diasSemana[indice];

  }

  // Generar intervalos considerando horas reales de los registros
  function obtenerIntervalos() {

    const limites = new Set(generarHoras());

    if (datos) {

      [...datos.horarios, ...datos.reservas].forEach(registro => {

        if (registro.hora_inicio) {
          limites.add(registro.hora_inicio);
        }

        if (registro.hora_fin) {
          limites.add(registro.hora_fin);
        }

      });

    }

    const horas = [...limites].sort();

    const intervalos = horas.slice(0, -1).map((hora, i) => ({
      inicio: hora,
      fin: horas[i + 1]
    }));

    // Mostrar al menos desde las 07:00 hasta las 21:00,
    // incluyendo horarios registrados fuera de ese rango
    const registros = datos
      ? [...datos.horarios, ...datos.reservas]
      : [];

    const inicio = [
      '07:00',
      ...registros.map(r => r.hora_inicio).filter(Boolean)
    ].sort()[0];

    const fin = [
      '21:00',
      ...registros.map(r => r.hora_fin).filter(Boolean)
    ].sort().at(-1);

    return intervalos.filter(i =>
      i.inicio >= inicio && i.fin <= fin
    );

  }

  // Determinar el estado de cada celda
  function obtenerEstado(fecha, indice, inicio, fin) {

    if (!datos?.laboratorio) {
      return {
        estado: 'CERRADO',
        detalle: 'Laboratorio no disponible'
      };
    }

    const { laboratorio, horarios, reservas } = datos;

    if (laboratorio.estado === 'MANTENIMIENTO') {
      return {
        estado: 'BLOQUEADO',
        detalle: 'Laboratorio en mantenimiento'
      };
    }

    // 1. Comprobar bloqueos
    const bloqueo = horarios.find(h =>
      h.tipo === 'BLOQUEO' &&
      correspondeAlDia(h, fecha, indice) &&
      existeSolapamiento(
        inicio,
        fin,
        h.hora_inicio,
        h.hora_fin
      )
    );

    if (bloqueo) {
      return {
        estado: 'BLOQUEADO',
        detalle: bloqueo.motivo || 'Horario bloqueado'
      };
    }

    // 2. Comprobar horario de atención
    const abierto = horarios.some(h =>
      h.tipo === 'FRANJA_ATENCION' &&
      correspondeAlDia(h, fecha, indice) &&
      h.hora_inicio <= inicio &&
      h.hora_fin >= fin
    );

    if (!abierto) {
      return {
        estado: 'CERRADO',
        detalle: 'Fuera del horario de atención'
      };
    }

    // 3. Buscar reservas correspondientes al intervalo
    const coincidencias = reservas.filter(r =>
      r.fecha === formatearFecha(fecha) &&
      existeSolapamiento(
        inicio,
        fin,
        r.hora_inicio,
        r.hora_fin
      )
    );

    const aprobadas = coincidencias.filter(
      r => r.estado === 'APROBADA'
    );

    // Reserva completa de un laboratorio
    const completa = aprobadas.find(
      r => r.tipo_reserva === 'LABORATORIO_COMPLETO'
    );

    if (completa) {
      return {
        estado: 'RESERVADO',
        detalle: completa.asignatura || 'Laboratorio completo'
      };
    }

    // Reservas individuales de equipos o puestos
    if (aprobadas.length > 0) {

      const cantidad = aprobadas.length;

      return {
        estado: 'RESERVADO',
        detalle: `${cantidad} reserva(s) individual(es)`,
        parcial: true,
        cantidad
      };

    }

    // 4. Solicitudes pendientes
    if (coincidencias.some(r => r.estado === 'PENDIENTE')) {
      return {
        estado: 'PENDIENTE',
        detalle: 'Solicitud pendiente de aprobación'
      };
    }

    // 5. Horario libre
    return {
      estado: 'LIBRE',
      detalle: 'Sin reservas registradas'
    };

  }

  const intervalos = obtenerIntervalos();

  return (

    <section className="space-y-5">

      {/* ENCABEZADO DEL CALENDARIO */}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">

        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <CalendarDays size={24} />
          Calendario semanal
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Consulta los horarios, bloqueos y reservas de cada laboratorio.
        </p>

        <div className="mt-4">

          <label className="block text-sm font-medium mb-2">
            Seleccionar laboratorio
          </label>

          <select
            value={laboratorioId}
            onChange={e => {
              setCargando(true);
              setLaboratorioId(e.target.value);
            }}
            className="w-full md:w-96 border rounded-lg p-2 text-sm"
          >

            {laboratorios.length === 0 && (
              <option value="">
                No existen laboratorios
              </option>
            )}

            {laboratorios.map(lab => (

              <option key={lab.id} value={lab.id}>
                {lab.nombre}
              </option>

            ))}

          </select>

        </div>

      </div>

      {/* NAVEGACIÓN ENTRE SEMANAS */}

      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap justify-between items-center gap-3">

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={() => cambiarSemana(-1)}
            className="p-2 border rounded-lg hover:bg-slate-100"
            title="Semana anterior"
            aria-label="Semana anterior"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={semanaActual}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm hover:bg-slate-800"
          >
            Hoy
          </button>

          <button
            type="button"
            onClick={() => cambiarSemana(1)}
            className="p-2 border rounded-lg hover:bg-slate-100"
            title="Semana siguiente"
            aria-label="Semana siguiente"
          >
            <ChevronRight size={20} />
          </button>

        </div>

        <h3 className="font-bold text-slate-700 text-sm">

          {lunes.toLocaleDateString('es-EC')} -
          {' '}
          {sumarDias(lunes, 6).toLocaleDateString('es-EC')}

        </h3>

      </div>

      {/* LEYENDA DE ESTADOS */}

      <div className="flex flex-wrap gap-3">

        {Object.entries(estilosEstados).map(([estado, estilo]) => (

          <div
            key={estado}
            className="flex items-center gap-2 text-xs font-medium"
          >

            <span className={`w-4 h-4 rounded ${estilo.color}`} />

            {estilo.texto}

          </div>

        ))}

      </div>

      {/* MENSAJES DE ERROR Y CARGA */}

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {cargando && (
        <div className="bg-white p-8 rounded-xl text-center text-slate-500">
          Cargando calendario...
        </div>
      )}

      {!cargando && !error && !laboratorioId && (
        <div className="bg-white p-8 rounded-xl text-center text-slate-500">
          Registra un laboratorio para consultar su disponibilidad.
        </div>
      )}

      {/* TABLA DEL CALENDARIO */}

      {!cargando && !error && datos && laboratorioId && (

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">

          <table className="w-full min-w-[1000px] text-sm border-collapse">

            <thead className="bg-slate-900 text-white">

              <tr>

                <th className="p-3 text-left">
                  Horario
                </th>

                {fechas.map((fecha, indice) => (

                  <th
                    key={formatearFecha(fecha)}
                    className={`p-3 text-center ${
                      formatearFecha(fecha) === formatearFecha(new Date())
                        ? 'bg-amber-500 text-slate-900'
                        : ''
                    }`}
                  >

                    <div>
                      {nombresDias[indice]}
                    </div>

                    <div className="text-xs font-normal mt-1">
                      {fecha.toLocaleDateString('es-EC', {
                        day: 'numeric',
                        month: 'short'
                      })}
                    </div>

                  </th>

                ))}

              </tr>

            </thead>

            <tbody>

              {intervalos.map(({ inicio, fin }) => (

                <tr
                  key={inicio}
                  className="border-b border-slate-200"
                >

                  <td className="p-3 text-xs font-semibold text-slate-700 bg-slate-50 whitespace-nowrap">
                    {inicio} - {fin}
                  </td>

                  {fechas.map((fecha, indice) => {

                    const resultado = obtenerEstado(
                      fecha,
                      indice,
                      inicio,
                      fin
                    );

                    const estilo =
                      estilosEstados[resultado.estado];

                    return (

                      <td
                        key={formatearFecha(fecha)}
                        className="p-1 border-l border-slate-100"
                      >

                        <div
                          title={resultado.detalle}
                          className={`${estilo.color} rounded-lg p-2 min-h-[50px] text-center flex flex-col justify-center`}
                        >

                          <span className="text-xs font-semibold">

                            {resultado.parcial
                              ? 'Reserva parcial'
                              : estilo.texto}

                          </span>

                          {resultado.estado !== 'LIBRE' &&
                           resultado.estado !== 'CERRADO' && (

                            <span className="text-[10px] mt-1 break-words">
                              {resultado.detalle}
                            </span>

                          )}

                        </div>

                      </td>

                    );

                  })}

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

      <p className="text-xs text-slate-500">
        Las reservas parciales indican que existen puestos o equipos
        reservados. No significan necesariamente que el laboratorio
        esté completamente ocupado.
      </p>

    </section>

  );

}
