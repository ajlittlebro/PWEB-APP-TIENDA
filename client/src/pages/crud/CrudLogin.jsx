import { t } from "../../idioma";
import { demo } from "../../demo";
import { useForm } from "react-hook-form";
import { UseAuth } from "../../context/AuthContext";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useEffect } from "react";

function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const { signin, errors: signinErrors, isAuthenticated, user } = UseAuth();
  const navigate = useNavigate();
  const onSubmit = handleSubmit((data) => {
    signin(data);
  });

  useEffect(() => {
    if (isAuthenticated && (!demo || user?.id_rol === 1))
      navigate(user?.id_rol === 1 ? "/crud/dashboard" : "/tienda/catalogo", { replace: true });
  }, [isAuthenticated, navigate, user?.id_rol]);

  if (demo) return <Navigate to="/tienda/login" state={{ admin: true }} replace />;

  return (
    <div className="entrada">
      <div className="max-w-md w-full space-y-8">
        {signinErrors.map((error, i) => (
          <div key={i} className="text-red-500">
            {error}
          </div>
        ))}
        <p className="flex items-center justify-center">{t("LOGIN")}</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-6">
          <input
            aria-label={t("Correo")}
            autoComplete="email"
            type="email"
            {...register("correo", { required: true })}
            placeholder={t("Correo")}
            className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
          />
          {errors.correo && <p className="text-red-500">{t("Correo es requerido")}</p>}
          <input
            aria-label={t("Contraseña")}
            autoComplete="current-password"
            type="password"
            {...register("contrasena", { required: true })}
            placeholder={t("Contraseña")}
            className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
          />
          {errors.contrasena && <p className="text-red-500">{t("Contraseña es requerido")}</p>}
          <button
            type="submit"
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {t("Iniciar sesión")}
          </button>
        </form>
        <Link className="block text-center text-blue-700" to="/tienda/catalogo">
          {t("Volver a la tienda")}
        </Link>
      </div>
    </div>
  );
}

export default Login;
