import { Router } from "express";
import {
  getRol,
  getRoles,
} from "../controllers/roles.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { adminRequired } from "../middlewares/requireRole.js";

const router = Router();

router.get("/crud/roles", authRequired, adminRequired, getRoles);
router.get("/crud/roles/:id", authRequired, adminRequired, getRol);

export default router;
