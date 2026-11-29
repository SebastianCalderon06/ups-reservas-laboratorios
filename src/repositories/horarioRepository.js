
import { db } from '../db/db';

export const horarioRepository = {

  // Obtener todos los horarios y bloqueos
  async getHorarios() {
    return await db.horarios_bloqueos.toArray();
  },

  // Obtener horarios de un laboratorio
  async getHorariosPorLaboratorio(laboratorioId) {
    return await db.horarios_bloqueos
      .where('laboratorio_id')
      .equals(Number(laboratorioId))
      .toArray();
  },

  // Obtener horarios con el nombre del laboratorio
  async getHorariosConLab() {
    const horarios = await db.horarios_bloqueos.toArray();
    const laboratorios = await db.laboratorios.toArray();

    const labMap = Object.fromEntries(
      laboratorios.map(lab => [lab.id, lab.nombre])
    );

    return horarios.map(horario => ({
      ...horario,
      laboratorio_nombre:
        labMap[horario.laboratorio_id] || 'Sin asignar'
    }));
  },

  // Crear o actualizar un horario o bloqueo
  async saveHorario(horario) {

    const laboratorioId = Number(horario.laboratorio_id);

    if (!laboratorioId) {
      throw new Error('Debes seleccionar un laboratorio.');
    }

    const laboratorio = await db.laboratorios.get(laboratorioId);

    if (!laboratorio) {
      throw new Error('El laboratorio seleccionado no existe.');
    }

    if (!['FRANJA_ATENCION', 'BLOQUEO'].includes(horario.tipo)) {
      throw new Error('El tipo de horario no es válido.');
    }

    const formatoHora = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      !formatoHora.test(horario.hora_inicio) ||
      !formatoHora.test(horario.hora_fin)
    ) {
      throw new Error('Debes ingresar horas válidas.');
    }

    if (horario.hora_inicio >= horario.hora_fin) {
      throw new Error(
        'La hora de inicio debe ser menor que la hora de fin.'
      );
    }

    const diasValidos = [
      'LUNES',
      'MARTES',
      'MIERCOLES',
      'JUEVES',
      'VIERNES',
      'SABADO',
      'DOMINGO',
      'LUNES_A_VIERNES'
    ];

    const fechaEspecifica =
      horario.tipo === 'BLOQUEO'
        ? horario.fecha_especifica || null
        : null;

    if (!fechaEspecifica &&
        !diasValidos.includes(horario.dia_semana)) {
      throw new Error('Debes seleccionar un día válido.');
    }

    const motivo = (horario.motivo || '').trim();

    if (horario.tipo === 'BLOQUEO' && !motivo) {
      throw new Error('Debes indicar el motivo del bloqueo.');
    }

    const data = {
      laboratorio_id: laboratorioId,
      tipo: horario.tipo,
      dia_semana: fechaEspecifica
        ? null
        : horario.dia_semana,
      fecha_especifica: fechaEspecifica,
      hora_inicio: horario.hora_inicio,
      hora_fin: horario.hora_fin,
      motivo: motivo
    };

    if (horario.id) {
      return await db.horarios_bloqueos.update(
        Number(horario.id),
        data
      );
    } else {
      return await db.horarios_bloqueos.add(data);
    }
  },

  // Eliminar un horario o bloqueo
  async deleteHorario(id) {
    await db.horarios_bloqueos.delete(Number(id));
  }

};
