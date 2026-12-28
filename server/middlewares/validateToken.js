import { verifySession } from "../libs/jwt.js";
import { pool } from "../db.js";

export const authRequired = async (req, res, next) => {
  let usuario;
  try {
    usuario = await verifySession(req.cookies.token);
  } catch {
    return res.status(401).json({ message: "Inicia sesión para continuar" });
  }
  try {
    const [result] = await pool.query(
      "SELECT id_usuario FROM usuarios WHERE id_usuario = ? AND estado = 1 AND session_version = ?",
      [usuario.id, usuario.version ?? 0],
    );
    if (!result.length) return res.sendStatus(401);
    if (usuario.readOnly && !["GET", "HEAD"].includes(req.method))
      return res.status(403).json({ message: "La cuenta de administración de la demostración es de solo lectura." });
    req.usuario = usuario;
  } catch {
    return res.status(503).json({ message: "Servicio no disponible. Inténtalo más tarde." });
  }
  next();
};
