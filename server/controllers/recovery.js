import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { FRONTEND_URL } from "../config.js";

const digest = (value) => createHash("sha256").update(value).digest("hex");
const attempts = new Map();
function allowed(key, limit) {
  const now = Date.now();
  if (attempts.size > 5000) {
    for (const [k, v] of attempts) if (v.until < now) attempts.delete(k);
    if (attempts.size > 5000) return false;
  }
  let record = attempts.get(key);
  if (!record || record.until < now) {
    record = { count: 0, until: now + 900000 };
    attempts.set(key, record);
  }
  return ++record.count <= limit;
}

export async function sendRecovery(correo) {
  const [[user]] = await pool.query(
    "SELECT id_usuario, correo, session_version FROM usuarios WHERE correo = ? AND estado = 1",
    [correo],
  );
  if (!user) return;
  const token = randomBytes(32).toString("hex");
  await pool.query(
    "INSERT INTO recuperaciones (id_usuario,correo,version,digest,expira) VALUES (?,?,?,?,DATE_ADD(NOW(),INTERVAL 15 MINUTE)) ON DUPLICATE KEY UPDATE correo=VALUES(correo),version=VALUES(version),digest=VALUES(digest),expira=VALUES(expira)",
    [user.id_usuario, user.correo, user.session_version, digest(token)],
  );
  const url = FRONTEND_URL + "/tienda/recuperar#" + token;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM,
      to: [user.correo],
      subject: "Recupera tu cuenta de Tienda",
      text: "Usa este enlace en los próximos 15 minutos. Si no lo solicitaste, ignora el mensaje.\n" + url,
    }),
  });
  if (!response.ok) throw new Error("Fallo en el servicio de correo");
}

export function requestReset(req, res) {
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM)
    return res
      .status(503)
      .json({
        message: "El correo de recuperación está desactivado. Contacta al administrador.",
      });
  const email = req.body.correo;
  if (allowed("ip:" + req.ip, 20) && allowed(digest(email.toLowerCase()), 3))
    sendRecovery(email).catch(() => console.warn("No se pudo tramitar una solicitud de recuperación"));
  return res.sendStatus(202);
}

export async function resetPassword(req, res) {
  if (!allowed("reset:" + req.ip, 30)) return res.sendStatus(429);
  try {
    const hash = digest(req.body.token);
    const [[row]] = await pool.query(
      "SELECT id_usuario FROM recuperaciones WHERE digest=? AND expira>NOW()",
      [hash],
    );
    if (row) {
      const password = await bcrypt.hash(req.body.contrasena, 10);
      // Changing the version atomically invalidates both this link and earlier sessions.
      const [result] = await pool.query(
        "UPDATE usuarios u JOIN recuperaciones r ON r.id_usuario=u.id_usuario SET u.contrasena=?, u.session_version=u.session_version+1 WHERE r.digest=? AND r.expira>NOW() AND r.version=u.session_version AND r.correo=u.correo AND u.estado=1",
        [password, hash],
      );
      if (result.affectedRows) {
        await pool.query("DELETE FROM recuperaciones WHERE digest=?", [hash]).catch(() => {});
        return res.sendStatus(204);
      }
    }
    return res.status(400).json({ message: "Enlace inválido o vencido. Solicita otro." });
  } catch {
    return res.sendStatus(500);
  }
}
