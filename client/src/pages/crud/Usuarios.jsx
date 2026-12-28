import { t } from "../../idioma";
import Tabla from "../../components/Tabla";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useUsuarios } from "../../context/UsuariosContext.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../css/Tablas.css";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
function Usuarios() {
  const { getUsuarios, usuarios, deleteUsuario } = useUsuarios();

  useEffect(() => {
    getUsuarios();
  }, [getUsuarios]);

  const columns = [
    {
      header: t("ID USUARIO"),
      accessorKey: "id_usuario",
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
      header: t("ROL"),
      accessorFn: (row) => `${row.id_rol} ${t(row.rol)}`,
    },
    {
      header: t("NOMBRE"),
      accessorKey: "nombre",
    },
    {
      header: t("CORREO"),
      accessorKey: "correo",
    },
  ];
  const [sorting, setSorting] = useState([]);
  const [filtering, setFiltering] = useState("");
  const table = useReactTable({
    data: usuarios,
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
    deleteUsuario(id);
  };

  return (
    <Tabla
      titulo={t("Usuarios")}
      crear="/crud/usuarios/crear"
      table={table}
      acciones={(row) => (
        <td className="acciones">
          <Link to={"/crud/usuarios/" + row.original.id_usuario}>{t("Editar")}</Link>
          <button onClick={() => handleDelete(row.original.id_usuario)}>{t("Eliminar")}</button>
        </td>
      )}
    />
  );
}

export default Usuarios;
