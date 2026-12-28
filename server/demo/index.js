import { randomInt, randomUUID } from "node:crypto";
import { Router } from "express";
import { pool } from "../db.js";
import { openSession } from "../controllers/auth.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { ADDRESS } from "./mode.js";

const VISITORS_PER_HOUR = 120;
const ORDERS_PER_VISITOR = 5;
const VISITOR = "visitante-%@demo.invalid";

/** Everything a visitor may change. All other changes are refused, also those added later. */
const ALLOWED = [
  /^\/demo\/(cliente|administracion)$/,
  /^\/logout$/,
  /^\/tienda\/(carrito|wishlist)\/\w+$/,
  /^\/tienda\/compras$/,
];

function guard(req, res, next) {
  const json = res.json.bind(res);
  // Database errors stay on the server.
  res.json = (body) => json(res.statusCode >= 500 ? { message: "Servicio no disponible. Inténtalo más tarde." } : body);
  if (["GET", "HEAD", "OPTIONS"].includes(req.method) || ALLOWED.some((path) => path.test(req.path))) return next();
  res.status(403).json({ message: "Esta acción está desactivada en la demostración." });
}

/** Removes up to 50 visitors whose 24-hour session has expired and refills the shelves. */
export async function cleanUp() {
  const [old] = await pool.query(
    "SELECT id_usuario FROM usuarios WHERE correo LIKE ? AND creadaEn < NOW() - INTERVAL 24 HOUR LIMIT 50",
    [VISITOR],
  );
  await pool.query("UPDATE productos SET existencia = 20 WHERE existencia < 5");
  if (!old.length) return 0;
  const ids = old.map((row) => row.id_usuario);
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const [orders] = await db.query("SELECT id_venta FROM ventas WHERE id_usuario IN (?)", [ids]);
    if (orders.length) {
      const sales = orders.map((row) => row.id_venta);
      for (const table of ["detalle_venta", "envios", "ventas"])
        await db.query("DELETE FROM ?? WHERE id_venta IN (?)", [table, sales]);
    }
    for (const table of ["carrito", "wishlist", "usuarios"])
      await db.query("DELETE FROM ?? WHERE id_usuario IN (?)", [table, ids]);
    await db.commit();
    return ids.length;
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    db.release();
  }
}

async function enterAsCustomer(_req, res) {
  try {
    const [[{ recent }]] = await pool.query(
      "SELECT COUNT(*) AS recent FROM usuarios WHERE correo LIKE ? AND creadaEn > NOW() - INTERVAL 1 HOUR",
      [VISITOR],
    );
    if (recent >= VISITORS_PER_HOUR)
      return res.status(429).json({ message: "Hay demasiadas visitas ahora mismo. Inténtalo dentro de una hora." });
    await cleanUp().catch((error) => console.error("Clean-up failed:", error.code ?? error.message));
    const user = {
      nombre: "Visitante " + randomInt(1000, 10000),
      id_rol: 2,
      correo: `visitante-${randomUUID()}@demo.invalid`,
    };
    const [{ insertId: id }] = await pool.query("INSERT INTO usuarios SET ?", [{ ...user, contrasena: "" }]);
    await openSession(res, { id, version: 0 });
    res.status(201).json({ id, ...user });
  } catch {
    res.status(500).json({});
  }
}

/** Called once a day by the host. Harmless for anybody else: it only removes what has expired. */
async function dailyCleanUp(_req, res) {
  try {
    const end = Date.now() + 8000;
    while ((await cleanUp()) && Date.now() < end);
    res.sendStatus(204);
  } catch {
    res.status(500).json({});
  }
}

async function enterAsAdministrator(_req, res) {
  try {
    const [[user]] = await pool.query(
      "SELECT id_usuario AS id, nombre, id_rol, correo, session_version FROM usuarios WHERE id_rol = 1 AND estado = 1 ORDER BY id_usuario LIMIT 1",
    );
    if (!user) return res.status(503).json({});
    const { session_version: version, ...profile } = user;
    await openSession(res, { id: user.id, version, readOnly: true });
    res.json(profile);
  } catch {
    res.status(500).json({});
  }
}

async function prepareOrder(req, res, next) {
  try {
    const [[{ orders }]] = await pool.query("SELECT COUNT(*) AS orders FROM ventas WHERE id_usuario = ?", [
      req.usuario.id,
    ]);
    if (orders >= ORDERS_PER_VISITOR)
      return res.status(429).json({ message: "La demostración admite cinco pedidos por visita." });
    req.body = { ...req.body, ...ADDRESS };
    next();
  } catch {
    res.status(500).json({});
  }
}

const router = Router();
router.use(guard);
router.get("/demo/limpieza", dailyCleanUp);
router.post("/demo/cliente", enterAsCustomer);
router.post("/demo/administracion", enterAsAdministrator);
router.post("/tienda/compras", authRequired, prepareOrder);
export default router;
