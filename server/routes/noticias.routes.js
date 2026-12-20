import { Router } from "express";
import {
  getNoticia,
  getNoticias,
  createNoticia,
  updateNoticia,
  deleteNoticia,
} from "../controllers/noticias.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { adminRequired } from "../middlewares/requireRole.js";

const router = Router();

router.get("/crud/noticias", authRequired, getNoticias);
router.get("/crud/noticias/:id", authRequired, getNoticia);
router.post("/crud/noticias", authRequired, adminRequired, createNoticia);
router.put("/crud/noticias/:id", authRequired, adminRequired, updateNoticia);
router.delete("/crud/noticias/:id", authRequired, adminRequired, deleteNoticia);

router.get("/tienda/noticias", getNoticias);

export default router;
