import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { logout, profile, renewSession } from "./auth.controllers.js";

export const updateCuenta = async (req, res) => {
  const { nombre, correo, actual, contrasena } = req.body;
  const id = req.usuario.id;
  try {
    if (nombre) {
      await pool.query("UPDATE usuarios SET nombre = ? WHERE id_usuario = ?", [nombre, id]);
    } else {
      const [[usuario]] = await pool.query("SELECT contrasena FROM usuarios WHERE id_usuario = ?", [id]);
      if (!(await bcrypt.compare(actual, usuario.contrasena)))
        return res.status(400).json({ message: "Contraseña actual incorrecta" });

      if (correo) {
        await pool.query("UPDATE usuarios SET correo = ? WHERE id_usuario = ?", [correo, id]);
      } else {
        const hash = await bcrypt.hash(contrasena, 10);
        const [changed] = await pool.query(
          "UPDATE usuarios SET contrasena = ?, session_version = session_version + 1 WHERE id_usuario = ? AND session_version = ?",
          [hash, id, req.usuario.version ?? 0],
        );
        if (!changed.affectedRows) return res.sendStatus(401);
        await renewSession(res, id, (req.usuario.version ?? 0) + 1);
      }
    }
    return profile(req, res);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "El correo ya está en uso" });
    return res.status(500).json({ message: "No se pudo actualizar tu cuenta" });
  }
};

export const deleteCuenta = async (req, res) => {
  let conexion;
  const id = req.usuario.id;
  try {
    conexion = await pool.getConnection();
    await conexion.beginTransaction();
    const [[usuario]] = await conexion.query(
      `SELECT u.contrasena, r.rol FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol
       WHERE u.id_usuario = ? FOR UPDATE`,
      [id],
    );
    if (usuario.rol !== "Cliente" || !(await bcrypt.compare(req.body.actual, usuario.contrasena))) {
      await conexion.rollback();
      return res.status(403).json({ message: "Comprueba la contraseña de tu cuenta de cliente" });
    }
    await conexion.query("DELETE FROM carrito WHERE id_usuario = ?", [id]);
    await conexion.query("DELETE FROM wishlist WHERE id_usuario = ?", [id]);
    await conexion.query(
      "UPDATE usuarios SET estado = 0, nombre = 'Cuenta eliminada', correo = ?, contrasena = '' WHERE id_usuario = ?",
      [`baja-${randomUUID()}@cuenta.invalid`, id],
    );
    await conexion.commit();
    return logout(req, res);
  } catch (error) {
    if (conexion) await conexion.rollback();
    return res.status(500).json({ message: "No se pudo cerrar tu cuenta" });
  } finally {
    conexion?.release();
  }
};
