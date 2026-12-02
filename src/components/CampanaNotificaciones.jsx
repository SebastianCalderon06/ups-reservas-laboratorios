
import { useState, useEffect } from 'react';
import { liveQuery } from 'dexie';
import { Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificacionRepository } from '../repositories/notificacionRepository';

export default function CampanaNotificaciones() {

  const { user } = useAuth();

  const [cantidad, setCantidad] = useState(0);

  const usuarioId = user?.id;

  useEffect(() => {

    if (!usuarioId) return;

    const consulta = liveQuery(() =>
      notificacionRepository.contarNoLeidas(usuarioId)
    );

    const suscripcion = consulta.subscribe({

      next: total => {

        setCantidad(total);

      },

      error: error => {

        console.error(
          'Error al consultar notificaciones:',
          error
        );

      }

    });

    return () => {

      suscripcion.unsubscribe();

    };

  }, [usuarioId]);

  return (

    <span
      className="relative inline-flex items-center"
      aria-label={`${cantidad} notificaciones sin leer`}
    >

      <Bell size={18} />

      {cantidad > 0 && (

        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold min-w-[17px] h-[17px] rounded-full flex items-center justify-center px-1">

          {cantidad > 99 ? '99+' : cantidad}

        </span>

      )}

    </span>

  );

}
