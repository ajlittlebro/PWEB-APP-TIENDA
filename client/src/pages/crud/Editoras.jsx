import { t } from "../../idioma";
import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useEditoras } from "../../context/EditorasContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function Editoras() {
  const { getEditoras, editoras, deleteEditora } = useEditoras();

  useEffect(() => {
    getEditoras();
  }, [getEditoras]);

  const columns = [
    {
      header: t("ID EDITORA"),
      accessorKey: "id_editora",
    },
    {
      header: t("NOMBRE"),
      accessorKey: "nombre",
    },
  ];
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const table = useReactTable({
    data: editoras,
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
    deleteEditora(id);
  };

  return (
    <Tabla
      titulo={t("Editoras")}
      crear="/crud/editoras/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/editoras/" + row.original.id_editora}>{t("Editar")}</Link>
          <button onClick={() => handleDelete(row.original.id_editora)}>{t("Eliminar")}</button>
        </td>
      )}
    />
  );
}

export default Editoras;
