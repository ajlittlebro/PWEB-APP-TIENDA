import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

router.get("/ping", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 + 1 as result");
    res.json(rows);
  } catch (error) {
    return res.status(503).json({ message: "Base de datos no disponible" });
  }
});

export default router;
