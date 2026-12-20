import { verifySession } from "../libs/jwt.js";
import { pool } from "../db.js";

export const authRequired = async (req, res, next) => {
  try {
    const usuario = await verifySession(req.cookies.token);
    const [result] = await pool.query(
      "SELECT id_usuario FROM usuarios WHERE id_usuario = ? AND estado = 1 AND session_version = ?",
      [usuario.id, usuario.version ?? 0],
    );
    if (!result.length) return res.sendStatus(401);
    req.usuario = usuario;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Inicia sesión para continuar" });
  }
};
