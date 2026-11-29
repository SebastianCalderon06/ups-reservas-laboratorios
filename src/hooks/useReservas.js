
import { useEffect } from 'react';
import { liveQuery } from 'dexie';
import { reservaRepository } from '../repositories/reservaRepository';

export default function useReservas(
  usuarioId,
  setReservas,
  setError
) {

  useEffect(() => {

    if (usuarioId === undefined) return;

    const consulta = liveQuery(async () => {

      // El administrador consulta todas las reservas
      if (usuarioId === null) {

        return await reservaRepository.getReservas();

      }

      // Docentes y estudiantes consultan sus propias reservas
      return await reservaRepository.getReservasPorUsuario(
        usuarioId
      );

    });

    const suscripcion = consulta.subscribe({

      next: datos => {

        setReservas(datos);

      },

      error: error => {

        setError(error.message);

      }

    });

    return () => {

      suscripcion.unsubscribe();

    };

  }, [usuarioId, setReservas, setError]);

}
