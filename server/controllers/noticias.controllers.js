import { pool } from "../db.js";
import { mediaActions } from "../libs/media.js";
export const getNoticias = async (req, res) => {
  try {
    const noticiasQuery = `
      SELECT n.*, u.nombre AS nombre_usuario
      FROM noticias n
      INNER JOIN usuarios u ON n.id_usuario = u.id_usuario
      ORDER BY n.creadaEn ASC
    `;

    const [result] = await pool.query(noticiasQuery);
    res.json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getNoticia = async (req, res) => {
  try {
    const noticiaQuery = `
      SELECT n.*, u.nombre AS nombre_usuario
      FROM noticias n
      INNER JOIN usuarios u ON n.id_usuario = u.id_usuario
      WHERE n.id_noticia = ?
    `;

    const [result] = await pool.query(noticiaQuery, [req.params.id]);
    if (result.length === 0) {
      return res.status(404).json({ message: "Noticia no encontrada" });
    }
    res.json(result[0]);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const {
  create: createNoticia,
  update: updateNoticia,
  remove: deleteNoticia,
} = mediaActions("noticias", "id_noticia", ({ titulo, descripcion, fecha }, user, action) => ({
  titulo,
  descripcion,
  fecha,
  ...(action === "create" ? { id_usuario: user.id } : {}),
}));
