import { t } from "../idioma";
import { demo } from "../demo";
import PropTypes from "prop-types";
import { flexRender } from "@tanstack/react-table";
import Herramientas, { Paginacion } from "./Herramientas";

function Tabla({ titulo, crear, table, acciones }) {
  const { pagination, globalFilter } = table.getState();
  const celdas = (fila) =>
    fila.getVisibleCells().map((celda) => flexRender(celda.column.columnDef.cell, celda.getContext()));
  return (
    <>
      <Herramientas
        titulo={titulo}
        crear={crear}
        filtro={globalFilter}
        cambiar={table.setGlobalFilter}
        cantidad={pagination.pageSize}
        mostrar={table.setPageSize}
        columnas={table.getVisibleLeafColumns().map((columna) => columna.columnDef.header)}
        filas={table.getSortedRowModel().rows.map(celdas)}
      />
      <div className="registros" role="region" aria-label={titulo} tabIndex={0}>
        <table>
          <thead>
            {table.getHeaderGroups().map((grupo) => (
              <tr key={grupo.id}>
                {grupo.headers.map(({ id, column }) => (
                  <th key={id}>
                    <button onClick={column.getToggleSortingHandler()}>
                      {column.columnDef.header}
                      {{ asc: " ↑", desc: " ↓" }[column.getIsSorted()]}
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {celdas(row).map((dato, i) => (
                  <td key={i}>{dato}</td>
                ))}
                {!demo && acciones(row)}
              </tr>
            ))}
          </tbody>
        </table>
        {!table.getRowModel().rows.length && <p>{t("Sin registros.")}</p>}
      </div>
      <Paginacion pagina={pagination.pageIndex} paginas={table.getPageCount()} ir={table.setPageIndex} />
    </>
  );
}

export default Tabla;

Tabla.propTypes = {
  titulo: PropTypes.string,
  crear: PropTypes.node,
  table: PropTypes.object,
  acciones: PropTypes.func,
};
