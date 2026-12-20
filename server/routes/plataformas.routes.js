import { Router } from "express";
import {
  getPlataforma,
  getPlataformas,
  updatePlataforma,
  deletePlataforma,
  createPlataforma,
} from "../controllers/plataformas.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { adminRequired } from "../middlewares/requireRole.js";

const router = Router();

router.get("/crud/plataformas", authRequired, getPlataformas);
router.get("/crud/plataformas/:id", authRequired, getPlataforma);
router.post("/crud/plataformas", authRequired, adminRequired, createPlataforma);
router.put("/crud/plataformas/:id", authRequired, adminRequired, updatePlataforma);
router.delete("/crud/plataformas/:id", authRequired, adminRequired, deletePlataforma);

router.get("/tienda/plataformas", getPlataformas);

export default router;
