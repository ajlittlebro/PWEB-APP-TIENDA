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
      header: t("ID"),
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
      header: t("EDITORA"),
      accessorFn: (row) => `${row.id_editora} ${row.nombre_editora}`,
    },
    {
      header: t("DESARROLLADOR"),
      accessorFn: (row) => `${row.id_desarrollador} ${row.nombre_desarrollador}`,
    },
    {
      header: t("PLATAFORMA"),
      accessorFn: (row) => `${row.id_plataforma} ${row.nombre_plataforma}`,
    },
    {
      header: t("NOMBRE"),
      accessorKey: "nombre",
    },
    {
      header: t("PRECIO"),
      accessorKey: "precio",
    },
    {
      header: t("FECHA DE LANZAMIENTO"),
      accessorKey: "fecha_lanzamiento",
      cell: (info) => {
        return dayjs(info.getValue()).format(FECHA);
      },
    },
    {
      header: t("EXISTENCIA"),
      accessorKey: "existencia",
    },
    {
      header: t("DESCRIPCIÓN"),
      accessorFn: (row) => t(row.descripcion),
    },
    {
      header: t("IMAGEN"),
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
      titulo={t("Inventario")}
      crear="/crud/productos/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/productos/" + row.original.id_producto}>{t("Editar")}</Link>
          <button onClick={() => handleDelete(row.original.id_producto)}>{t("Eliminar")}</button>
        </td>
      )}
    />
  );
}

export default Productos;
