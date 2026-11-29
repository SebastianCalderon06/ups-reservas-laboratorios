
import { db } from '../db/db';

export const calendarioRepository = {

  // Obtener los laboratorios disponibles en el sistema
  async getLaboratorios() {
    return await db.laboratorios.toArray();
  },

  // Obtener información semanal de un laboratorio
  async getDisponibilidad(laboratorioId, fechaInicio, fechaFin) {

    const id = Number(laboratorioId);

    const [laboratorio, horarios, reservas] =
      await Promise.all([

        db.laboratorios.get(id),

        db.horarios_bloqueos
          .where('laboratorio_id')
          .equals(id)
          .toArray(),

        db.reservas
          .where('laboratorio_id')
          .equals(id)
          .filter(r =>
            r.fecha >= fechaInicio &&
            r.fecha <= fechaFin &&
            ['APROBADA', 'PENDIENTE'].includes(r.estado)
          )
          .toArray()

      ]);

    return {
      laboratorio,
      horarios,
      reservas
    };
  }

};
