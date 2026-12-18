import { Navigate, Outlet } from "react-router-dom";
import { UseAuth } from "./context/AuthContext";

// Id del rol "Administrador" en la tabla roles (ver server/sql/BDD.sql).
const ID_ROL_ADMIN = 1;

// Solo mejora la experiencia: la API comprueba el rol en cada escritura.
function RutaAdmin() {
  const { user } = UseAuth();

  if (user?.id_rol !== ID_ROL_ADMIN) return <Navigate to="/tienda/catalogo" replace />;

  return <Outlet />;
}

export default RutaAdmin;
