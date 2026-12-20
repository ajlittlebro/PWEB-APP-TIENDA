import { pool } from "../db.js";
import { mediaActions } from "../libs/media.js";

export const getProductos = async (req, res) => {
  try {
    const productosQuery = `
      SELECT p.*, e.nombre AS nombre_editora, d.nombre AS nombre_desarrollador, pl.nombre AS nombre_plataforma
      FROM productos p
      LEFT JOIN editoras e ON p.id_editora = e.id_editora
      LEFT JOIN desarrolladores d ON p.id_desarrollador = d.id_desarrollador
      LEFT JOIN plataformas pl ON p.id_plataforma = pl.id_plataforma
      WHERE ? OR p.estado = 1
      ORDER BY p.creadaEn ASC
    `;

    const [result] = await pool.query(productosQuery, [req.path.startsWith("/crud/")]);
    res.json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getProducto = async (req, res) => {
  try {
    const productoQuery = `
      SELECT p.*, e.nombre AS nombre_editora, d.nombre AS nombre_desarrollador, pl.nombre AS nombre_plataforma
      FROM productos p
      LEFT JOIN editoras e ON p.id_editora = e.id_editora
      LEFT JOIN desarrolladores d ON p.id_desarrollador = d.id_desarrollador
      LEFT JOIN plataformas pl ON p.id_plataforma = pl.id_plataforma
      WHERE p.id_producto = ? AND (? OR p.estado = 1)
    `;

    const [result] = await pool.query(productoQuery, [req.params.id, req.path.startsWith("/crud/")]);
    if (result.length === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    res.json(result[0]);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const {
  create: createProducto,
  update: updateProducto,
  remove: deleteProducto,
} = mediaActions(
  "productos",
  "id_producto",
  ({
    nombre,
    precio,
    descripcion,
    fecha_lanzamiento,
    id_editora,
    id_desarrollador,
    id_plataforma,
    existencia,
    clasificacion,
  }) => ({
    nombre,
    precio,
    descripcion,
    fecha_lanzamiento,
    id_editora,
    id_desarrollador,
    id_plataforma,
    existencia,
    clasificacion: clasificacion || "Sin clasificar",
  }),
);
