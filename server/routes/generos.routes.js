import { Router } from "express";
import {
  getGenero,
  getGeneros,
  updateGenero,
  deleteGenero,
  createGenero,
} from "../controllers/generos.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { adminRequired } from "../middlewares/requireRole.js";

const router = Router();

router.get("/crud/generos", authRequired, getGeneros);
router.get("/crud/generos/:id", authRequired, getGenero);
router.post("/crud/generos", authRequired, adminRequired, createGenero);
router.put("/crud/generos/:id", authRequired, adminRequired, updateGenero);
router.delete("/crud/generos/:id", authRequired, adminRequired, deleteGenero);

router.get("/tienda/generos", getGeneros);

export default router;
