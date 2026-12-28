import { t } from "../../idioma";
import EntradaDemo from "../../components/EntradaDemo";
import { demo } from "../../demo";
import PropTypes from "prop-types";
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation } from "react-router-dom";
import { UseAuth } from "../../context/AuthContext";

function TiendaLogin({ registro = false }) {
  const [visible, setVisible] = useState(false);
  const { signup, signin, isAuthenticated, loading, errors, user } = UseAuth();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();
  const { state } = useLocation();

  if (loading) return <p>{t("Cargando...")}</p>;
  if (isAuthenticated && demo && user.id_rol === 1) return <Navigate replace to="/crud/dashboard" />;
  if (isAuthenticated && !(demo && state?.admin)) return <Navigate replace to={state?.desde || "/tienda/catalogo"} />;
  if (demo) return <EntradaDemo cliente={!isAuthenticated} />;

  return (
    <form className="cuenta ingreso" onSubmit={handleSubmit(registro ? signup : signin)}>
      <h1>{registro ? t("Registrarse") : t("Bienvenido")}</h1>
      {registro && (
        <input
          aria-label={t("Nombre completo")}
          placeholder={t("Nombre completo")}
          required
          maxLength={50}
          autoComplete="name"
          {...register("nombre")}
        />
      )}
      <input
        type="email"
        placeholder={registro ? t("Correo electrónico") : t("Email")}
        aria-label={t("Correo electrónico")}
        required
        maxLength={200}
        autoComplete="email"
        {...register("correo")}
      />
      <div className="clave">
        <input
          aria-label={t("Contraseña")}
          placeholder={t("Contraseña")}
          type={visible ? "text" : "password"}
          required
          minLength={registro ? 6 : 1}
          autoComplete={registro ? "new-password" : "current-password"}
          {...register("contrasena")}
        />
        <button
          type="button"
          aria-label={t("Mostrar contraseña")}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
      {!registro && (
        <Link className="block text-right" to="/tienda/recuperar">
          {t("¿Has olvidado tu contraseña?")}
        </Link>
      )}
      {errors.map((error, i) => (
        <p role="alert" key={i} className="text-orange-300">
          {error}
        </p>
      ))}
      <button disabled={isSubmitting} className="accion">
        {registro ? t("Registrarse") : t("Iniciar sesión")}
      </button>
      <p className="text-center">
        {registro ? t("¿Ya tienes una cuenta?") : t("¿No tienes cuenta?")}{" "}
        <Link state={state} to={registro ? "/tienda/login" : "/tienda/registro"}>
          {registro ? t("Iniciar sesión") : t("Crear cuenta")}
        </Link>
      </p>
    </form>
  );
}

export default TiendaLogin;

TiendaLogin.propTypes = { registro: PropTypes.bool };
