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
      <h1>Entrar a la demostración</h1>
      <p>
        {cliente
          ? "Sin registro, sin correo y sin contraseña. Elige qué quieres ver:"
          : "Estás dentro como cliente de prueba. Al cambiar a la administración termina esa visita y se pierde su carrito."}
      </p>
      {cliente && (
        <>
          <button className="accion" disabled={ocupado} onClick={() => entrar("cliente")}>
            Entrar como cliente de prueba
            <small lang="en">Enter as a test customer</small>
          </button>
          <p>Carrito, lista de deseos y una compra simulada completa. Tus datos de prueba caducan a las 24 horas.</p>
        </>
      )}
      <button className="accion" disabled={ocupado} onClick={() => entrar("administracion")}>
        Ver la administración
        <small lang="en">View the admin panel, read-only</small>
      </button>
      <p>Inventario, ventas y reportes, en solo lectura.</p>
      <p role="status">{ocupado && "Entrando…"}</p>
      {errors.map((error) => (
        <p role="alert" key={error}>
          {error}
        </p>
      ))}
    </section>
  );
}

EntradaDemo.propTypes = { cliente: PropTypes.bool };
