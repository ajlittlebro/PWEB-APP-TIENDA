import { t } from "../../idioma";
import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useDesarrolladores } from "../../context/DesarrolladoresContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function Desarrolladores() {
  const { getDesarrolladores, desarrolladores, deleteDesarrollador } = useDesarrolladores();

  useEffect(() => {
    getDesarrolladores();
  }, [getDesarrolladores]);

  const columns = [
    {
      header: t("ID DESARROLLADOR"),
      accessorKey: "id_desarrollador",
    },
    {
      header: t("NOMBRE"),
      accessorKey: "nombre",
    },
  ];
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const table = useReactTable({
    data: desarrolladores,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      globalFilter: filtering,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFiltering,
  });

  const handleDelete = (id) => {
    deleteDesarrollador(id);
  };

  return (
    <Tabla
      titulo={t("Desarrolladores")}
      crear="/crud/desarrolladores/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/desarrolladores/" + row.original.id_desarrollador}>{t("Editar")}</Link>
          <button onClick={() => handleDelete(row.original.id_desarrollador)}>{t("Eliminar")}</button>
        </td>
      )}
    />
  );
}

export default Desarrolladores;
