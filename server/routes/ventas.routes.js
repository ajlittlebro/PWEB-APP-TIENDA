import { Router } from "express";
import { authRequired } from "../middlewares/validateToken.js";
import { adminRequired } from "../middlewares/requireRole.js";
import { validateSchema } from "../middlewares/validator.middleware.js";
import { ventaSchema } from "../schemas/ventas.schema.js";
import { createVenta, getVentas, getMisCompras, updateVenta } from "../controllers/ventas.controllers.js";
import { getMetodos, guardarMetodo, deleteMetodo } from "../controllers/metododepago.controllers.js";

const router = Router();

router.get("/tienda/compras", authRequired, getMisCompras);
router.post("/tienda/compras", authRequired, validateSchema(ventaSchema), createVenta);
router.get("/crud/ventas", authRequired, adminRequired, getVentas);
router.put("/crud/ventas/:id", authRequired, adminRequired, updateVenta);
router.get("/tienda/metodos", authRequired, getMetodos);
router.post("/crud/metodos", authRequired, adminRequired, guardarMetodo);
router.put("/crud/metodos/:id", authRequired, adminRequired, guardarMetodo);
router.delete("/crud/metodos/:id", authRequired, adminRequired, deleteMetodo);

export default router;
