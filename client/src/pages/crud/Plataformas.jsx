import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { usePlataformas } from "../../context/PlataformasContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function Plataformas() {
  const { getPlataformas, plataformas, deletePlataforma } = usePlataformas();

  useEffect(() => {
    getPlataformas();
  }, [getPlataformas]);

  const columns = [
    {
      header: "ID PLATAFORMA",
      accessorKey: "id_plataforma",
    },
    {
      header: "NOMBRE",
      accessorKey: "nombre",
    },
  ];
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const table = useReactTable({
    data: plataformas,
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
    deletePlataforma(id);
  };

  return (
    <Tabla
      titulo="Plataformas"
      crear="/crud/plataformas/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/plataformas/" + row.original.id_plataforma}>Editar</Link>
          <button onClick={() => handleDelete(row.original.id_plataforma)}>Eliminar</button>
        </td>
      )}
    />
  );
}

export default Plataformas;
