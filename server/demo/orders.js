// Fictitious customers and orders, so that the administration panel of the demo has something to show.
import { ADDRESS } from "./mode.js";

const customers = ["Cliente Ficticio Uno", "Cliente Ficticio Dos", "Cliente Ficticio Tres"];
// customer, payment method, days ago, shipping status, [product, quantity]
const orders = [
  [0, 1, 21, "Entregado", [[1, 1], [8, 1]]],
  [1, 3, 14, "Entregado", [[4, 2]]],
  [2, 1, 9, "Entregado", [[2, 1]]],
  [0, 2, 5, "Enviado", [[8, 1], [9, 1]]],
  [1, 1, 2, "En preparación", [[3, 1], [7, 1]]],
];

export async function addSampleOrders(db) {
  try {
    await db.beginTransaction();
    // Locking the administrator keeps two parallel builds from adding the orders twice.
    await db.query("SELECT id_usuario FROM usuarios WHERE id_rol = 1 ORDER BY id_usuario LIMIT 1 FOR UPDATE");
    const [existing] = await db.query("SELECT 1 FROM usuarios WHERE correo = 'cliente-1@demo.invalid' FOR UPDATE");
    if (!existing.length) {
      const [games] = await db.query("SELECT id_producto, precio FROM productos ORDER BY id_producto");
      const [methods] = await db.query("SELECT id_metodo FROM metododepago ORDER BY id_metodo");
      const ids = [];
      for (const [i, nombre] of customers.entries()) {
        const [user] = await db.query("INSERT INTO usuarios SET ?", [
          { nombre, id_rol: 2, correo: `cliente-${i + 1}@demo.invalid`, contrasena: "" },
        ]);
        ids.push(user.insertId);
      }
      for (const [customer, method, days, estado, items] of orders) {
        const [sale] = await db.query(
          "INSERT INTO ventas SET ?, fecha = NOW() - INTERVAL ? DAY",
          [{ id_usuario: ids[customer], id_metodo: methods[method - 1].id_metodo, ...ADDRESS }, days],
        );
        for (const [game, cantidad] of items) {
          const { id_producto, precio } = games[game - 1];
          await db.query("INSERT INTO detalle_venta SET ?", [
            { id_venta: sale.insertId, id_producto, cantidad, precio_unitario: precio },
          ]);
        }
        await db.query(
          "INSERT INTO envios (id_venta, envio, estado, entrega) VALUES (?, 'Estándar', ?, CURDATE() - INTERVAL ? DAY + INTERVAL 5 DAY)",
          [sale.insertId, estado, days],
        );
      }
    }
    await db.commit();
  } catch (error) {
    await db.rollback();
    throw error;
  }
}
