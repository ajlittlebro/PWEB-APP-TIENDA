import { Router } from "express";
import { login, register, logout, profile } from "../controllers/auth.controllers.js";
import { authRequired } from "../middlewares/validateToken.js";
import { validateSchema } from "../middlewares/validator.middleware.js";
import { registerSchema, loginSchema } from "../schemas/auth.schema.js";
import { cuentaSchema, eliminarSchema } from "../schemas/auth.schema.js";
import { updateCuenta, deleteCuenta } from "../controllers/cuenta.controllers.js";
import { z } from "zod";
import { correo, contrasena } from "../schemas/auth.schema.js";
import { requestReset, resetPassword } from "../controllers/recovery.js";
const router = Router();
router.post("/recuperar", validateSchema(z.object({ correo })), requestReset);
router.post(
  "/restablecer",
  validateSchema(z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), contrasena })),
  resetPassword,
);

router.put("/profile", authRequired, validateSchema(cuentaSchema), updateCuenta);
router.delete("/profile", authRequired, validateSchema(eliminarSchema), deleteCuenta);

router.post("/register", validateSchema(registerSchema), register);
router.post("/login", validateSchema(loginSchema), login);
router.post("/logout", logout);
router.get("/profile", authRequired, profile);
// Asked on every page load: a visitor without a session is no error.
router.get("/verify", (req, res, next) => (req.cookies.token ? next() : res.json(null)), authRequired, profile);

export default router;
