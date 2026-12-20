import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import { getUsuariosRequest } from "../../api/usuarios";
import { getVentasRequest } from "../../api/ventas";
import Listado from "../../components/Listado";

function Consultas({ cuentas }) {
  const [filas, setFilas] = useState([]);
  const [mensaje, setMensaje] = useState("Cargando...");
  useEffect(() => {
    async function cargar() {
      try {
        const { data } = await getVentasRequest();
        if (cuentas) {
          const usuarios = await getUsuariosRequest();
          setFilas(
            usuarios.data
              .filter((u) => u.id_rol === 2)
              .map((u) => [
                u.id_usuario,
                u.nombre,
                u.correo,
                data.find((v) => v.id_usuario === u.id_usuario)?.id_venta || "—",
              ]),
          );
        } else {
          setFilas(data.map((v) => [v.id_venta, v.calle, v.numcasa, v.colonia, v.ciudad, v.provincia, v.cp]));
        }
        setMensaje("");
      } catch {
        setMensaje("No se pudieron cargar los datos.");
      }
    }
    cargar();
  }, [cuentas]);

  return (
    <Listado
      titulo={cuentas ? "Cuentas" : "Domicilios"}
      mensaje={mensaje}
      filas={filas}
      columnas={
        cuentas
          ? ["ID", "Nombre completo", "Correo electrónico", "Último pedido"]
          : ["ID pedido", "Calle", "No. casa", "Colonia", "Ciudad", "Provincia", "CP"]
      }
    />
  );
}

export default Consultas;

Consultas.propTypes = { cuentas: PropTypes.bool };
