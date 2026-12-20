import { Router } from "express";
import {
  getProductoGenero,
  getProductosGeneros,
  updateProductoGenero,
  deleteProductoGenero,
  createProductoGenero,
} from "../controllers/prod_gen.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { adminRequired } from "../middlewares/requireRole.js";

const router = Router();

router.get("/crud/productosgeneros", authRequired, getProductosGeneros);
router.get("/crud/productosgeneros/:id_producto/:id_genero", authRequired, getProductoGenero);
router.post("/crud/productosgeneros", authRequired, adminRequired, createProductoGenero);
router.put("/crud/productosgeneros/:id_producto/:id_genero", authRequired, adminRequired, updateProductoGenero);
router.delete("/crud/productosgeneros/:id_producto/:id_genero", authRequired, adminRequired, deleteProductoGenero);

router.get("/tienda/productosgeneros", getProductosGeneros);

export default router;
