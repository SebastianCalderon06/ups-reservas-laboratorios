
import Dexie from 'dexie';
import bcrypt from 'bcryptjs';

export const db = new Dexie('UPS_ReservasLaboratoriosDB');

// Definicion de las siete tablas
db.version(1).stores({
  usuarios: '++id, nombre, correo, rol, activo',
  laboratorios: '++id, nombre, ubicacion, capacidad, estado',
  equipos: '++id, codigo, tipo, laboratorio_id, estado',
  horarios_bloqueos: '++id, laboratorio_id, tipo, dia_semana, fecha_especifica',
  reservas: '++id, usuario_id, laboratorio_id, equipo_id, tipo_reserva, fecha, estado',
  incidencias: '++id, equipo_id, reportado_por_id, prioridad, estado',
  notificaciones: '++id, usuario_id, leida, fecha_creacion'
});

// Obtener una fecha en formato local
function formatoFecha(fecha) {

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;

}

// Obtener fechas relativas a hoy
function fechaRelativa(dias) {

  const fecha = new Date();

  fecha.setDate(fecha.getDate() + dias);

  return formatoFecha(fecha);

}

// Obtener dias laborables futuros o pasados
function diaLaborable(dias) {

  const fecha = new Date();

  const direccion = dias >= 0 ? 1 : -1;

  let restantes = Math.abs(dias);

  while (restantes > 0) {

    fecha.setDate(fecha.getDate() + direccion);

    const dia = fecha.getDay();

    if (dia !== 0 && dia !== 6) {

      restantes--;

    }

  }

  return formatoFecha(fecha);

}

// Crear un registro de reserva
function crearReserva(
  id,
  usuario,
  laboratorio,
  equipo,
  tipo,
  fecha,
  inicio,
  fin,
  asignatura,
  motivo,
  estado,
  mensaje = ''
) {

  return {

    id,

    usuario_id: usuario,

    laboratorio_id: laboratorio,

    equipo_id: equipo,

    tipo_reserva: tipo,

    fecha,

    hora_inicio: inicio,

    hora_fin: fin,

    asignatura,

    motivo,

    estado,

    mensaje_admin: mensaje,

    fecha_creacion: `${fechaRelativa(-20)}T08:00:00`,

    ...(estado === 'FINALIZADA'
      ? { fecha_finalizacion: `${fecha}T${fin}:00` }
      : {})

  };

}

// Crear una notificacion de demostracion
function crearNotificacion(
  usuario,
  titulo,
  mensaje,
  leida = false
) {

  return {

    usuario_id: usuario,

    titulo,

    mensaje,

    leida,

    fecha_creacion: new Date().toISOString()

  };

}

// Inicializar la base de datos
export async function seedDatabase() {

  const hash123456 = bcrypt.hashSync('123456', 10);

  return await db.transaction(

    'rw',

    db.tables,

    async () => {

      const countUsuarios = await db.usuarios.count();

      if (countUsuarios > 0) return;

      // 1. USUARIOS

      await db.usuarios.bulkAdd([

        {
          id: 1,
          nombre: 'Admin Sistemas',
          correo: 'admin@ups.edu.ec',
          password_hash: hash123456,
          rol: 'ADMIN',
          activo: true
        },

        {
          id: 2,
          nombre: 'Ing. Cristian Timbi',
          correo: 'ctimbi@ups.edu.ec',
          password_hash: hash123456,
          rol: 'DOCENTE',
          activo: true
        },

        {
          id: 3,
          nombre: 'Ing. María Pérez',
          correo: 'mperez@ups.edu.ec',
          password_hash: hash123456,
          rol: 'DOCENTE',
          activo: true
        },

        {
          id: 4,
          nombre: 'Sebastián Calderón',
          correo: 'scalderon@est.ups.edu.ec',
          password_hash: hash123456,
          rol: 'ESTUDIANTE',
          activo: true
        },

        {
          id: 5,
          nombre: 'Mateo Molina',
          correo: 'mmolina@est.ups.edu.ec',
          password_hash: hash123456,
          rol: 'ESTUDIANTE',
          activo: true
        }

      ]);

      // 2. LABORATORIOS

      await db.laboratorios.bulkAdd([

        {
          id: 1,
          nombre: 'Laboratorio de Redes y Telemática',
          ubicacion: 'Bloque A - Piso 2',
          capacidad: 20,
          software_instalado: 'Cisco Packet Tracer, Wireshark, Ubuntu Server, Putty',
          foto_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
          estado: 'DISPONIBLE'
        },

        {
          id: 2,
          nombre: 'Laboratorio de Desarrollo Web y Móvil',
          ubicacion: 'Bloque B - Piso 1',
          capacidad: 25,
          software_instalado: 'VS Code, Node.js, Docker, Android Studio, PostgreSQL',
          foto_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
          estado: 'DISPONIBLE'
        },

        {
          id: 3,
          nombre: 'Laboratorio de Inteligencia Artificial',
          ubicacion: 'Bloque B - Piso 3',
          capacidad: 15,
          software_instalado: 'Python, Jupyter, TensorFlow, PyTorch, CUDA',
          foto_url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
          estado: 'MANTENIMIENTO'
        }

      ]);

      // 3. EQUIPOS

      await db.equipos.bulkAdd([

        {
          id: 1,
          codigo: 'RED-PC01',
          tipo: 'PC Escritorio Core i7',
          laboratorio_id: 1,
          estado: 'OPERATIVO'
        },

        {
          id: 2,
          codigo: 'RED-PC02',
          tipo: 'PC Escritorio Core i7',
          laboratorio_id: 1,
          estado: 'OPERATIVO'
        },

        {
          id: 3,
          codigo: 'RED-RTR01',
          tipo: 'Router Cisco 2911',
          laboratorio_id: 1,
          estado: 'OPERATIVO'
        },

        {
          id: 4,
          codigo: 'RED-SW01',
          tipo: 'Switch Cisco Catalyst',
          laboratorio_id: 1,
          estado: 'DANADO'
        },

        {
          id: 5,
          codigo: 'WEB-PC01',
          tipo: 'Workstation Ryzen 7',
          laboratorio_id: 2,
          estado: 'OPERATIVO'
        },

        {
          id: 6,
          codigo: 'WEB-PC02',
          tipo: 'Workstation Ryzen 7',
          laboratorio_id: 2,
          estado: 'OPERATIVO'
        },

        {
          id: 7,
          codigo: 'WEB-PC03',
          tipo: 'Workstation Ryzen 7',
          laboratorio_id: 2,
          estado: 'EN_REPARACION'
        },

        {
          id: 8,
          codigo: 'IA-GPU01',
          tipo: 'Servidor RTX 4090',
          laboratorio_id: 3,
          estado: 'OPERATIVO'
        },

        {
          id: 9,
          codigo: 'RED-PC03',
          tipo: 'PC Escritorio Core i5',
          laboratorio_id: 1,
          estado: 'OPERATIVO'
        },

        {
          id: 10,
          codigo: 'WEB-PC04',
          tipo: 'Workstation Ryzen 5',
          laboratorio_id: 2,
          estado: 'DANADO'
        },

        {
          id: 11,
          codigo: 'IA-PC01',
          tipo: 'Workstation Core i9',
          laboratorio_id: 3,
          estado: 'EN_REPARACION'
        },

        {
          id: 12,
          codigo: 'IA-PC02',
          tipo: 'Workstation Core i9',
          laboratorio_id: 3,
          estado: 'OPERATIVO'
        }

      ]);

      // 4. HORARIOS Y BLOQUEOS

      await db.horarios_bloqueos.bulkAdd([

        {
          id: 1,
          laboratorio_id: 1,
          tipo: 'FRANJA_ATENCION',
          dia_semana: 'LUNES_A_VIERNES',
          fecha_especifica: null,
          hora_inicio: '07:00',
          hora_fin: '21:00',
          motivo: 'Horario regular académico'
        },

        {
          id: 2,
          laboratorio_id: 2,
          tipo: 'FRANJA_ATENCION',
          dia_semana: 'LUNES_A_VIERNES',
          fecha_especifica: null,
          hora_inicio: '07:00',
          hora_fin: '21:00',
          motivo: 'Horario regular académico'
        },

        {
          id: 3,
          laboratorio_id: 1,
          tipo: 'BLOQUEO',
          dia_semana: 'MIERCOLES',
          fecha_especifica: null,
          hora_inicio: '10:00',
          hora_fin: '12:00',
          motivo: 'Clase fija: Redes II'
        },

        {
          id: 4,
          laboratorio_id: 2,
          tipo: 'BLOQUEO',
          dia_semana: 'VIERNES',
          fecha_especifica: null,
          hora_inicio: '14:00',
          hora_fin: '16:00',
          motivo: 'Mantenimiento preventivo semanal'
        },

        {
          id: 5,
          laboratorio_id: 3,
          tipo: 'FRANJA_ATENCION',
          dia_semana: 'LUNES_A_VIERNES',
          fecha_especifica: null,
          hora_inicio: '08:00',
          hora_fin: '18:00',
          motivo: 'Horario académico'
        },

        {
          id: 6,
          laboratorio_id: 1,
          tipo: 'FRANJA_ATENCION',
          dia_semana: 'SABADO',
          fecha_especifica: null,
          hora_inicio: '08:00',
          hora_fin: '12:00',
          motivo: 'Prácticas de fin de semana'
        },

        {
          id: 7,
          laboratorio_id: 2,
          tipo: 'FRANJA_ATENCION',
          dia_semana: 'SABADO',
          fecha_especifica: null,
          hora_inicio: '08:00',
          hora_fin: '12:00',
          motivo: 'Trabajo autónomo'
        },

        {
          id: 8,
          laboratorio_id: 3,
          tipo: 'FRANJA_ATENCION',
          dia_semana: 'SABADO',
          fecha_especifica: null,
          hora_inicio: '08:00',
          hora_fin: '12:00',
          motivo: 'Horario especial'
        },

        {
          id: 9,
          laboratorio_id: 1,
          tipo: 'BLOQUEO',
          dia_semana: null,
          fecha_especifica: diaLaborable(2),
          hora_inicio: '16:00',
          hora_fin: '18:00',
          motivo: 'Actualización de equipos'
        }

      ]);

      // 5. RESERVAS DE DEMOSTRACION

      await db.reservas.bulkAdd([

        // PENDIENTES

        crearReserva(
          1, 2, 2, null,
          'LABORATORIO_COMPLETO',
          diaLaborable(1),
          '08:00', '10:00',
          'Programación Web',
          'Práctica de aplicaciones React',
          'PENDIENTE'
        ),

        crearReserva(
          2, 3, 1, null,
          'LABORATORIO_COMPLETO',
          diaLaborable(2),
          '08:00', '10:00',
          'Redes de Computadoras',
          'Configuración de protocolos de enrutamiento',
          'PENDIENTE'
        ),

        crearReserva(
          3, 2, 2, null,
          'LABORATORIO_COMPLETO',
          diaLaborable(3),
          '16:00', '18:00',
          'Programación Web',
          'Despliegue de aplicaciones',
          'PENDIENTE'
        ),

        // APROBADAS

        crearReserva(
          4, 3, 1, null,
          'LABORATORIO_COMPLETO',
          diaLaborable(1),
          '14:00', '16:00',
          'Redes de Computadoras',
          'Práctica de configuración de VLAN',
          'APROBADA',
          'Solicitud aprobada por el administrador'
        ),

        crearReserva(
          5, 4, 1, 1,
          'EQUIPO',
          diaLaborable(1),
          '08:00', '10:00',
          'Redes de Computadoras',
          'Simulación de topología OSPF',
          'APROBADA',
          'Confirmada automáticamente'
        ),

        crearReserva(
          6, 5, 2, 5,
          'EQUIPO',
          diaLaborable(2),
          '12:00', '14:00',
          'Programación Web',
          'Desarrollo de un proyecto Angular',
          'APROBADA',
          'Confirmada automáticamente'
        ),

        crearReserva(
          7, 4, 2, null,
          'PUESTO',
          diaLaborable(3),
          '08:00', '10:00',
          'Trabajo Autónomo',
          'Desarrollo de una aplicación web',
          'APROBADA',
          'Confirmada automáticamente'
        ),

        // RECHAZADAS

        crearReserva(
          8, 2, 1, null,
          'LABORATORIO_COMPLETO',
          diaLaborable(-2),
          '14:00', '16:00',
          'Redes de Computadoras',
          'Práctica de laboratorio',
          'RECHAZADA',
          'El laboratorio no estaba disponible'
        ),

        crearReserva(
          9, 3, 3, null,
          'LABORATORIO_COMPLETO',
          diaLaborable(-3),
          '08:00', '10:00',
          'Inteligencia Artificial',
          'Práctica de entrenamiento de modelos',
          'RECHAZADA',
          'Laboratorio en mantenimiento'
        ),

        // CANCELADAS

        crearReserva(
          10, 4, 1, 2,
          'EQUIPO',
          diaLaborable(2),
          '12:00', '14:00',
          'Redes de Computadoras',
          'Práctica individual',
          'CANCELADA'
        ),

        crearReserva(
          11, 5, 2, null,
          'PUESTO',
          diaLaborable(3),
          '12:00', '14:00',
          'Programación Web',
          'Trabajo de investigación',
          'CANCELADA'
        ),

        // FINALIZADAS

        crearReserva(
          12, 2, 2, null,
          'LABORATORIO_COMPLETO',
          diaLaborable(-1),
          '08:00', '10:00',
          'Programación Web',
          'Práctica de React',
          'FINALIZADA',
          'Solicitud aprobada'
        ),

        crearReserva(
          13, 4, 1, 1,
          'EQUIPO',
          diaLaborable(-2),
          '08:00', '10:00',
          'Redes de Computadoras',
          'Configuración de rutas estáticas',
          'FINALIZADA',
          'Confirmada automáticamente'
        ),

        crearReserva(
          14, 5, 2, 6,
          'EQUIPO',
          diaLaborable(-3),
          '08:00', '10:00',
          'Programación Web',
          'Práctica de JavaScript',
          'FINALIZADA',
          'Confirmada automáticamente'
        )

      ]);

      // 6. INCIDENCIAS

      await db.incidencias.bulkAdd([

        {
          id: 1,
          equipo_id: 4,
          reportado_por_id: 4,
          descripcion: 'El switch presenta problemas de conectividad.',
          prioridad: 'ALTA',
          estado: 'ABIERTA',
          fecha_reporte: fechaRelativa(0),
          observacion_admin: ''
        },

        {
          id: 2,
          equipo_id: 10,
          reportado_por_id: 5,
          descripcion: 'El computador no enciende.',
          prioridad: 'ALTA',
          estado: 'ABIERTA',
          fecha_reporte: fechaRelativa(0),
          observacion_admin: ''
        },

        {
          id: 3,
          equipo_id: 7,
          reportado_por_id: 2,
          descripcion: 'El computador se reinicia constantemente.',
          prioridad: 'MEDIA',
          estado: 'EN_PROCESO',
          fecha_reporte: fechaRelativa(-1),
          observacion_admin: 'Se está revisando la fuente de alimentación.'
        },

        {
          id: 4,
          equipo_id: 11,
          reportado_por_id: 3,
          descripcion: 'Problemas de funcionamiento de la tarjeta gráfica.',
          prioridad: 'ALTA',
          estado: 'EN_PROCESO',
          fecha_reporte: fechaRelativa(-2),
          observacion_admin: 'Equipo enviado a revisión técnica.'
        },

        {
          id: 5,
          equipo_id: 1,
          reportado_por_id: 4,
          descripcion: 'El teclado no responde correctamente.',
          prioridad: 'BAJA',
          estado: 'RESUELTA',
          fecha_reporte: fechaRelativa(-3),
          observacion_admin: 'Se reemplazó el teclado.'
        },

        {
          id: 6,
          equipo_id: 6,
          reportado_por_id: 5,
          descripcion: 'Problemas con la conexión a Internet.',
          prioridad: 'MEDIA',
          estado: 'RESUELTA',
          fecha_reporte: fechaRelativa(-4),
          observacion_admin: 'Se corrigió la configuración de red.'
        }

      ]);

      // 7. NOTIFICACIONES

      await db.notificaciones.bulkAdd([

        crearNotificacion(
          1,
          'Nueva solicitud de reserva',
          'Cristian Timbi solicitó el Laboratorio de Desarrollo Web y Móvil.'
        ),

        crearNotificacion(
          1,
          'Nueva solicitud de reserva',
          'María Pérez solicitó el Laboratorio de Redes y Telemática.'
        ),

        crearNotificacion(
          1,
          'Nueva solicitud de reserva',
          'Cristian Timbi solicitó una práctica de despliegue.'
        ),

        crearNotificacion(
          1,
          'Nueva incidencia',
          'Se reportó un problema en el equipo RED-SW01.'
        ),

        crearNotificacion(
          1,
          'Nueva incidencia',
          'Se reportó un daño en el equipo WEB-PC04.'
        ),

        crearNotificacion(
          2,
          'Reserva rechazada',
          'Tu solicitud del laboratorio de Redes fue rechazada.'
        ),

        crearNotificacion(
          2,
          'Incidencia actualizada',
          'El equipo WEB-PC03 está en reparación.'
        ),

        crearNotificacion(
          2,
          'Reserva aprobada',
          'Tu práctica de React fue aprobada.',
          true
        ),

        crearNotificacion(
          3,
          'Reserva aprobada',
          'Tu práctica de configuración de VLAN fue aprobada.'
        ),

        crearNotificacion(
          3,
          'Incidencia actualizada',
          'El equipo IA-PC01 está en reparación.'
        ),

        crearNotificacion(
          4,
          'Reserva confirmada',
          'Tu reserva del equipo RED-PC01 fue confirmada.'
        ),

        crearNotificacion(
          4,
          'Incidencia actualizada',
          'El teclado del equipo RED-PC01 fue reemplazado.'
        ),

        crearNotificacion(
          4,
          'Reserva confirmada',
          'Tu reserva de puesto fue confirmada.',
          true
        ),

        crearNotificacion(
          5,
          'Reserva confirmada',
          'Tu reserva del equipo WEB-PC01 fue confirmada.'
        ),

        crearNotificacion(
          5,
          'Incidencia actualizada',
          'El problema de conexión del equipo WEB-PC02 fue resuelto.',
          true
        )

      ]);

    }

  );

}
