import { pool } from "../db.js";

export const getCarrito = async (req, res) => {
  try {
    const userId = req.usuario.id;

    const carritoQuery = `
      SELECT c.cantidad, IF(p.estado = 1, p.existencia, 0) AS existencia, p.id_producto, p.nombre AS nombre, p.precio, p.imagen AS imagen, pl.nombre AS nombre_plataforma
      FROM carrito c
      INNER JOIN productos p ON c.id_producto = p.id_producto
      INNER JOIN plataformas pl ON p.id_plataforma = pl.id_plataforma
      WHERE c.id_usuario = ?
    `;

    const [carritoResult] = await pool.query(carritoQuery, [userId]);

    res.json(carritoResult);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// The product lock serializes changes with checkout and other cart updates.
function changeQuantity(add) {
  return async (req, res) => {
    const { id_producto, cantidad } = req.body;
    if (!Number.isSafeInteger(id_producto) || (!add && (!Number.isSafeInteger(cantidad) || cantidad < 1))) {
      return res.sendStatus(400);
    }
    const key = [req.usuario.id, id_producto];
    let db;
    try {
      db = await pool.getConnection();
      await db.beginTransaction();
      const [[product]] = await db.query(
        "SELECT existencia FROM productos WHERE id_producto = ? AND estado = 1 FOR UPDATE",
        [id_producto],
      );
      const [[line]] = await db.query(
        "SELECT cantidad FROM carrito WHERE id_usuario = ? AND id_producto = ? FOR UPDATE",
        key,
      );
      if (!add && !line) {
        await db.rollback();
        return res.sendStatus(404);
      }
      const target = add ? (line?.cantidad ?? 0) + 1 : cantidad;
      if (!product || target > product.existencia) {
        await db.rollback();
        return res.status(409).json({ message: "No hay suficientes unidades. Revisa el carrito." });
      }
      if (line) {
        await db.query("UPDATE carrito SET cantidad = ? WHERE id_usuario = ? AND id_producto = ?", [
          target,
          ...key,
        ]);
      } else {
        await db.query("INSERT INTO carrito (id_usuario, id_producto, cantidad) VALUES (?, ?, ?)", [
          ...key,
          target,
        ]);
      }
      await db.commit();
      return res.json({ cantidad: target });
    } catch {
      if (db) await db.rollback();
      return res.status(500).json({ message: "No se pudo actualizar el carrito" });
    } finally {
      db?.release();
    }
  };
}

export const postCarrito = changeQuantity(true);
export const updateCarrito = changeQuantity(false);

export const deleteProductoCarrito = async (req, res) => {
  try {
    const { id_producto } = req.body;
    const userId = req.usuario.id;

    const [productoEnCarrito] = await pool.query(
      "SELECT * FROM carrito WHERE id_usuario = ? AND id_producto = ?",
      [userId, id_producto],
    );

    if (productoEnCarrito.length === 0) {
      return res.status(404).json({ message: "Producto no encontrado en el carrito" });
    }

    await pool.query("DELETE FROM carrito WHERE id_usuario = ? AND id_producto = ?", [userId, id_producto]);

    return res.sendStatus(200);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteCarrito = async (req, res) => {
  try {
    const userId = req.usuario.id;

    await pool.query("DELETE FROM carrito WHERE id_usuario = ?", [userId]);

    return res.sendStatus(200);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
