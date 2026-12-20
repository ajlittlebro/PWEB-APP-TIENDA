import Portada from "../../components/Portada";
import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useImagenes } from "../../context/ImagenesContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function Imagenes() {
  const { getImagenes, imagenes, deleteImagen } = useImagenes();

  useEffect(() => {
    getImagenes();
  }, [getImagenes]);

  const columns = [
    {
      header: "ID IMAGEN",
      accessorKey: "id_imagen",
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
      header: "PRODUCTO",
      accessorFn: (row) => `${row.id_producto} ${row.nombre_producto}`,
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
    data: imagenes,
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
    deleteImagen(id);
  };

  return (
    <Tabla
      titulo="Imágenes"
      crear="/crud/imagenes/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/imagenes/" + row.original.id_imagen}>Editar</Link>
          <button onClick={() => handleDelete(row.original.id_imagen)}>Eliminar</button>
        </td>
      )}
    />
  );
}

export default Imagenes;
