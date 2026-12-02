import { notificacionRepository } from './notificacionRepository';

import { db } from '../db/db';

// Obtener fecha local
function fechaActual() {
  const fecha = new Date();

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}

export const incidenciaRepository = {

  // Obtener laboratorios
  async getLaboratorios() {

    return await db.laboratorios.toArray();

  },

  // Obtener equipos de un laboratorio
  async getEquiposPorLaboratorio(laboratorioId) {

    return await db.equipos
      .where('laboratorio_id')
      .equals(Number(laboratorioId))
      .toArray();

  },

  // Obtener todas las incidencias
  async getIncidencias() {

    const [incidencias, equipos, usuarios, laboratorios] =
      await Promise.all([
        db.incidencias.toArray(),
        db.equipos.toArray(),
        db.usuarios.toArray(),
        db.laboratorios.toArray()
      ]);

    return incidencias.map(incidencia => {

      const equipo = equipos.find(
        e => e.id === incidencia.equipo_id
      );

      const usuario = usuarios.find(
        u => u.id === incidencia.reportado_por_id
      );

      const laboratorio = laboratorios.find(
        l => l.id === equipo?.laboratorio_id
      );

      return {

        ...incidencia,

        equipo_codigo:
          equipo?.codigo || 'Equipo eliminado',

        equipo_tipo:
          equipo?.tipo || 'Sin información',

        equipo_estado:
          equipo?.estado || 'DESCONOCIDO',

        usuario_nombre:
          usuario?.nombre || 'Usuario eliminado',

        laboratorio_nombre:
          laboratorio?.nombre || 'Sin laboratorio'

      };

    }).sort((a, b) =>

      b.fecha_reporte.localeCompare(a.fecha_reporte) ||
      b.id - a.id

    );

  },

  // Obtener incidencias de un usuario
  async getIncidenciasPorUsuario(usuarioId) {

    const incidencias = await this.getIncidencias();

    return incidencias.filter(
      i => i.reportado_por_id === Number(usuarioId)
    );

  },

  // Reportar una nueva incidencia
  async crearIncidencia(formulario, usuarioId) {

    return await db.transaction(
      'rw',
      [
        db.incidencias,
        db.equipos,
        db.usuarios, db.notificaciones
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
            'Este usuario no puede reportar incidencias.'
          );

        }

        const equipoId = Number(formulario.equipo_id);

        const equipo = await db.equipos.get(equipoId);

        if (!equipo) {

          throw new Error('Debes seleccionar un equipo válido.');

        }

        const descripcion =
          (formulario.descripcion || '').trim();

        if (!descripcion) {

          throw new Error(
            'Debes describir el problema del equipo.'
          );

        }

        const prioridades = [
          'BAJA',
          'MEDIA',
          'ALTA'
        ];

        if (!prioridades.includes(formulario.prioridad)) {

          throw new Error('La prioridad no es válida.');

        }

        const incidencia = {

          equipo_id: equipoId,

          reportado_por_id: Number(usuarioId),

          descripcion,

          prioridad: formulario.prioridad,

          estado: 'ABIERTA',

          fecha_reporte: fechaActual(),

          observacion_admin: ''

        };

        const id = await db.incidencias.add(incidencia);

        // Impedir nuevas reservas del equipo dañado
        if (equipo.estado === 'OPERATIVO') {

          await db.equipos.update(equipoId, {

            estado: 'DANADO'

          });

        }

        
        await notificacionRepository.notificarAdministradores(
          'Nueva incidencia',
          `${usuario.nombre} reportó un problema en el equipo ${equipo.codigo}. Prioridad: ${formulario.prioridad}.`
        );

        return id;


      }
    );

  },

  // Actualizar una incidencia desde el administrador
  async actualizarIncidencia(
    incidenciaId,
    estado,
    observacion,
    adminId
  ) {

    return await db.transaction(
      'rw',
      [
        db.incidencias,
        db.equipos,
        db.usuarios, db.notificaciones
      ],
      async () => {

        const admin = await db.usuarios.get(
          Number(adminId)
        );

        if (
          !admin ||
          !admin.activo ||
          admin.rol !== 'ADMIN'
        ) {

          throw new Error(
            'Solo el administrador puede gestionar incidencias.'
          );

        }

        const incidencia = await db.incidencias.get(
          Number(incidenciaId)
        );

        if (!incidencia) {

          throw new Error('La incidencia no existe.');

        }

        const estadosValidos = [
          'ABIERTA',
          'EN_PROCESO',
          'RESUELTA'
        ];

        if (!estadosValidos.includes(estado)) {

          throw new Error('El estado no es válido.');

        }

        const equipo = await db.equipos.get(
          incidencia.equipo_id
        );

        if (!equipo) {

          throw new Error(
            'El equipo asociado ya no existe.'
          );

        }

        await db.incidencias.update(incidencia.id, {

          estado,

          observacion_admin:
            (observacion || '').trim(),

          fecha_actualizacion:
            new Date().toISOString()

        });

        // Consultar otras incidencias del mismo equipo
        const incidenciasEquipo = await db.incidencias
          .where('equipo_id')
          .equals(incidencia.equipo_id)
          .toArray();

        let estadoEquipo = 'OPERATIVO';

        // Si existe una reparación en proceso
        if (
          incidenciasEquipo.some(
            i => i.estado === 'EN_PROCESO'
          )
        ) {

          estadoEquipo = 'EN_REPARACION';

        } else if (
          incidenciasEquipo.some(
            i => i.estado !== 'RESUELTA'
          )
        ) {

          estadoEquipo = 'DANADO';

        }

        // Actualizar el estado del equipo
        await db.equipos.update(incidencia.equipo_id, {

          estado: estadoEquipo

        });

        if (
          incidencia.estado !== estado ||
          (incidencia.observacion_admin || '') !==
            (observacion || '').trim()
        ) {

          await notificacionRepository.crearNotificacion(
            incidencia.reportado_por_id,
            'Incidencia actualizada',
            `Tu incidencia del equipo ${equipo.codigo} ahora está ${estado}. Observación: ${observacion || 'Sin observaciones'}.`
          );

        }


      }
    );

  }

};
