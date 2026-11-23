import bcrypt from 'bcryptjs';
import { db } from '../db/db';

export const authRepository = {
  async login(correo, password) {
    const usuario = await db.usuarios
      .where('correo')
      .equalsIgnoreCase(correo.trim())
      .first();

    if (!usuario) {
      throw new Error('Usuario no encontrado.');
    }

    if (!usuario.activo) {
      throw new Error('Tu cuenta se encuentra inactiva. Contacta al administrador.');
    }

    const passwordValida = bcrypt.compareSync(password, usuario.password_hash);
    if (!passwordValida) {
      throw new Error('Contraseña incorrecta.');
    }

    // Retornamos el usuario sin exponer el hash en la sesión
    const { password_hash, ...usuarioSeguro } = usuario;
    return usuarioSeguro;
  }
};