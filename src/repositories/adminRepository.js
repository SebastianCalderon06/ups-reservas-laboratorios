import bcrypt from 'bcryptjs';
import { db } from '../db/db';

export const adminRepository = {
  // --- CRUD LABORATORIOS ---
  async getLaboratorios() {
    return await db.laboratorios.toArray();
  },

  async saveLaboratorio(lab) {
    const data = {
      nombre: lab.nombre.trim(),
      ubicacion: lab.ubicacion.trim(),
      capacidad: Number(lab.capacidad),
      software_instalado: lab.software_instalado.trim(),
      foto_url: lab.foto_url?.trim() || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
      estado: lab.estado
    };
    if (lab.id) {
      await db.laboratorios.update(lab.id, data);
    } else {
      await db.laboratorios.add(data);
    }
  },

  async deleteLaboratorio(id) {
    await db.equipos.where('laboratorio_id').equals(id).delete();
    await db.laboratorios.delete(id);
  },

  // --- CRUD EQUIPOS ---
  async getEquiposConLab() {
    const equipos = await db.equipos.toArray();
    const labs = await db.laboratorios.toArray();
    const labMap = Object.fromEntries(labs.map(l => [l.id, l.nombre]));

    return equipos.map(eq => ({
      ...eq,
      laboratorio_nombre: labMap[eq.laboratorio_id] || 'Sin asignar'
    }));
  },

  async saveEquipo(equipo) {
    const data = {
      codigo: equipo.codigo.trim().toUpperCase(),
      tipo: equipo.tipo.trim(),
      laboratorio_id: Number(equipo.laboratorio_id),
      estado: equipo.estado
    };
    if (equipo.id) {
      await db.equipos.update(equipo.id, data);
    } else {
      await db.equipos.add(data);
    }
  },

  async deleteEquipo(id) {
    await db.equipos.delete(id);
  },

  // --- CRUD USUARIOS ---
  async getUsuarios() {
    return await db.usuarios.toArray();
  },

  async saveUsuario(usuario) {
    const data = {
      nombre: usuario.nombre.trim(),
      correo: usuario.correo.trim().toLowerCase(),
      rol: usuario.rol,
      activo: Boolean(usuario.activo)
    };

    if (usuario.password && usuario.password.trim() !== '') {
      const salt = bcrypt.genSaltSync(10);
      data.password_hash = bcrypt.hashSync(usuario.password.trim(), salt);
    }

    if (usuario.id) {
      await db.usuarios.update(usuario.id, data);
    } else {
      if (!data.password_hash) {
        throw new Error('Debes asignar una contraseña para el nuevo usuario.');
      }
      await db.usuarios.add(data);
    }
  },

  async deleteUsuario(id) {
    if (id === 1) throw new Error('No se puede eliminar al administrador principal.');
    await db.usuarios.delete(id);
  }
};