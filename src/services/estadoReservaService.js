
import { db } from '../db/db';

// Obtener la fecha y hora de finalización
function obtenerFechaFin(reserva) {

  return new Date(
    `${reserva.fecha}T${reserva.hora_fin}:00`
  );

}

export const estadoReservaService = {

  // Finalizar automáticamente las reservas vencidas
  async actualizarEstados() {

    const ahora = new Date();

    return await db.transaction(
      'rw',
      db.reservas,
      async () => {

        const reservasAprobadas = await db.reservas
          .where('estado')
          .equals('APROBADA')
          .toArray();

        let finalizadas = 0;

        for (const reserva of reservasAprobadas) {

          const fechaFin = obtenerFechaFin(reserva);

          if (
            !Number.isNaN(fechaFin.getTime()) &&
            fechaFin <= ahora
          ) {

            await db.reservas.update(reserva.id, {

              estado: 'FINALIZADA',

              fecha_finalizacion: fechaFin.toISOString()

            });

            finalizadas++;

          }

        }

        return finalizadas;

      }
    );

  }

};
