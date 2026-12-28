import { t } from "../../idioma";
import CambioCuenta from "../../components/CambioCuenta";

function EliminarCuenta() {
  return <CambioCuenta campo="eliminar" titulo={t("Eliminar cuenta")} />;
}

export default EliminarCuenta;
