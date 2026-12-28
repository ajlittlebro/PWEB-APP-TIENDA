import { t } from "../../idioma";
import CambioCuenta from "../../components/CambioCuenta";

function CambiarContrasena() {
  return <CambioCuenta campo="contrasena" titulo={t("Cambiar contraseña")} />;
}

export default CambiarContrasena;
