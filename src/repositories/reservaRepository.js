import { notificacionRepository } from './notificacionRepository';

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

// Comprobar si dos intervalos de tiempo coinciden
function haySolapamiento(inicio1, fin1, inicio2, fin2) {
  return inicio1 < fin2 && fin1 > inicio2;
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

// Validar los datos de una reserva
async function validarReserva(reserva, ignorarId = null) {

  const {
    usuario_id,
    laboratorio_id,
    equipo_id,
    tipo_reserva,
    fecha,
    hora_inicio,
    hora_fin
  } = reserva;

  // Validar fecha y horas
  if (!fecha || !hora_inicio || !hora_fin) {
    throw new Error('Completa la fecha y el horario.');
  }

  const formatoHora = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (
    !formatoHora.test(hora_inicio) ||
    !formatoHora.test(hora_fin)
  ) {
    throw new Error('El horario ingresado no es válido.');
  }

  if (hora_inicio >= hora_fin) {
    throw new Error(
      'La hora de inicio debe ser menor que la hora de fin.'
    );
  }

  const inicioReserva = new Date(
    `${fecha}T${hora_inicio}:00`
  );

  if (Number.isNaN(inicioReserva.getTime())) {
    throw new Error('La fecha ingresada no es válida.');
  }

  if (inicioReserva <= new Date()) {
    throw new Error('No puedes reservar en fechas u horas pasadas.');
  }

  // Validar laboratorio
  const laboratorio =
    await db.laboratorios.get(Number(laboratorio_id));

  if (!laboratorio) {
    throw new Error('El laboratorio no existe.');
  }

  if (laboratorio.estado !== 'DISPONIBLE') {
    throw new Error('El laboratorio no está disponible.');
  }

  // Consultar horarios y bloqueos
  const horarios = await db.horarios_bloqueos
    .where('laboratorio_id')
    .equals(Number(laboratorio_id))
    .toArray();

  const horariosDelDia = horarios.filter(h =>
    correspondeFecha(h, fecha)
  );

  // Validar franja de atención
  const dentroHorario = horariosDelDia.some(h =>
    h.tipo === 'FRANJA_ATENCION' &&
    h.hora_inicio <= hora_inicio &&
    h.hora_fin >= hora_fin
  );

  if (!dentroHorario) {
    throw new Error(
      'La reserva está fuera del horario de atención.'
    );
  }

  // Validar bloqueos
  const bloqueo = horariosDelDia.find(h =>
    h.tipo === 'BLOQUEO' &&
    haySolapamiento(
      hora_inicio,
      hora_fin,
      h.hora_inicio,
      h.hora_fin
    )
  );

  if (bloqueo) {
    throw new Error(
      `El horario está bloqueado: ${bloqueo.motivo}`
    );
  }

  // Consultar reservas activas de esa fecha
  const reservasDelDia = await db.reservas
    .where('fecha')
    .equals(fecha)
    .filter(r =>
      r.id !== ignorarId &&
      ['PENDIENTE', 'APROBADA'].includes(r.estado)
    )
    .toArray();

  // Evitar que el usuario tenga dos reservas simultáneas
  const conflictoUsuario = reservasDelDia.some(r =>
    r.usuario_id === Number(usuario_id) &&
    haySolapamiento(
      hora_inicio,
      hora_fin,
      r.hora_inicio,
      r.hora_fin
    )
  );

  if (conflictoUsuario) {
    throw new Error(
      'Ya tienes una reserva o solicitud en ese horario.'
    );
  }

  // Reservas aprobadas del laboratorio
  const reservasAprobadas = reservasDelDia.filter(r =>
    r.laboratorio_id === Number(laboratorio_id) &&
    r.estado === 'APROBADA' &&
    haySolapamiento(
      hora_inicio,
      hora_fin,
      r.hora_inicio,
      r.hora_fin
    )
  );

  // Verificar reservas completas
  const laboratorioReservado = reservasAprobadas.some(r =>
    r.tipo_reserva === 'LABORATORIO_COMPLETO'
  );

  if (laboratorioReservado) {
    throw new Error(
      'El laboratorio ya tiene una reserva completa aprobada.'
    );
  }

  // Validaciones para docentes
  if (tipo_reserva === 'LABORATORIO_COMPLETO') {

    if (reservasAprobadas.length > 0) {
      throw new Error(
        'Existen puestos o equipos reservados en ese horario.'
      );
    }

  }

  // Validaciones para estudiantes
  if (['EQUIPO', 'PUESTO'].includes(tipo_reserva)) {

    // Validar capacidad durante todo el intervalo
    const limites = [
      hora_inicio,
      ...reservasAprobadas
        .map(r => r.hora_inicio)
        .filter(h => h > hora_inicio && h < hora_fin)
    ];

    const sinCupo = limites.some(hora => {

      const ocupados = reservasAprobadas.filter(r =>
        r.hora_inicio <= hora &&
        r.hora_fin > hora
      ).length;

      return ocupados >= Number(laboratorio.capacidad);

    });

    if (sinCupo) {
      throw new Error(
        'El laboratorio no tiene cupos disponibles.'
      );
    }

  }

  // Validaciones específicas de equipos
  if (tipo_reserva === 'EQUIPO') {

    if (!equipo_id) {
      throw new Error('Debes seleccionar un equipo.');
    }

    const equipo = await db.equipos.get(
      Number(equipo_id)
    );

    if (!equipo) {
      throw new Error('El equipo seleccionado no existe.');
    }

    if (equipo.laboratorio_id !== Number(laboratorio_id)) {
      throw new Error(
        'El equipo no pertenece al laboratorio seleccionado.'
      );
    }

    if (equipo.estado !== 'OPERATIVO') {
      throw new Error('El equipo no está operativo.');
    }

    const equipoReservado = reservasAprobadas.some(r =>
      r.equipo_id === Number(equipo_id)
    );

    if (equipoReservado) {
      throw new Error(
        'El equipo ya está reservado en ese horario.'
      );
    }

  }

}

export const reservaRepository = {

  // Obtener laboratorios
  async getLaboratorios() {
    return await db.laboratorios.toArray();
  },

  // Obtener equipos operativos de un laboratorio
  async getEquiposDisponibles(laboratorioId) {

    return await db.equipos
      .where('laboratorio_id')
      .equals(Number(laboratorioId))
      .filter(e => e.estado === 'OPERATIVO')
      .toArray();

  },

  // Obtener todas las reservas con información relacionada
  async getReservas() {

    const [reservas, usuarios, laboratorios, equipos] =
      await Promise.all([
        db.reservas.toArray(),
        db.usuarios.toArray(),
        db.laboratorios.toArray(),
        db.equipos.toArray()
      ]);

    const usuariosMap = Object.fromEntries(
      usuarios.map(u => [u.id, u.nombre])
    );

    const laboratoriosMap = Object.fromEntries(
      laboratorios.map(l => [l.id, l.nombre])
    );

    const equiposMap = Object.fromEntries(
      equipos.map(e => [e.id, e.codigo])
    );

    return reservas.map(r => ({
      ...r,
      usuario_nombre:
        usuariosMap[r.usuario_id] || 'Usuario eliminado',

      laboratorio_nombre:
        laboratoriosMap[r.laboratorio_id] ||
        'Laboratorio eliminado',

      equipo_codigo:
        equiposMap[r.equipo_id] || 'Sin equipo asignado'

    })).sort((a, b) =>
      b.fecha.localeCompare(a.fecha) ||
      b.hora_inicio.localeCompare(a.hora_inicio)
    );

  },

  // Obtener las reservas de un usuario
  async getReservasPorUsuario(usuarioId) {

    const reservas = await this.getReservas();

    return reservas.filter(r =>
      r.usuario_id === Number(usuarioId)
    );

  },

  // Obtener solicitudes pendientes
  async getSolicitudesPendientes() {

    const reservas = await this.getReservas();

    return reservas.filter(r =>
      r.estado === 'PENDIENTE'
    );

  },

  // Crear una reserva
  async crearReserva(formulario, usuarioId) {

    return await db.transaction(
      'rw',
      [
        db.reservas,
        db.usuarios,
        db.laboratorios,
        db.equipos,
        db.horarios_bloqueos, db.notificaciones
      ],
      async () => {

        const usuario = await db.usuarios.get(
          Number(usuarioId)
        );

        if (!usuario || !usuario.activo) {
          throw new Error('El usuario no está disponible.');
        }

        if (!['DOCENTE', 'ESTUDIANTE'].includes(usuario.rol)) {
          throw new Error(
            'Este usuario no puede realizar reservas.'
          );
        }

        const esDocente = usuario.rol === 'DOCENTE';

        const tipoReserva = esDocente
          ? 'LABORATORIO_COMPLETO'
          : formulario.tipo_reserva;

        if (
          !esDocente &&
          !['EQUIPO', 'PUESTO'].includes(tipoReserva)
        ) {
          throw new Error('Selecciona un tipo de reserva válido.');
        }

        const reserva = {

          usuario_id: Number(usuarioId),

          laboratorio_id:
            Number(formulario.laboratorio_id),

          equipo_id: tipoReserva === 'EQUIPO'
            ? Number(formulario.equipo_id) || null
            : null,

          tipo_reserva: tipoReserva,

          fecha: formulario.fecha,

          hora_inicio: formulario.hora_inicio,

          hora_fin: formulario.hora_fin,

          asignatura:
            (formulario.asignatura || '').trim(),

          motivo:
            (formulario.motivo || '').trim(),

          estado: esDocente
            ? 'PENDIENTE'
            : 'APROBADA',

          mensaje_admin: esDocente
            ? ''
            : 'Confirmada automáticamente',

          fecha_creacion: new Date().toISOString()

        };

        if (!reserva.motivo) {
          throw new Error(
            'Debes ingresar el motivo de la reserva.'
          );
        }

        if (esDocente && !reserva.asignatura) {
          throw new Error(
            'Debes ingresar el nombre de la asignatura.'
          );
        }

        await validarReserva(reserva);

        const idReserva = await db.reservas.add(reserva);

        const laboratorio = await db.laboratorios.get(
          reserva.laboratorio_id
        );

        const detalle = `${laboratorio.nombre}, ${reserva.fecha}, de ${reserva.hora_inicio} a ${reserva.hora_fin}.`;

        if (esDocente) {

          await notificacionRepository.notificarAdministradores(
            'Nueva solicitud de reserva',
            `${usuario.nombre} ha solicitado el laboratorio ${detalle}`
          );

        } else {

          await notificacionRepository.crearNotificacion(
            usuario.id,
            'Reserva confirmada',
            `Tu reserva fue aprobada automaticamente: ${detalle}`
          );

        }

        return idReserva;

      }
    );

  },

  // Aprobar o rechazar una solicitud
  async responderSolicitud(id, estado, mensaje, adminId) {

    return await db.transaction(
      'rw',
      [
        db.reservas,
        db.usuarios,
        db.laboratorios,
        db.equipos,
        db.horarios_bloqueos, db.notificaciones
      ],
      async () => {

        const admin = await db.usuarios.get(
          Number(adminId)
        );

        if (!admin || admin.rol !== 'ADMIN' || !admin.activo) {
          throw new Error(
            'Solo un administrador puede responder solicitudes.'
          );
        }

        if (!['APROBADA', 'RECHAZADA'].includes(estado)) {
          throw new Error('El estado seleccionado no es válido.');
        }

        const reserva = await db.reservas.get(Number(id));

        if (!reserva) {
          throw new Error('La reserva no existe.');
        }

        if (reserva.estado !== 'PENDIENTE') {
          throw new Error(
            'La solicitud ya fue procesada.'
          );
        }

        const respuesta = (mensaje || '').trim();

        if (!respuesta) {
          throw new Error(
            'Debes ingresar un mensaje de respuesta.'
          );
        }

        // Volver a validar antes de aprobar
        if (estado === 'APROBADA') {

          const solicitante = await db.usuarios.get(
            reserva.usuario_id
          );

          if (!solicitante || !solicitante.activo) {
            throw new Error(
              'El usuario solicitante ya no está activo.'
            );
          }

          await validarReserva(reserva, reserva.id);

        }

        await db.reservas.update(Number(id), {
          estado,
          mensaje_admin: respuesta
        });

        const laboratorio = await db.laboratorios.get(
          reserva.laboratorio_id
        );

        const titulo = estado === 'APROBADA'
          ? 'Reserva aprobada'
          : 'Reserva rechazada';

        await notificacionRepository.crearNotificacion(
          reserva.usuario_id,
          titulo,
          `Tu solicitud para ${laboratorio?.nombre || 'el laboratorio'} del ${reserva.fecha} fue ${estado.toLowerCase()}. Mensaje: ${respuesta}`
        );


      }
    );

  },

  // Cancelar una reserva propia
  async cancelarReserva(id, usuarioId) {

    return await db.transaction(
      'rw',
      db.reservas,
      async () => {

        const reserva = await db.reservas.get(Number(id));

        if (!reserva) {
          throw new Error('La reserva no existe.');
        }

        if (reserva.usuario_id !== Number(usuarioId)) {
          throw new Error(
            'No puedes cancelar reservas de otros usuarios.'
          );
        }

        if (
          !['PENDIENTE', 'APROBADA'].includes(reserva.estado)
        ) {
          throw new Error(
            'Esta reserva no se puede cancelar.'
          );
        }

        const inicio = new Date(
          `${reserva.fecha}T${reserva.hora_inicio}:00`
        );

        if (inicio <= new Date()) {
          throw new Error(
            'No puedes cancelar una reserva que ya inició.'
          );
        }

        await db.reservas.update(Number(id), {
          estado: 'CANCELADA'
        });

      }
    );

  }

};
