import { t } from "../../idioma";
import { demo } from "../../demo";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { UseAuth } from "../../context/AuthContext";

function PerfilEmpleado() {
  const { user, updateCuenta } = UseAuth();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  return (
    <form onSubmit={handleSubmit(updateCuenta)}>
      <h1>{t("Información de mi cuenta")}</h1>
      <label>{t("ID de usuario")}<input readOnly value={user.id || user.id_usuario || ""} /></label>
      <label>{t("Rol")}<input readOnly value="Administrador" /></label>
      <label>{t("Nombre completo")}<input required readOnly={demo} maxLength={50} defaultValue={user.nombre} {...register("nombre")} /></label>
      <label>{t("Correo")}<input readOnly value={user.correo} /></label>
      {!demo && <><div><Link to="/tienda/cuenta/correo">{t("Cambiar correo")}</Link>
        <Link to="/tienda/cuenta/contrasena">{t("Cambiar contraseña")}</Link></div>
      <button disabled={isSubmitting}>{t("Guardar")}</button></>}
    </form>
  );
}

export default PerfilEmpleado;
