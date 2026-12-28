import { pool } from "../db.js";
import { demo } from "../demo/mode.js";
import bcrypt from "bcryptjs";

export const getUsuarios = async (req, res) => {
  try {
    const [result] = await pool.query(
      "SELECT usuarios.id_usuario, usuarios.id_rol, usuarios.nombre, usuarios.correo, usuarios.creadaEn, usuarios.actualizadoEn, roles.rol FROM usuarios INNER JOIN roles ON usuarios.id_rol = roles.id_rol WHERE usuarios.estado = 1 ORDER BY usuarios.creadaEn ASC" +
        (demo ? " LIMIT 100" : ""),
    );
    res.json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getUsuario = async (req, res) => {
  try {
    const [result] = await pool.query(
      "SELECT usuarios.id_usuario, usuarios.id_rol, usuarios.nombre, usuarios.correo, usuarios.creadaEn, usuarios.actualizadoEn, roles.rol FROM usuarios INNER JOIN roles ON usuarios.id_rol = roles.id_rol WHERE usuarios.id_usuario = ?",
      [req.params.id],
    );
    if (result.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json(result[0]);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createUsuario = async (req, res) => {
  try {
    const { nombre, id_rol, correo, contrasena } = req.body;

    const hashContrasena = await bcrypt.hash(contrasena, 10);
    const [result] = await pool.query(
      "INSERT INTO usuarios(nombre, id_rol, correo, contrasena) VALUES (?, ?, ?, ?)",
      [nombre, id_rol, correo, hashContrasena],
    );

    res.json({
      id: result.insertId,
      nombre,
      id_rol,
      correo,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteUsuario = async (req, res) => {
  if (Number(req.params.id) === req.usuario.id) return res.sendStatus(409);
  try {
    const [result] = await pool.query("DELETE FROM usuarios WHERE id_usuario = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Usuario no encontrado" });

    return res.sendStatus(204);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

export const updateUsuario = async (req, res) => {
  try {
    // Solo se actualizan estos campos; la contraseña solo si se escribe una nueva.
    const { id_rol, nombre, correo, contrasena } = req.body;
    const cambios = Object.fromEntries(
      Object.entries({ id_rol, nombre, correo }).filter(([, v]) => v !== undefined),
    );
    if (contrasena) {
      cambios.contrasena = await bcrypt.hash(contrasena, 10);
    }

    const [result] = await pool.query(
      "UPDATE usuarios SET ?" +
        (contrasena ? ", session_version = session_version + 1" : "") +
        " WHERE id_usuario = ?",
      [cambios, req.params.id],
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "Usuario no encontrado" });

    res.json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
