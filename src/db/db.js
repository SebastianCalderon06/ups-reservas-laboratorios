import Dexie from 'dexie';
import bcrypt from 'bcryptjs';

export const db = new Dexie('UPS_ReservasLaboratoriosDB');

// Definición de las 7 tablas exigidas en la guía
db.version(1).stores({
  usuarios: '++id, nombre, correo, rol, activo',
  laboratorios: '++id, nombre, ubicacion, capacidad, estado',
  equipos: '++id, codigo, tipo, laboratorio_id, estado',
  horarios_bloqueos: '++id, laboratorio_id, tipo, dia_semana, fecha_especifica',
  reservas: '++id, usuario_id, laboratorio_id, equipo_id, tipo_reserva, fecha, estado',
  incidencias: '++id, equipo_id, reportado_por_id, prioridad, estado',
  notificaciones: '++id, usuario_id, leida, fecha_creacion'
});

// Función Seed: puebla la base de datos automáticamente si está vacía
export async function seedDatabase() {
  const countUsuarios = await db.usuarios.count();
  if (countUsuarios > 0) return; // Ya existen datos

  const salt = bcrypt.genSaltSync(10);
  const hash123456 = bcrypt.hashSync('123456', salt);

  // 1. Usuarios de prueba para cada rol (contraseña para todos: 123456)
  await db.usuarios.bulkAdd([
    { id: 1, nombre: 'Admin Sistemas', correo: 'admin@ups.edu.ec', password_hash: hash123456, rol: 'ADMIN', activo: true },
    { id: 2, nombre: 'Ing. Cristian Timbi', correo: 'ctimbi@ups.edu.ec', password_hash: hash123456, rol: 'DOCENTE', activo: true },
    { id: 3, nombre: 'Ing. María Pérez', correo: 'mperez@ups.edu.ec', password_hash: hash123456, rol: 'DOCENTE', activo: true },
    { id: 4, nombre: 'Sebastián Calderón', correo: 'scalderon@est.ups.edu.ec', password_hash: hash123456, rol: 'ESTUDIANTE', activo: true },
    { id: 5, nombre: 'Mateo Molina', correo: 'mmolina@est.ups.edu.ec', password_hash: hash123456, rol: 'ESTUDIANTE', activo: true }
  ]);

  // 2. Laboratorios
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

  // 3. Equipos asociados a los laboratorios
  await db.equipos.bulkAdd([
    { id: 1, codigo: 'RED-PC01', tipo: 'PC Escritorio Core i7', laboratorio_id: 1, estado: 'OPERATIVO' },
    { id: 2, codigo: 'RED-PC02', tipo: 'PC Escritorio Core i7', laboratorio_id: 1, estado: 'OPERATIVO' },
    { id: 3, codigo: 'RED-RTR01', tipo: 'Router Cisco 2911', laboratorio_id: 1, estado: 'OPERATIVO' },
    { id: 4, codigo: 'RED-SW01', tipo: 'Switch Cisco Catalyst', laboratorio_id: 1, estado: 'DANADO' },
    { id: 5, codigo: 'WEB-PC01', tipo: 'Workstation Ryzen 7', laboratorio_id: 2, estado: 'OPERATIVO' },
    { id: 6, codigo: 'WEB-PC02', tipo: 'Workstation Ryzen 7', laboratorio_id: 2, estado: 'OPERATIVO' },
    { id: 7, codigo: 'WEB-PC03', tipo: 'Workstation Ryzen 7', laboratorio_id: 2, estado: 'EN_REPARACION' },
    { id: 8, codigo: 'IA-GPU01', tipo: 'Servidor RTX 4090', laboratorio_id: 3, estado: 'OPERATIVO' }
  ]);

  // 4. Horarios de atención y bloqueos
  await db.horarios_bloqueos.bulkAdd([
    { id: 1, laboratorio_id: 1, tipo: 'FRANJA_ATENCION', dia_semana: 'LUNES_A_VIERNES', fecha_especifica: null, hora_inicio: '07:00', hora_fin: '21:00', motivo: 'Horario regular académico' },
    { id: 2, laboratorio_id: 2, tipo: 'FRANJA_ATENCION', dia_semana: 'LUNES_A_VIERNES', fecha_especifica: null, hora_inicio: '07:00', hora_fin: '21:00', motivo: 'Horario regular académico' },
    { id: 3, laboratorio_id: 1, tipo: 'BLOQUEO', dia_semana: 'MIERCOLES', fecha_especifica: null, hora_inicio: '10:00', hora_fin: '12:00', motivo: 'Clase fija: Redes II' },
    { id: 4, laboratorio_id: 2, tipo: 'BLOQUEO', dia_semana: 'VIERNES', fecha_especifica: null, hora_inicio: '14:00', hora_fin: '16:00', motivo: 'Mantenimiento preventivo semanal' }
  ]);

  // 5. Reservas iniciales de ejemplo
  const hoy = new Date().toISOString().split('T')[0];
  await db.reservas.bulkAdd([
    {
      id: 1,
      usuario_id: 2,
      laboratorio_id: 2,
      equipo_id: null,
      tipo_reserva: 'LABORATORIO_COMPLETO',
      fecha: hoy,
      hora_inicio: '08:00',
      hora_fin: '10:00',
      asignatura: 'Programación y Plataformas Web',
      motivo: 'Práctica de despliegue de aplicaciones React',
      estado: 'PENDIENTE',
      mensaje_admin: ''
    },
    {
      id: 2,
      usuario_id: 4,
      laboratorio_id: 1,
      equipo_id: 1,
      tipo_reserva: 'EQUIPO',
      fecha: hoy,
      hora_inicio: '14:00',
      hora_fin: '16:00',
      asignatura: 'Trabajo Autónomo',
      motivo: 'Simulación de topología RIP',
      estado: 'APROBADA',
      mensaje_admin: 'Confirmada automáticamente'
    }
  ]);

  // 6. Incidencia inicial
  await db.incidencias.bulkAdd([
    {
      id: 1,
      equipo_id: 4,
      reportado_por_id: 4,
      descripcion: 'El puerto serial 0/0/0 no levanta enlace físico.',
      prioridad: 'ALTA',
      estado: 'ABIERTA',
      fecha_reporte: hoy
    }
  ]);

  // 7. Notificación inicial
  await db.notificaciones.bulkAdd([
    {
      id: 1,
      usuario_id: 1,
      titulo: 'Nueva solicitud de laboratorio',
      mensaje: 'Ing. Cristian Timbi solicitó el Laboratorio de Desarrollo Web y Móvil.',
      leida: false,
      fecha_creacion: new Date().toISOString()
    }
  ]);
}