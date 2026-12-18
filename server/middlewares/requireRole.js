import { pool } from "../db.js";

// Se usa después de authRequired. El rol se lee de la base de datos en cada
// petición, así que un cambio de rol se aplica de inmediato aunque el token
// siga vigente.
export const requireRole = (rolPermitido) => async (req, res, next) => {
  try {
    const [result] = await pool.query(
      `SELECT r.rol FROM usuarios u
       JOIN roles r ON r.id_rol = u.id_rol
       WHERE u.id_usuario = ?`,
      [req.usuario.id]
    );
    if (result.length === 0) {
      return res.status(401).json({ message: "Usuario no encontrado" });
    }
    if (result[0].rol !== rolPermitido) {
      return res.status(403).json({ message: "No tienes permiso para esta acción" });
    }
    next();
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const adminRequired = requireRole("Administrador");
