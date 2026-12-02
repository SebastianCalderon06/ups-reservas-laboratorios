
import { db } from '../db/db';

const DIAS = [
  'DOMINGO',
  'LUNES',
  'MARTES',
  'MIERCOLES',
  'JUEVES',
  'VIERNES',
  'SABADO'
];

// Convertir una hora a minutos
function convertirMinutos(hora) {

  const [horas, minutos] = hora.split(':').map(Number);

  return horas * 60 + minutos;

}

// Obtener las fechas de un periodo
function obtenerFechas(inicio, fin) {

  const fechas = [];

  const actual = new Date(`${inicio}T12:00:00`);
  const final = new Date(`${fin}T12:00:00`);

  while (actual <= final) {

    const anio = actual.getFullYear();
    const mes = String(actual.getMonth() + 1).padStart(2, '0');
    const dia = String(actual.getDate()).padStart(2, '0');

    fechas.push(`${anio}-${mes}-${dia}`);

    actual.setDate(actual.getDate() + 1);

  }

  return fechas;

}

// Comprobar si un horario corresponde a una fecha
function correspondeFecha(horario, fecha) {

  if (horario.fecha_especifica) {

    return horario.fecha_especifica === fecha;

  }

  const dia = new Date(`${fecha}T12:00:00`).getDay();

  if (horario.dia_semana === 'LUNES_A_VIERNES') {

    return dia >= 1 && dia <= 5;

  }

  return horario.dia_semana === DIAS[dia];

}

// Comprobar si una franja contiene un minuto
function contieneMinuto(registro, minuto) {

  return (
    convertirMinutos(registro.hora_inicio) <= minuto &&
    convertirMinutos(registro.hora_fin) > minuto
  );

}

export const reporteRepository = {

  async getReporte(fechaInicio, fechaFin) {

    // Validar el periodo

    if (!fechaInicio || !fechaFin) {

      throw new Error('Selecciona las fechas del reporte.');

    }

    const inicio = new Date(`${fechaInicio}T12:00:00`);
    const fin = new Date(`${fechaFin}T12:00:00`);

    if (
      Number.isNaN(inicio.getTime()) ||
      Number.isNaN(fin.getTime()) ||
      inicio > fin
    ) {

      throw new Error('El rango de fechas no es valido.');

    }

    if ((fin - inicio) / 86400000 > 365) {

      throw new Error('Selecciona un periodo maximo de un año.');

    }

    // Consultar las tablas

    const [
      laboratorios,
      equipos,
      reservas,
      incidencias,
      horarios
    ] = await Promise.all([

      db.laboratorios.toArray(),
      db.equipos.toArray(),
      db.reservas.toArray(),
      db.incidencias.toArray(),
      db.horarios_bloqueos.toArray()

    ]);

    // Filtrar reservas por fecha

    const reservasPeriodo = reservas.filter(r =>

      r.fecha >= fechaInicio &&
      r.fecha <= fechaFin

    );

    // Filtrar incidencias por fecha

    const incidenciasPeriodo = incidencias.filter(i => {

      const fecha = String(i.fecha_reporte).slice(0, 10);

      return fecha >= fechaInicio && fecha <= fechaFin;

    });

    // Estadisticas generales

    const resumen = {

      totalLaboratorios: laboratorios.length,

      totalEquipos: equipos.length,

      totalReservas: reservasPeriodo.length,

      reservasPendientes: reservasPeriodo.filter(
        r => r.estado === 'PENDIENTE'
      ).length,

      reservasAprobadas: reservasPeriodo.filter(
        r => r.estado === 'APROBADA'
      ).length,

      reservasRechazadas: reservasPeriodo.filter(
        r => r.estado === 'RECHAZADA'
      ).length,

      reservasCanceladas: reservasPeriodo.filter(
        r => r.estado === 'CANCELADA'
      ).length,

      reservasFinalizadas: reservasPeriodo.filter(
        r => r.estado === 'FINALIZADA'
      ).length,

      equiposOperativos: equipos.filter(
        e => e.estado === 'OPERATIVO'
      ).length,

      equiposDanados: equipos.filter(
        e => e.estado === 'DANADO'
      ).length,

      equiposEnReparacion: equipos.filter(
        e => e.estado === 'EN_REPARACION'
      ).length,

      totalIncidencias: incidenciasPeriodo.length,

      incidenciasAbiertas: incidenciasPeriodo.filter(
        i => i.estado === 'ABIERTA'
      ).length,

      incidenciasEnProceso: incidenciasPeriodo.filter(
        i => i.estado === 'EN_PROCESO'
      ).length,

      incidenciasResueltas: incidenciasPeriodo.filter(
        i => i.estado === 'RESUELTA'
      ).length

    };

    // Calcular ocupacion de laboratorios

    const fechas = obtenerFechas(fechaInicio, fechaFin);

    const ocupacionLaboratorios = laboratorios.map(lab => {

      const capacidad = Math.max(
        0,
        Number(lab.capacidad) || 0
      );

      const horariosLab = horarios.filter(
        h => h.laboratorio_id === lab.id
      );

      const reservasLab = reservasPeriodo.filter(
        r => r.laboratorio_id === lab.id
      );

      const reservasValidas = reservasLab.filter(
        r => ['APROBADA', 'FINALIZADA'].includes(r.estado)
      );

      let minutosDisponibles = 0;
      let minutosOcupados = 0;

      for (const fecha of fechas) {

        const horariosDia = horariosLab.filter(
          h => correspondeFecha(h, fecha)
        );

        const franjas = horariosDia.filter(
          h => h.tipo === 'FRANJA_ATENCION'
        );

        const bloqueos = horariosDia.filter(
          h => h.tipo === 'BLOQUEO'
        );

        const reservasDia = reservasValidas.filter(
          r => r.fecha === fecha
        );

        if (franjas.length === 0 || capacidad === 0) {
          continue;
        }

        // Dividir el dia en intervalos segun los horarios

        const registros = [
          ...franjas,
          ...bloqueos,
          ...reservasDia
        ];

        const limites = [...new Set(

          registros.flatMap(r => [

            convertirMinutos(r.hora_inicio),
            convertirMinutos(r.hora_fin)

          ])

        )].sort((a, b) => a - b);

        for (let i = 0; i < limites.length - 1; i++) {

          const minuto = limites[i];
          const duracion = limites[i + 1] - minuto;

          const abierto = franjas.some(
            h => contieneMinuto(h, minuto)
          );

          const bloqueado = bloqueos.some(
            h => contieneMinuto(h, minuto)
          );

          if (!abierto || bloqueado) {
            continue;
          }

          minutosDisponibles += duracion * capacidad;

          const activas = reservasDia.filter(
            r => contieneMinuto(r, minuto)
          );

          const reservaCompleta = activas.some(
            r => r.tipo_reserva === 'LABORATORIO_COMPLETO'
          );

          const puestosOcupados = reservaCompleta
            ? capacidad
            : Math.min(activas.length, capacidad);

          minutosOcupados += duracion * puestosOcupados;

        }

      }

      const porcentaje = minutosDisponibles > 0
        ? (minutosOcupados / minutosDisponibles) * 100
        : 0;

      return {

        id: lab.id,

        nombre: lab.nombre,

        capacidad,

        estado: lab.estado,

        totalReservas: reservasLab.length,

        reservasValidas: reservasValidas.length,

        horasDisponibles:
          Number((minutosDisponibles / 60).toFixed(2)),

        horasOcupadas:
          Number((minutosOcupados / 60).toFixed(2)),

        porcentajeOcupacion:
          Number(porcentaje.toFixed(2))

      };

    }).sort((a, b) =>

      b.porcentajeOcupacion - a.porcentajeOcupacion

    );

    // Equipos con mayor cantidad de incidencias

    const equiposConIncidencias = equipos.map(equipo => {

      const reportes = incidenciasPeriodo.filter(
        i => i.equipo_id === equipo.id
      );

      const laboratorio = laboratorios.find(
        l => l.id === equipo.laboratorio_id
      );

      return {

        id: equipo.id,

        codigo: equipo.codigo,

        tipo: equipo.tipo,

        estado: equipo.estado,

        laboratorio:
          laboratorio?.nombre || 'Sin laboratorio',

        totalIncidencias: reportes.length,

        abiertas: reportes.filter(
          i => i.estado === 'ABIERTA'
        ).length,

        enProceso: reportes.filter(
          i => i.estado === 'EN_PROCESO'
        ).length,

        resueltas: reportes.filter(
          i => i.estado === 'RESUELTA'
        ).length

      };

    }).filter(

      e => e.totalIncidencias > 0

    ).sort((a, b) =>

      b.totalIncidencias - a.totalIncidencias

    );

    // Laboratorios con mayor demanda

    const laboratoriosDemanda = [...ocupacionLaboratorios]
      .sort((a, b) => b.totalReservas - a.totalReservas);

    return {

      resumen,

      ocupacionLaboratorios,

      equiposConIncidencias,

      laboratoriosDemanda

    };

  }

};
