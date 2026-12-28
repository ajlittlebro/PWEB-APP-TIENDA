import { FECHA_HORA, t } from "../../idioma";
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
      header: t("ID PRODUCTO"),
      accessorKey: "id_producto",
    },
    {
      header: t("PRODUCTO"),
      accessorKey: "nombre_producto",
    },
    {
      header: t("ID GENERO"),
      accessorKey: "id_genero",
    },
    {
      header: t("GENERO"),
      accessorFn: (row) => t(row.nombre_genero),
    },
    {
      header: t("CREADO"),
      accessorKey: "creadaEn",
      cell: (info) => {
        return dayjs(info.getValue()).format(FECHA_HORA);
      },
    },
    {
      header: t("ACTUALIZADO"),
      accessorKey: "actualizadoEn",
      cell: (info) => {
        return dayjs(info.getValue()).format(FECHA_HORA);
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
      titulo={t("Géneros de productos")}
      crear="/crud/productosgeneros/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={`/crud/productosgeneros/${row.original.id_producto}/${row.original.id_genero}`}>
            {t("Editar")}
          </Link>
          <button onClick={() => handleDelete(row.original.id_producto, row.original.id_genero)}>
            {t("Eliminar")}
          </button>
        </td>
      )}
    />
  );
}

export default ProductosGeneros;
