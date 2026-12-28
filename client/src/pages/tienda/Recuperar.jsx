import { t } from "../../idioma";
import { demo } from "../../demo";
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import api from "../../api/axios";

export default function Recuperar() {
  const token = useLocation().hash.slice(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      if (token) await api.post("/restablecer", { token, contrasena: data.contrasena });
      else await api.post("/recuperar", { correo: data.correo });
      setDone(true);
    } catch (e) {
      const detail = e.response?.data;
      setError(
        detail?.message ||
          (Array.isArray(detail) && detail[0]) ||
          t("No se pudo completar la solicitud. Inténtalo más tarde."),
      );
    } finally {
      setBusy(false);
    }
  }
  if (demo) return <Navigate to="/tienda/login" replace />;
  return (
    <form className="cuenta ingreso" onSubmit={submit}>
      <h1>{token ? t("Nueva contraseña") : t("Recuperar contraseña")}</h1>
      {done ? (
        <p role="status">
          {token
            ? t("Contraseña actualizada. Vuelve a iniciar sesión.")
            : t("Si existe una cuenta con ese correo, recibirás un enlace válido durante 15 minutos.")}
        </p>
      ) : (
        <>
          {token ? (
            <label>
              {t("Nueva contraseña")}
              <input type="password" autoComplete="new-password" minLength={6} required name="contrasena" />
            </label>
          ) : (
            <label>
              {t("Correo electrónico")}
              <input name="correo" type="email" autoComplete="email" required />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="accion" disabled={busy}>
            {busy ? t("Procesando…") : token ? t("Guardar contraseña") : t("Enviar enlace")}
          </button>
        </>
      )}
      <Link to="/tienda/login">{t("Volver a iniciar sesión")}</Link>
    </form>
  );
}
