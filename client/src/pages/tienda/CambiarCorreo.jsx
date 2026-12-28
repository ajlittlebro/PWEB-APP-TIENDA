import { t } from "../../idioma";
import CambioCuenta from "../../components/CambioCuenta";

function CambiarCorreo() {
  return <CambioCuenta campo="correo" titulo={t("Cambiar correo")} />;
}

export default CambiarCorreo;
