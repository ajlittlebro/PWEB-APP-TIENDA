import { Router } from "express";
import {
  getUsuario,
  getUsuarios,
  updateUsuario,
  createUsuario,
  deleteUsuario,
} from "../controllers/usuarios.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { adminRequired } from "../middlewares/requireRole.js";

const router = Router();

router.get("/crud/usuarios", authRequired, adminRequired, getUsuarios);
router.get("/crud/usuarios/:id", authRequired, adminRequired, getUsuario);
router.post("/crud/usuarios", authRequired, adminRequired, createUsuario);
router.put("/crud/usuarios/:id", authRequired, adminRequired, updateUsuario);
router.delete("/crud/usuarios/:id", authRequired, adminRequired, deleteUsuario);

export default router;
