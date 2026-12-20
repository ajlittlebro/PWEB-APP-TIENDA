import { pool } from "../db.js";

export const getWishlist = async (req, res) => {
  try {
    const userId = req.usuario.id;

    const wishlistQuery = `
        SELECT w.id_producto, p.nombre AS nombre, p.precio, p.imagen AS imagen, pl.nombre AS plataforma
        FROM wishlist w
        INNER JOIN productos p ON w.id_producto = p.id_producto
        INNER JOIN plataformas pl ON p.id_plataforma = pl.id_plataforma
        WHERE w.id_usuario = ?
      `;

    const [wishlistResult] = await pool.query(wishlistQuery, [userId]);

    res.json(wishlistResult);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const { id_producto } = req.body;
    const userId = req.usuario.id;

    const [productoExistente] = await pool.query(
      "SELECT * FROM wishlist WHERE id_usuario = ? AND id_producto = ?",
      [userId, id_producto],
    );

    if (productoExistente.length === 0) {
      await pool.query("INSERT INTO wishlist (id_usuario, id_producto) VALUES (?, ?)", [userId, id_producto]);
    }

    return res.sendStatus(200);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteProductoWishlist = async (req, res) => {
  try {
    const { id_producto } = req.body;
    const userId = req.usuario.id;

    const [productoEnWishlist] = await pool.query(
      "SELECT * FROM wishlist WHERE id_usuario = ? AND id_producto = ?",
      [userId, id_producto],
    );

    if (productoEnWishlist.length === 0) {
      return res.status(404).json({ message: "Producto no encontrado en la wishlist" });
    }

    await pool.query("DELETE FROM wishlist WHERE id_usuario = ? AND id_producto = ?", [userId, id_producto]);

    return res.sendStatus(200);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteWishlist = async (req, res) => {
  try {
    const userId = req.usuario.id;

    await pool.query("DELETE FROM wishlist WHERE id_usuario = ?", [userId]);

    return res.sendStatus(200);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Move the entire selection atomically, retaining it if any line is unavailable.
function moveToCart(single) {
  return async (req, res) => {
    const user = req.usuario.id;
    const id = single ? req.body.id_producto : null;
    if (single && !Number.isSafeInteger(id)) return res.sendStatus(400);
    let db;
    try {
      db = await pool.getConnection();
      await db.beginTransaction();
      const [rows] = await db.query(
        "SELECT w.id_producto,p.estado,p.existencia FROM wishlist w JOIN productos p ON p.id_producto=w.id_producto WHERE w.id_usuario=? AND (? IS NULL OR w.id_producto=?) ORDER BY w.id_producto FOR UPDATE",
        [user, id, id],
      );
      if (!rows.length) {
        await db.rollback();
        return res.status(404).json({ message: "El juego ya no está en la lista." });
      }
      for (const row of rows) {
        const key = [user, row.id_producto];
        const [[line]] = await db.query(
          "SELECT cantidad FROM carrito WHERE id_usuario=? AND id_producto=? FOR UPDATE",
          key,
        );
        if (!row.estado || row.existencia <= (line?.cantidad || 0)) {
          await db.rollback();
          return res
            .status(409)
            .json({ message: "Existencias insuficientes. Se conservó tu lista de deseos." });
        }
        await db.query(
          "INSERT INTO carrito(id_usuario,id_producto,cantidad) VALUES (?,?,1) ON DUPLICATE KEY UPDATE cantidad=cantidad+1",
          key,
        );
        await db.query("DELETE FROM wishlist WHERE id_usuario=? AND id_producto=?", key);
      }
      await db.commit();
      return res.sendStatus(200);
    } catch {
      if (db) await db.rollback();
      return res.sendStatus(500);
    } finally {
      db?.release();
    }
  };
}
export const addCarrito = moveToCart(false);
export const addProductoCarrito = moveToCart(true);
