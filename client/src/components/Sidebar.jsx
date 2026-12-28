import { t } from "../idioma";
import AvisoDemo from "./AvisoDemo";
import Idiomas from "./Idiomas";
import { demo } from "../demo";
import PropTypes from "prop-types";
import { Navigate, NavLink, Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FaChartLine,
  FaUser,
  FaBox,
  FaTags,
  FaUsers,
  FaRegNewspaper,
  FaShoppingCart,
  FaCreditCard,
  FaImage,
  FaHome,
  FaGamepad,
  FaLink,
  FaBook,
  FaCode,
  FaStore,
} from "react-icons/fa";
import { UseAuth } from "../context/AuthContext";

const secciones = {
  dashboard: t("Dashboard"),
  usuarios: t("Usuarios"),
  productos: t("Inventario"),
  generos: t("Géneros"),
  cuentas: t("Cuentas"),
  noticias: t("Noticias"),
  ventas: t("Ventas"),
  metodos: t("Métodos de pago"),
  imagenes: t("Imágenes"),
  domicilios: t("Domicilios"),
  plataformas: t("Plataformas"),
  productosgeneros: t("Géneros de productos"),
  editoras: t("Editoras"),
  desarrolladores: t("Desarrolladores"),
};

const iconos = [
  FaChartLine,
  FaUser,
  FaBox,
  FaTags,
  FaUsers,
  FaRegNewspaper,
  FaShoppingCart,
  FaCreditCard,
  FaImage,
  FaHome,
  FaGamepad,
  FaLink,
  FaBook,
  FaCode,
];

function Sidebar({ tablas }) {
  const navigate = useNavigate();
  const { logout } = UseAuth();
  const [, , ruta, id] = useLocation().pathname.split("/");
  const Fondo = tablas[ruta];
  // The demo has no forms: it only shows the tables.
  if (demo && id) return <Navigate to={"/crud/" + ruta} replace />;
  return (
    <div className="admin">
      <aside>
        <nav>
          {Object.entries(secciones).map(([nombre, titulo], i) => {
            const Icono = iconos[i];
            return (
              <NavLink key={nombre} to={"/crud/" + nombre}>
                <Icono />
                {titulo}
              </NavLink>
            );
          })}
          <Link to="/tienda/catalogo">
            <FaStore />
            {t("Volver a la tienda")}
          </Link>
        </nav>
        <NavLink to="/crud/perfil">{t("Cuenta")}</NavLink>
        <button onClick={logout}>{t("Cerrar sesión")}</button>
        <Idiomas />
      </aside>
      <main className={id ? "edicion" : ruta === "perfil" ? "perfil" : ""}>
        <AvisoDemo admin />
        {id ? (
          <>
            {Fondo && (
              <div className="fondo" inert="">
                <Fondo />
              </div>
            )}
            <dialog
              aria-label={secciones[ruta]}
              className="formulario"
              ref={(d) => d && !d.open && d.showModal()}
              onClose={() => navigate("/crud/" + ruta)}
            >
              <Link className="cerrar" aria-label={t("Volver a la tabla")} to={"/crud/" + ruta}>
                ×
              </Link>
              <h1>{secciones[ruta]}</h1>
              <Outlet />
            </dialog>
          </>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
}

export default Sidebar;

Sidebar.propTypes = { tablas: PropTypes.object };
