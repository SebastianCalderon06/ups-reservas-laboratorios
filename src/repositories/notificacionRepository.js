
import { db } from '../db/db';

export const notificacionRepository = {

  // Crear una notificación para un usuario
  async crearNotificacion(usuarioId, titulo, mensaje) {

    return await db.notificaciones.add({

      usuario_id: Number(usuarioId),

      titulo,

      mensaje,

      leida: false,

      fecha_creacion: new Date().toISOString()

    });

  },

  // Enviar una notificación a los administradores activos
  async notificarAdministradores(titulo, mensaje) {

    const administradores = await db.usuarios
      .where('rol')
      .equals('ADMIN')
      .filter(u => u.activo)
      .toArray();

    const notificaciones = administradores.map(admin => ({

      usuario_id: admin.id,

      titulo,

      mensaje,

      leida: false,

      fecha_creacion: new Date().toISOString()

    }));

    if (notificaciones.length > 0) {

      await db.notificaciones.bulkAdd(
        notificaciones
      );

    }

  },

  // Obtener las notificaciones de un usuario
  async getNotificaciones(usuarioId) {

    const notificaciones = await db.notificaciones
      .where('usuario_id')
      .equals(Number(usuarioId))
      .toArray();

    return notificaciones.sort((a, b) =>

      b.fecha_creacion.localeCompare(
        a.fecha_creacion
      ) || b.id - a.id

    );

  },

  // Contar las notificaciones sin leer
  async contarNoLeidas(usuarioId) {

    return await db.notificaciones
      .where('usuario_id')
      .equals(Number(usuarioId))
      .filter(n => !n.leida)
      .count();

  },

  // Marcar una notificación como leída
  async marcarComoLeida(id, usuarioId) {

    return await db.transaction(
      'rw',
      db.notificaciones,
      async () => {

        const notificacion =
          await db.notificaciones.get(Number(id));

        if (!notificacion) {

          throw new Error(
            'La notificación no existe.'
          );

        }

        if (
          notificacion.usuario_id !== Number(usuarioId)
        ) {

          throw new Error(
            'No puedes modificar esta notificación.'
          );

        }

        await db.notificaciones.update(Number(id), {

          leida: true

        });

      }
    );

  },

  // Marcar todas las notificaciones como leídas
  async marcarTodasComoLeidas(usuarioId) {

    return await db.notificaciones
      .where('usuario_id')
      .equals(Number(usuarioId))
      .modify({

        leida: true

      });

  },

  // Eliminar una notificación
  async eliminarNotificacion(id, usuarioId) {

    return await db.transaction(
      'rw',
      db.notificaciones,
      async () => {

        const notificacion =
          await db.notificaciones.get(Number(id));

        if (!notificacion) {

          throw new Error(
            'La notificación no existe.'
          );

        }

        if (
          notificacion.usuario_id !== Number(usuarioId)
        ) {

          throw new Error(
            'No puedes eliminar esta notificación.'
          );

        }

        await db.notificaciones.delete(
          Number(id)
        );

      }
    );

  }

};
