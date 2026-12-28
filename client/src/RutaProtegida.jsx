import { t } from "./idioma";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { UseAuth } from "./context/AuthContext";

function RutaProtegida() {
  const { loading, isAuthenticated } = UseAuth();
  const { pathname } = useLocation();

  if (loading) return <p>{t("Cargando...")}</p>;
  if (!isAuthenticated)
    return (
      <Navigate
        to={pathname.startsWith("/crud") ? "/crud/login" : "/tienda/login"}
        state={{ desde: pathname }}
        replace
      />
    );
  return <Outlet />;
}

export default RutaProtegida;
