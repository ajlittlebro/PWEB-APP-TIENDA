import { FECHA, t } from "../../idioma";
import Portada from "../../components/Portada";
import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useNoticias } from "../../context/noticiasContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function Noticias() {
  const { getNoticias, noticias, deleteNoticia } = useNoticias();

  useEffect(() => {
    getNoticias();
  }, [getNoticias]);

  const columns = [
    {
      header: t("ID NOTICIA"),
      accessorKey: "id_noticia",
    },
    /*{
      header: "ID USUARIO",
      accessorKey: "id_usuario",
    },
    {
      header: "USUARIO",
      accessorKey: "nombre_usuario",
    },*/
    {
      header: t("USUARIO"),
      accessorFn: (row) => `${row.id_usuario} ${t(row.nombre_usuario)}`,
    },
    {
      header: t("TITULO"),
      accessorFn: (row) => t(row.titulo),
    },
    {
      header: t("DESCRIPCION"),
      accessorFn: (row) => t(row.descripcion),
    },
    {
      header: t("FECHA"),
      accessorKey: "fecha",
      cell: (info) => {
        return dayjs(info.getValue()).format(FECHA);
      },
    },
    {
      header: t("IMAGEN"),
      accessorKey: "imagen",
      cell: (info) => {
        return <Portada src={info.getValue()} alt={t("Imagen")} />;
      },
    },
  ];
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const table = useReactTable({
    data: noticias,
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
    deleteNoticia(id);
  };

  return (
    <Tabla
      titulo={t("Noticias")}
      crear="/crud/noticias/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/noticias/" + row.original.id_noticia}>{t("Editar")}</Link>
          <button onClick={() => handleDelete(row.original.id_noticia)}>{t("Eliminar")}</button>
        </td>
      )}
    />
  );
}

export default Noticias;
