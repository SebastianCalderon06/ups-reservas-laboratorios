
import { useEffect } from 'react';

import {
  estadoReservaService
} from '../services/estadoReservaService';

export default function useEstadosReservas() {

  useEffect(() => {

    let ejecutando = false;

    async function actualizarEstados() {

      if (ejecutando) return;

      ejecutando = true;

      try {

        await estadoReservaService.actualizarEstados();

      } catch (error) {

        console.error(
          'Error al actualizar estados de reservas:',
          error
        );

      } finally {

        ejecutando = false;

      }

    }

    // Ejecutar al iniciar la aplicación
    actualizarEstados();

    // Ejecutar cada 30 segundos
    const intervalo = setInterval(
      actualizarEstados,
      30000
    );

    // Actualizar al regresar a la aplicación
    function alCambiarVisibilidad() {

      if (document.visibilityState === 'visible') {

        actualizarEstados();

      }

    }

    document.addEventListener(
      'visibilitychange',
      alCambiarVisibilidad
    );

    // Limpiar recursos
    return () => {

      clearInterval(intervalo);

      document.removeEventListener(
        'visibilitychange',
        alCambiarVisibilidad
      );

    };

  }, []);

}
