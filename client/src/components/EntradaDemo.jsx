import { t } from "../idioma";
import PropTypes from "prop-types";
import { useState } from "react";
import { UseAuth } from "../context/AuthContext";

/** Replaces the sign-in and registration forms in the public demo. */
export default function EntradaDemo({ cliente = true }) {
  const { entrarDemo, errors } = UseAuth();
  const [ocupado, setOcupado] = useState(false);
  const entrar = async (tipo) => {
    setOcupado(true);
    await entrarDemo(tipo);
    setOcupado(false);
  };
  return (
    <section className="cuenta ingreso">
      <h1>{t("Entrar a la demostración")}</h1>
      <p>
        {cliente
          ? t("Sin registro, sin correo y sin contraseña. Elige qué quieres ver:")
          : t("Estás dentro como cliente de prueba. Al cambiar a la administración termina esa visita y se pierde su carrito.")}
      </p>
      {cliente && (
        <>
          <button className="accion" disabled={ocupado} onClick={() => entrar("cliente")}>
            {t("Entrar como cliente de prueba")}
          </button>
          <p>{t("Carrito, lista de deseos y una compra simulada completa. Tus datos de prueba caducan a las 24 horas.")}</p>
        </>
      )}
      <button className="accion" disabled={ocupado} onClick={() => entrar("administracion")}>
        {t("Ver la administración")}
      </button>
      <p>{t("Inventario, ventas y reportes, en solo lectura.")}</p>
      <p role="status">{ocupado && t("Entrando…")}</p>
      {errors.map((error) => (
        <p role="alert" key={error}>
          {error}
        </p>
      ))}
    </section>
  );
}

EntradaDemo.propTypes = { cliente: PropTypes.bool };
