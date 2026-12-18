import { pool } from "../db.js";
import bcrypt from "bcryptjs";
import createAccessToken from "../libs/jwt.js";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";

// La cookie no es accesible desde JavaScript (httpOnly), lo que limita el
// robo del token por XSS. SameSite=lax reduce el riesgo de CSRF y Secure se
// activa cuando la app corre con HTTPS en producción.
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 24 * 60 * 60 * 1000,
};

export const login = async (req, res) => {
  try {
    const { correo, contrasena } = req.body;
    const [result] = await pool.query(
      "SELECT * FROM usuarios WHERE correo= ?",
      [correo]
    );
    if (result.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    const usuario = result[0];
    const isMatch = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!isMatch)
      return res.status(400).json({ message: "Incorrect password" });
    const token = await createAccessToken({
      id: usuario.id_usuario,
    });
    const [registro] = await pool.query(
      "SELECT creadaEn, actualizadoEn FROM usuarios WHERE correo = ?",
      [correo]
    );

    res.cookie("token", token, cookieOptions);
    res.json({
      id: usuario.id_usuario,
      nombre: usuario.nombre,
      id_rol: usuario.id_rol,
      correo: usuario.correo,
      creadaEn: registro[0].creadaEn,
      actualizadoEn: registro[0].actualizadoEn,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const register = async (req, res) => {
  try {
    const { nombre, correo, contrasena } = req.body;

    // El rol no lo elige el usuario: toda cuenta nueva es de cliente.
    const [rolCliente] = await pool.query(
      "SELECT id_rol FROM roles WHERE rol = 'Cliente'"
    );
    if (rolCliente.length === 0) {
      return res.status(500).json({ message: "Rol Cliente no configurado" });
    }
    const id_rol = rolCliente[0].id_rol;

    const [email] = await pool.query("SELECT * FROM usuarios WHERE correo= ?", [
      correo,
    ]);
    if (email.length > 0) {
      return res.status(404).json(["El correo ya está en uso"]);
    }

    const hashContrasena = await bcrypt.hash(contrasena, 10);
    const [result] = await pool.query(
      "INSERT INTO usuarios(nombre, id_rol, correo, contrasena) VALUES (?, ?, ?, ?)",
      [nombre, id_rol, correo, hashContrasena]
    );
    const [registro] = await pool.query(
      "SELECT creadaEn, actualizadoEn FROM usuarios WHERE id_usuario = ?",
      [result.insertId]
    );

    const token = await createAccessToken({ id: result.insertId });
    res.cookie("token", token, cookieOptions);
    res.json({
      id: result.insertId,
      nombre,
      id_rol,
      correo,
      creadaEn: registro[0].creadaEn,
      actualizadoEn: registro[0].actualizadoEn,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const logout = (req, res) => {
  const { maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie("token", clearOptions);
  return res.sendStatus(200);
};

export const profile = async (req, res) => {
  const { id } = req.usuario;

  try {
    const [result] = await pool.query(
      "SELECT * FROM usuarios WHERE id_usuario = ?",
      [id]
    );

    if (result.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    const [registro] = await pool.query(
      "SELECT creadaEn, actualizadoEn FROM usuarios WHERE id_usuario = ?",
      [id]
    );

    const usuario = result[0];
    res.json({
      id: usuario.id_usuario,
      nombre: usuario.nombre,
      id_rol: usuario.id_rol,
      correo: usuario.correo,
      creadaEn: registro[0].creadaEn,
      actualizadoEn: registro[0].actualizadoEn,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const verifyToken = async (req, res) => {
  const { token } = req.cookies;

  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const user = jwt.verify(token, JWT_SECRET);

    const [result] = await pool.query(
      "SELECT * FROM usuarios WHERE id_usuario = ?",
      [user.id]
    );

    if (result.length === 0) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const usuario = result[0];
    res.json({
      id: usuario.id_usuario,
      nombre: usuario.nombre,
      id_rol: usuario.id_rol,
      correo: usuario.correo,
    });
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};
