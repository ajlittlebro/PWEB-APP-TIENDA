import AvisoDemo from "./AvisoDemo";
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
  dashboard: "Dashboard",
  usuarios: "Usuarios",
  productos: "Inventario",
  generos: "Géneros",
  cuentas: "Cuentas",
  noticias: "Noticias",
  ventas: "Ventas",
  metodos: "Métodos de pago",
  imagenes: "Imágenes",
  domicilios: "Domicilios",
  plataformas: "Plataformas",
  productosgeneros: "Géneros de productos",
  editoras: "Editoras",
  desarrolladores: "Desarrolladores",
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
            Volver a la tienda
          </Link>
        </nav>
        <NavLink to="/crud/perfil">Cuenta</NavLink>
        <button onClick={logout}>Cerrar sesión</button>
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
              <Link className="cerrar" aria-label="Volver a la tabla" to={"/crud/" + ruta}>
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
