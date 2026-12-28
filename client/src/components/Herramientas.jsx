import { t } from "../idioma";
import { demo } from "../demo";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import Reporte from "./Reporte";

export default function Herramientas({ titulo, crear, columnas, filas, filtro, cambiar, cantidad, mostrar }) {
  return (
    <>
      <h1>{titulo}</h1>
      <div className="herramientas">
        {!demo && (typeof crear === "string" ? <Link to={crear}>{t("Crear")}</Link> : crear)}
        <Reporte titulo={titulo} columnas={columnas} filas={filas} />
        <label>
          {t("Mostrar")}
          <select value={cantidad} onChange={(e) => mostrar(Number(e.target.value))}>
            {[10, 20, 30, 40, 50].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          {t("registros")}
        </label>
        <label className="busqueda">
          <input
            type="search"
            placeholder={t("Búsqueda")}
            aria-label={t("Búsqueda")}
            value={filtro}
            onChange={(e) => cambiar(e.target.value)}
          />
          <FaSearch />
        </label>
      </div>
    </>
  );
}

export function Paginacion({ pagina, paginas, ir }) {
  if (paginas <= 1) return null;
  return (
    <div className="paginacion">
      <button disabled={!pagina} onClick={() => ir(0)}>
        «
      </button>
      <button disabled={!pagina} onClick={() => ir(pagina - 1)}>
        {t("Anterior")}
      </button>
      <label>
        {t("Página")}{" "}
        <input
          min="1"
          max={paginas}
          type="number"
          key={pagina}
          defaultValue={pagina + 1}
          onChange={(e) => e.target.value && e.target.validity.valid && ir(Number(e.target.value) - 1)}
        />{" "}
        {t("de")} {paginas}
      </label>
      <button disabled={pagina >= paginas - 1} onClick={() => ir(pagina + 1)}>
        {t("Siguiente")}
      </button>
      <button disabled={pagina >= paginas - 1} onClick={() => ir(paginas - 1)}>
        »
      </button>
    </div>
  );
}

Herramientas.propTypes = {
  titulo: PropTypes.string,
  crear: PropTypes.node,
  columnas: PropTypes.array,
  filas: PropTypes.array,
  filtro: PropTypes.string,
  cambiar: PropTypes.func,
  cantidad: PropTypes.number,
  mostrar: PropTypes.func,
};

Paginacion.propTypes = { pagina: PropTypes.number, paginas: PropTypes.number, ir: PropTypes.func };
