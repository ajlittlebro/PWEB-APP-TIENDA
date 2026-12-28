import { t } from "../idioma";
import { demo } from "../demo";
import PropTypes from "prop-types";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { UseAuth } from "../context/AuthContext";

function CambioCuenta({ campo, titulo }) {
  const { user, updateCuenta, deleteCuenta } = UseAuth();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();
  const navigate = useNavigate();
  const eliminar = campo === "eliminar";
  const onSubmit = handleSubmit(async (data) => {
    if (eliminar) {
      if (await deleteCuenta(data)) navigate("/tienda/catalogo", { replace: true });
    } else if (await updateCuenta(data)) navigate("/tienda/cuenta");
  });

  if (demo) return <Navigate to="/tienda/cuenta" replace />;

  return (
    <form className="cuenta space-y-5" onSubmit={onSubmit}>
      <h1 className="font-bold text-2xl">{t("Mi cuenta")}</h1>
      {campo !== "contrasena" && (
        <p className="break-all">
          {t("Correo electrónico actual")}
          <br />
          {user.correo}
        </p>
      )}
      {campo === "correo" && (
        <label>
          {t("Nuevo correo")}
          <input type="email" required maxLength={200} {...register("correo")} />
        </label>
      )}
      {campo === "contrasena" && (
        <label>
          {t("Nueva contraseña")}
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            {...register("contrasena")}
          />
        </label>
      )}
      <label>
        {t("Contraseña actual")}
        <input type="password" required autoComplete="current-password" {...register("actual")} />
      </label>
      {eliminar && (
        <label className="text-red-200">
          <input type="checkbox" required /> {t("Entiendo que perderé el acceso y se borrarán mi carrito y mi lista de deseos. Los registros de venta y envío se conservarán.")}
        </label>
      )}
      <button className="accion" disabled={isSubmitting}>
        {eliminar ? titulo : t("Confirmar cambio")}
      </button>
      <Link to="/tienda/cuenta" className="block text-center">
        {t("Cancelar")}
      </Link>
    </form>
  );
}

export default CambioCuenta;

CambioCuenta.propTypes = { campo: PropTypes.string, titulo: PropTypes.string };
