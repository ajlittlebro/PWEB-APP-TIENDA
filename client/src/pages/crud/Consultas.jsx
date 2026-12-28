import { t } from "../../idioma";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import { getUsuariosRequest } from "../../api/usuarios";
import { getVentasRequest } from "../../api/ventas";
import Listado from "../../components/Listado";

function Consultas({ cuentas }) {
  const [filas, setFilas] = useState([]);
  const [mensaje, setMensaje] = useState(t("Cargando..."));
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
        setMensaje(t("No se pudieron cargar los datos."));
      }
    }
    cargar();
  }, [cuentas]);

  return (
    <Listado
      titulo={cuentas ? t("Cuentas") : t("Domicilios")}
      mensaje={mensaje}
      filas={filas}
      columnas={
        cuentas
          ? [t("ID"), t("Nombre completo"), t("Correo electrónico"), t("Último pedido")]
          : [t("ID pedido"), t("Calle"), t("No. casa"), t("Colonia"), t("Ciudad"), t("Provincia"), t("CP")]
      }
    />
  );
}

export default Consultas;

Consultas.propTypes = { cuentas: PropTypes.bool };
