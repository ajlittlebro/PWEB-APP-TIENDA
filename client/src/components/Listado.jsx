import { t } from "../idioma";
import PropTypes from "prop-types";
import { useState } from "react";
import Herramientas, { Paginacion } from "./Herramientas";

function Listado({ titulo, crear, columnas, filas, renderizar, mensaje }) {
  const [cantidad, setCantidad] = useState(10);
  const [pagina, setPagina] = useState(0);
  const [filtro, setFiltro] = useState("");
  const datos = filas.filter((fila) => fila.join(" ").toLowerCase().includes(filtro.toLowerCase()));
  const paginas = Math.ceil(datos.length / cantidad);
  const actual = Math.max(0, Math.min(pagina, paginas - 1));
  return (
    <>
      <Herramientas
        titulo={titulo}
        crear={crear}
        columnas={columnas}
        filas={datos}
        filtro={filtro}
        cambiar={(valor) => {
          setFiltro(valor);
          setPagina(0);
        }}
        cantidad={cantidad}
        mostrar={(valor) => {
          setCantidad(valor);
          setPagina(0);
        }}
      />
      <div className="registros" role="region" aria-label={titulo} tabIndex={0}>
        <table>
          <thead>
            <tr>
              {columnas.map((columna) => (
                <th key={columna}>{columna}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {datos.slice(actual * cantidad, (actual + 1) * cantidad).map((fila) =>
              renderizar ? (
                renderizar(fila)
              ) : (
                <tr key={fila[0]}>
                  {fila.map((valor, i) => (
                    <td key={i}>{valor}</td>
                  ))}
                </tr>
              ),
            )}
          </tbody>
        </table>
        {!datos.length && <p>{mensaje || t("Sin registros.")}</p>}
      </div>
      <Paginacion pagina={actual} paginas={paginas} ir={setPagina} />
    </>
  );
}

export default Listado;

Listado.propTypes = {
  titulo: PropTypes.string,
  crear: PropTypes.node,
  columnas: PropTypes.array,
  filas: PropTypes.array,
  renderizar: PropTypes.func,
  mensaje: PropTypes.string,
};
