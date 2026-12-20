import { pool } from "../db.js";

export const getMetodos = async (req, res) => {
  try {
    const [result] = await pool.query("SELECT * FROM metododepago ORDER BY id_metodo");
    res.json(result);
  } catch (error) {
    res.sendStatus(500);
  }
};

export const guardarMetodo = async (req, res) => {
  const { metodo } = req.body;
  if (typeof metodo !== "string" || !metodo.trim() || metodo.trim().length > 50)
    return res.status(400).json({ message: "Escribe un método válido" });
  try {
    const [result] = req.params.id
      ? await pool.query("UPDATE metododepago SET metodo = ? WHERE id_metodo = ?", [metodo.trim(), req.params.id])
      : await pool.query("INSERT INTO metododepago (metodo) VALUES (?)", [metodo.trim()]);
    res.sendStatus(result.affectedRows ? 204 : 404);
  } catch (error) {
    res.sendStatus(500);
  }
};

export const deleteMetodo = async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM metododepago WHERE id_metodo = ?", [req.params.id]);
    res.sendStatus(result.affectedRows ? 204 : 404);
  } catch (error) {
    res.status(409).json({ message: "Este método está asociado a una venta" });
  }
};
