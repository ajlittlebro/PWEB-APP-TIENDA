import { region, t } from "../idioma";
import PropTypes from "prop-types";
import { useState } from "react";
import { createPortal } from "react-dom";
import { FaGamepad } from "react-icons/fa";

export function Datos({ columnas, filas, minimo = 0 }) {
  return (
    <table>
      <thead>
        <tr>
          {columnas.map((nombre) => (
            <th key={nombre}>{nombre}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filas.map((fila, i) => (
          <tr key={i}>
            {fila.map((dato, j) => (
              <td key={j}>{dato}</td>
            ))}
          </tr>
        ))}
        {Array.from({ length: Math.max(0, minimo - filas.length) }, (_, i) => (
          <tr className="vacia" key={"vacia-" + i} aria-hidden="true">
            {columnas.map((columna) => (
              <td key={columna} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Reporte({ titulo, columnas, filas }) {
  const [mostrar, setMostrar] = useState(false);
  return (
    <>
      <button className="reporte" onClick={() => setMostrar(true)}>
        {t("Generar reporte")}
      </button>
      {mostrar &&
        createPortal(
          <dialog
            ref={(dialogo) => dialogo && !dialogo.open && dialogo.showModal()}
            className="informe"
            onClose={() => setMostrar(false)}
          >
            <div className="impresion">
              <button onClick={() => window.print()}>{t("Imprimir / Guardar PDF")}</button>
              <button onClick={() => setMostrar(false)}>{t("Cerrar")}</button>
            </div>
            <FaGamepad />
            <h1>{t("Tienda de videojuegos")}</h1>
            <p>
              {new Date().toLocaleDateString(region)} · {filas.length}{" "}
              {filas.length === 1 ? t("registro") : t("registros")}
            </p>
            <h2>{t("Reporte de")} {titulo}</h2>
            <Datos columnas={columnas} filas={filas} />
          </dialog>,
          document.body,
        )}
    </>
  );
}

Datos.propTypes = { columnas: PropTypes.array, filas: PropTypes.array, minimo: PropTypes.number };

Reporte.propTypes = { titulo: PropTypes.string, columnas: PropTypes.array, filas: PropTypes.array };
