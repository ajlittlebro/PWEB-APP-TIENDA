import fs from "fs-extra";
import { pool } from "../db.js";
import { uploadImagen, removeAsset } from "./cloudinary.js";

async function cleanup(url) {
  if (!url) return;
  try {
    const [refs] = await pool.query(
      "SELECT 1 FROM productos WHERE imagen = ? UNION ALL SELECT 1 FROM noticias WHERE imagen = ? UNION ALL SELECT 1 FROM imagenes WHERE imagen = ? LIMIT 1",
      [url, url, url],
    );
    if (!refs.length) await removeAsset(url);
  } catch {
    // Cleanup must never turn a committed edit into a failed request.
    console.warn("No se pudo limpiar una imagen. Revisar almacenamiento.");
  }
}

// The table and column names are constants supplied by the controllers.
export function mediaActions(table, key, fields) {
  function handler(action) {
    return async (req, res) => {
      const file = req.files?.image;
      let db, previous, uploaded, result;
      try {
        if (action === "create" && table === "imagenes" && !file)
          return res.status(400).json({ message: "Selecciona una imagen" });
        const data = action === "delete" ? null : fields(req.body, req.usuario, action);
        if (data && file) {
          uploaded = (await uploadImagen(file.tempFilePath)).secure_url;
          data.imagen = uploaded;
        }
        db = await pool.getConnection();
        await db.beginTransaction();
        if (action !== "create") {
          const [[row]] = await db.query(
            "SELECT imagen FROM " + table + " WHERE " + key + " = ? FOR UPDATE",
            [req.params.id],
          );
          if (!row) throw Object.assign(new Error(), { status: 404 });
          previous = row.imagen;
        }
        if (action === "delete") {
          [result] = await db.query("DELETE FROM " + table + " WHERE " + key + " = ?", [req.params.id]);
        } else if (action === "update") {
          [result] = await db.query("UPDATE " + table + " SET ? WHERE " + key + " = ?", [
            data,
            req.params.id,
          ]);
        } else {
          [result] = await db.query("INSERT INTO " + table + " SET ?", [data]);
        }
        await db.commit();
      } catch (error) {
        if (db) await db.rollback().catch(() => {});
        db?.release();
        db = null;
        await cleanup(uploaded);
        if (error.status === 404) return res.sendStatus(404);
        if (error.message?.startsWith("Selecciona una imagen"))
          return res.status(400).json({ message: error.message });
        if ([1451, 1452, 1062].includes(error.errno))
          return res.status(409).json({ message: "Registro en uso o duplicado" });
        return res.status(500).json({ message: "No se pudo guardar el cambio" });
      } finally {
        db?.release();
        if (file?.tempFilePath) await fs.remove(file.tempFilePath).catch(() => {});
      }
      if (action === "delete" || uploaded) await cleanup(previous);
      if (action === "delete") return res.sendStatus(204);
      return res
        .status(action === "create" ? 201 : 200)
        .json({ id: result.insertId || Number(req.params.id) });
    };
  }
  return { create: handler("create"), update: handler("update"), remove: handler("delete") };
}
