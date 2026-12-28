import { t } from "../idioma";
import AvisoDemo from "./AvisoDemo";
import { demo } from "../demo";
import { NavLink, Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaGamepad, FaSearch } from "react-icons/fa";
import { UseAuth } from "../context/AuthContext";
import Footer from "./Footer";
import Idiomas from "./Idiomas";

export function Logo() {
  return <Link className="logo" to="/tienda/catalogo" aria-label={t("Inicio")}><FaGamepad /></Link>;
}

function Navbar() {
  const { user, logout } = UseAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [buscar, setBuscar] = useState("");

  useEffect(() => {
    setBuscar(new URLSearchParams(search).get("q") || "");
    window.scrollTo(0, 0);
  }, [pathname, search]);

  const enviar = (e) => {
    e.preventDefault();
    navigate("/tienda/catalogo?q=" + encodeURIComponent(buscar.trim()) + "#catalogo");
  };

  return (
    <div className="tienda">
      <AvisoDemo />
      <header className="cabecera">
        <div>
          <Logo />
          <Link className="marca" to="/tienda/catalogo">TIENDA</Link>
          <form onSubmit={enviar} role="search">
            <button aria-label={t("Buscar en la tienda")}><FaSearch /></button>
            <input type="search" aria-label={t("Buscar videojuego")} placeholder={t("Buscar")} value={buscar} onChange={(e) => setBuscar(e.target.value)} />
          </form>
          <nav>
            <Link to="/tienda/pedidos">{t("Pedidos")}</Link>
            <Link to="/tienda/wishlist">{t("Lista de deseos")}</Link>
            <Link to="/tienda/carrito">{t("Carrito")}</Link>
            {user?.id_rol === 1 && <Link to="/crud/dashboard">{t("Administración")}</Link>}
            {user ? <button onClick={logout}>{t("Cerrar sesión")}</button> : <Link to="/tienda/login">{demo ? t("Entrar") : t("Iniciar sesión / Registrarse")}</Link>}
            <Idiomas />
          </nav>
        </div>
      </header>
      <nav className="menu">
        <NavLink to="/tienda/catalogo">{t("Tienda")}</NavLink>
        <NavLink to="/tienda/sobrenosotros">{t("Sobre nosotros")}</NavLink>
        <NavLink to="/tienda/noticias">{t("Noticias")}</NavLink>
        <NavLink to="/tienda/cuenta">{t("Mi cuenta")}</NavLink>
        <NavLink to="/tienda/soporte">{t("Soporte")}</NavLink>
      </nav>
      <main><Outlet /></main>
      <Footer logo={<Logo />} />
    </div>
  );
}

export default Navbar;
