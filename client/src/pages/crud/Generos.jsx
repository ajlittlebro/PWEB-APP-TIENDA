import { t } from "../../idioma";
import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useGeneros } from "../../context/GenerosContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function Generos() {
  const { getGeneros, generos, deleteGenero } = useGeneros();

  useEffect(() => {
    getGeneros();
  }, [getGeneros]);

  const columns = [
    {
      header: t("ID GENERO"),
      accessorKey: "id_genero",
    },
    {
      header: t("NOMBRE"),
      accessorFn: (row) => t(row.nombre),
    },
  ];
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const table = useReactTable({
    data: generos,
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
    deleteGenero(id);
  };

  return (
    <Tabla
      titulo={t("Géneros")}
      crear="/crud/generos/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/generos/" + row.original.id_genero}>{t("Editar")}</Link>
          <button onClick={() => handleDelete(row.original.id_genero)}>{t("Eliminar")}</button>
        </td>
      )}
    />
  );
}

export default Generos;
