import { Router } from "express";
import {
  getImagen,
  getImagenes,
  updateImagen,
  deleteImage,
  createImagen,
} from "../controllers/imagenes.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { adminRequired } from "../middlewares/requireRole.js";

const router = Router();

router.get("/crud/imagenes", authRequired, getImagenes);
router.get("/crud/imagenes/:id", authRequired, getImagen);
router.post("/crud/imagenes", authRequired, adminRequired, createImagen);
router.put("/crud/imagenes/:id", authRequired, adminRequired, updateImagen);
router.delete("/crud/imagenes/:id", authRequired, adminRequired, deleteImage);

router.get("/tienda/imagenes", getImagenes);

export default router;
