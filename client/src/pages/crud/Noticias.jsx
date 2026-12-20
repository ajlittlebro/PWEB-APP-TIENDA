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
      header: "ID NOTICIA",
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
      header: "USUARIO",
      accessorFn: (row) => `${row.id_usuario} ${row.nombre_usuario}`,
    },
    {
      header: "TITULO",
      accessorKey: "titulo",
    },
    {
      header: "DESCRIPCION",
      accessorKey: "descripcion",
    },
    {
      header: "FECHA",
      accessorKey: "fecha",
      cell: (info) => {
        return dayjs(info.getValue()).format("DD/MM/YYYY");
      },
    },
    {
      header: "IMAGEN",
      accessorKey: "imagen",
      cell: (info) => {
        return <Portada src={info.getValue()} alt="Imagen" />;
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
      titulo="Noticias"
      crear="/crud/noticias/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/noticias/" + row.original.id_noticia}>Editar</Link>
          <button onClick={() => handleDelete(row.original.id_noticia)}>Eliminar</button>
        </td>
      )}
    />
  );
}

export default Noticias;
