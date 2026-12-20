import Portada from "../../components/Portada";
import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useProductos } from "../../context/ProductosContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function Productos() {
  const { getProductos, productos, deleteProducto } = useProductos();

  useEffect(() => {
    getProductos();
  }, [getProductos]);

  const columns = [
    {
      header: "ID",
      accessorKey: "id_producto",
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
      header: "EDITORA",
      accessorFn: (row) => `${row.id_editora} ${row.nombre_editora}`,
    },
    {
      header: "DESARROLLADOR",
      accessorFn: (row) => `${row.id_desarrollador} ${row.nombre_desarrollador}`,
    },
    {
      header: "PLATAFORMA",
      accessorFn: (row) => `${row.id_plataforma} ${row.nombre_plataforma}`,
    },
    {
      header: "NOMBRE",
      accessorKey: "nombre",
    },
    {
      header: "PRECIO",
      accessorKey: "precio",
    },
    {
      header: "FECHA DE LANZAMIENTO",
      accessorKey: "fecha_lanzamiento",
      cell: (info) => {
        return dayjs(info.getValue()).format("DD/MM/YYYY");
      },
    },
    {
      header: "EXISTENCIA",
      accessorKey: "existencia",
    },
    {
      header: "DESCRIPCIÓN",
      accessorKey: "descripcion",
    },
    {
      header: "IMAGEN",
      accessorKey: "imagen",
      cell: (info) => <Portada src={info.getValue()} alt={info.row.original.nombre} />,
    },
  ];
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const table = useReactTable({
    data: productos,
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
    deleteProducto(id);
  };

  return (
    <Tabla
      titulo="Inventario"
      crear="/crud/productos/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/productos/" + row.original.id_producto}>Editar</Link>
          <button onClick={() => handleDelete(row.original.id_producto)}>Eliminar</button>
        </td>
      )}
    />
  );
}

export default Productos;
