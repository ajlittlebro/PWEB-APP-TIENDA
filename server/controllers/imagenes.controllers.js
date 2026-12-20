import { pool } from "../db.js";
import { mediaActions } from "../libs/media.js";

export const getImagenes = async (req, res) => {
  try {
    const imagenesQuery = `
      SELECT i.id_imagen, i.imagen, i.id_producto, i.creadaEn, i.actualizadoEn, p.nombre AS nombre_producto
      FROM imagenes i
      INNER JOIN productos p ON i.id_producto = p.id_producto
      ORDER BY i.creadaEn ASC
    `;

    const [result] = await pool.query(imagenesQuery);
    res.json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getImagen = async (req, res) => {
  try {
    const imagenQuery = `
      SELECT i.id_imagen, i.imagen, i.id_producto, i.creadaEn, i.actualizadoEn, p.nombre AS nombre_producto
      FROM imagenes i
      INNER JOIN productos p ON i.id_producto = p.id_producto
      WHERE i.id_imagen = ?
    `;

    const [result] = await pool.query(imagenQuery, [req.params.id]);
    if (result.length === 0) {
      return res.status(404).json({ message: "Imagen no encontrada" });
    }
    res.json(result[0]);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const {
  create: createImagen,
  update: updateImagen,
  remove: deleteImage,
} = mediaActions("imagenes", "id_imagen", ({ id_producto }) => ({ id_producto }));
