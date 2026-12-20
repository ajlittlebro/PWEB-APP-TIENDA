import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useProductosGeneros } from "../../context/ProductosGenerosContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function ProductosGeneros() {
  const { getProductosGeneros, productosGeneros, deleteProductoGenero } = useProductosGeneros();

  useEffect(() => {
    getProductosGeneros();
  }, [getProductosGeneros]);

  const columns = [
    {
      header: "ID PRODUCTO",
      accessorKey: "id_producto",
    },
    {
      header: "PRODUCTO",
      accessorKey: "nombre_producto",
    },
    {
      header: "ID GENERO",
      accessorKey: "id_genero",
    },
    {
      header: "GENERO",
      accessorKey: "nombre_genero",
    },
    {
      header: "CREADO",
      accessorKey: "creadaEn",
      cell: (info) => {
        return dayjs(info.getValue()).format("MMM D, YYYY h:mm A");
      },
    },
    {
      header: "ACTUALIZADO",
      accessorKey: "actualizadoEn",
      cell: (info) => {
        return dayjs(info.getValue()).format("MMM D, YYYY h:mm A");
      },
    },
  ];
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const table = useReactTable({
    data: productosGeneros,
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

  const handleDelete = (idproducto, idgenero) => {
    deleteProductoGenero(idproducto, idgenero);
  };

  return (
    <Tabla
      titulo="Géneros de productos"
      crear="/crud/productosgeneros/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={`/crud/productosgeneros/${row.original.id_producto}/${row.original.id_genero}`}>
            Editar
          </Link>
          <button onClick={() => handleDelete(row.original.id_producto, row.original.id_genero)}>
            Eliminar
          </button>
        </td>
      )}
    />
  );
}

export default ProductosGeneros;
