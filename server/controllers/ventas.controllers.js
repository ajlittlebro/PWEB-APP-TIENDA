import { pool } from "../db.js";
import { demo } from "../demo/mode.js";

// The demo shows the latest orders only, whatever the number of visitors.
const LATEST = "AND v.id_venta IN (SELECT id_venta FROM (SELECT id_venta FROM ventas ORDER BY id_venta DESC LIMIT 100) latest)";

export const createVenta = async (req, res) => {
  const { id_metodo, envio, calle, numcasa, colonia, ciudad, provincia, cp, productos } = req.body;
  const id = req.usuario.id;
  let conexion;

  try {
    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [metodos] = await conexion.query(
      "SELECT id_metodo FROM metododepago WHERE id_metodo = ? FOR UPDATE", [id_metodo]
    );
    const [carrito] = await conexion.query(
      `SELECT c.id_producto, c.cantidad, p.precio, p.existencia, p.estado
       FROM carrito c JOIN productos p ON c.id_producto = p.id_producto
       WHERE c.id_usuario = ? ORDER BY c.id_producto FOR UPDATE`, [id]
    );

    const cambio = !carrito.length || carrito.length !== productos.length || carrito.some((item) =>
      !item.estado || item.cantidad < 1 || item.cantidad > item.existencia || Number(item.precio) < 0 ||
      !productos.some((p) => p.id_producto === item.id_producto &&
        p.cantidad === item.cantidad && p.precio === item.precio)
    );
    if (!metodos.length || cambio) {
      await conexion.rollback();
      return res.status(409).json({ message: "Cambió tu carrito, la disponibilidad o el método de pago. Revisa los datos antes de continuar." });
    }

    const [venta] = await conexion.query(
      `INSERT INTO ventas (id_usuario, id_metodo, fecha, calle, numcasa, colonia, ciudad, provincia, cp)
       VALUES (?, ?, NOW(), ?, ?, ?, ?, ?, ?)`,
      [id, id_metodo, calle, numcasa, colonia, ciudad, provincia, cp]
    );
    for (const item of carrito) {
      await conexion.query(
        "INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)",
        [venta.insertId, item.id_producto, item.cantidad, item.precio]
      );
      await conexion.query(
        "UPDATE productos SET existencia = existencia - ? WHERE id_producto = ?",
        [item.cantidad, item.id_producto]
      );
    }
    await conexion.query(
      "INSERT INTO envios (id_venta, envio, entrega) VALUES (?, ?, DATE_ADD(CURDATE(), INTERVAL ? DAY))",
      [venta.insertId, envio, envio === "Exprés" ? 2 : 5]
    );
    // Only what was bought: another tab may have added a game in the meantime.
    await conexion.query("DELETE FROM carrito WHERE id_usuario = ? AND id_producto IN (?)", [
      id,
      carrito.map((item) => item.id_producto),
    ]);
    await conexion.commit();
    res.status(201).json({ id_venta: venta.insertId });
  } catch (error) {
    if (conexion) await conexion.rollback();
    res.status(500).json({ message: "No se pudo completar la compra" });
  } finally {
    conexion?.release();
  }
};

const consultarVentas = async (res, id) => {
  try {
    const [result] = await pool.query(
      `SELECT v.*, m.metodo, u.nombre AS cliente, e.envio, e.estado, e.entrega,
              d.id_producto, d.cantidad, d.precio_unitario, p.nombre, p.imagen, pl.nombre AS plataforma
       FROM ventas v JOIN usuarios u ON u.id_usuario = v.id_usuario
       JOIN metododepago m ON m.id_metodo = v.id_metodo
       JOIN detalle_venta d ON d.id_venta = v.id_venta
       JOIN productos p ON p.id_producto = d.id_producto
       JOIN plataformas pl ON pl.id_plataforma = p.id_plataforma
       LEFT JOIN envios e ON e.id_venta = v.id_venta
       WHERE (? IS NULL OR v.id_usuario = ?) ${demo && !id ? LATEST : ""}
       ORDER BY v.id_venta DESC, d.id_producto`, [id, id]
    );
    const ventas = new Map();
    for (const row of result) {
      const { id_producto, cantidad, precio_unitario, nombre, imagen, plataforma, ...venta } = row;
      if (!ventas.has(venta.id_venta)) {
        ventas.set(venta.id_venta, { ...venta, productos: [], total: 0 });
      }
      const pedido = ventas.get(venta.id_venta);
      pedido.productos.push({ id_producto, cantidad, precio_unitario, nombre, imagen, plataforma });
      pedido.total += Math.round(Number(precio_unitario) * 100) * cantidad;
    }
    res.json(Array.from(ventas.values(), (venta) => ({ ...venta, total: venta.total / 100 })));
  } catch (error) {
    res.status(500).json({ message: "No se pudieron consultar las ventas" });
  }
};

export const getVentas = (req, res) => consultarVentas(res, null);
export const getMisCompras = (req, res) => consultarVentas(res, req.usuario.id);

export const updateVenta = async (req, res) => {
  const { estado } = req.body;
  if (!["En preparación", "Enviado", "Entregado"].includes(estado))
    return res.status(400).json({ message: "Estado inválido" });

  try {
    const [result] = await pool.query(
      "UPDATE envios SET estado = ? WHERE id_venta = ?", [estado, req.params.id]
    );
    if (!result.affectedRows) return res.sendStatus(404);
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ message: "No se pudo actualizar el envío" });
  }
};
