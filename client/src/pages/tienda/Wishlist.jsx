import { mxn, precio, t } from "../../idioma";
import { Link } from "react-router-dom";
import { FaHeart, FaShoppingCart } from "react-icons/fa";
import Portada from "../../components/Portada";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext.js";
import { useCarrito } from "../../context/CarritoContext.js";

const WishlistPage = () => {
  const {
    dataLoaded,
    loadError,
    wishlist,
    getWishlistData,
    deleteWishlistItem,
    clearWishlist,
    addToCarritoFromWishlist,
    addProductoToCarrito,
  } = useWishlist();
  const { setDataLoaded: recargarCarrito } = useCarrito();
  const [buscar, setBuscar] = useState("");
  const juegos = wishlist.filter((p) => p.nombre.toLowerCase().includes(buscar.toLowerCase()));
  const navigate = useNavigate();

  useEffect(() => {
    getWishlistData();
  }, [getWishlistData]);

  const handleDeleteFromWishlist = (productoId) => {
    deleteWishlistItem(productoId);
  };

  const handleClearWishlist = () => {
    if (window.confirm(t("¿Vaciar tu lista de deseos?"))) clearWishlist();
  };

  const handleAddToCarrito = async (productoId) => {
    if (!(await addProductoToCarrito(productoId))) return;
    recargarCarrito(false);
  };

  const handleAddAllToCarrito = async () => {
    if (!(await addToCarritoFromWishlist())) return;
    recargarCarrito(false);
    navigate("/tienda/carrito");
  };

  if (loadError)
    return (
      <p role="alert">
        {t("No se pudo cargar la información.")} <button onClick={getWishlistData}>{t("Reintentar")}</button>
      </p>
    );
  if (!dataLoaded) return <p role="status">{t("Cargando…")}</p>;
  return (
    <>
      <h1>{t("Mi lista de deseos")}</h1>
      <div className="lista-deseos">
        <aside className="filtros">
          <section>
            <h3>{t("Nombre del producto")}</h3>
            <input
              type="search"
              aria-label={t("Buscar en mi lista")}
              placeholder={t("Buscar")}
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
            />
          </section>
        </aside>
        <section>
          <strong>{t("Resultados encontrados:")} {juegos.length}</strong>
          <div className="guardados">
            {juegos.map((p) => (
              <article key={p.id_producto}>
                <Link to={"/tienda/catalogo/producto/" + p.id_producto}>
                  <Portada src={p.imagen} alt={p.nombre} />
                  {p.nombre}
                </Link>
                <div>
                  <button
                    className="corazon"
                    aria-label={t("Quitar ") + p.nombre}
                    onClick={() => handleDeleteFromWishlist(p.id_producto)}
                  >
                    <FaHeart />
                  </button>
                  <strong>{precio(p.precio)}{mxn}</strong>
                  <button
                    title={t("Añadir al carrito")}
                    aria-label={t("Añadir al carrito ") + p.nombre}
                    onClick={() => handleAddToCarrito(p.id_producto)}
                  >
                    <FaShoppingCart />
                  </button>
                </div>
              </article>
            ))}
          </div>
          {wishlist.length > 0 ? (
            <div className="flex flex-wrap gap-4 mt-6">
              <button className="borde" onClick={handleAddAllToCarrito}>
                {t("Agregar todos al carrito")}
              </button>
              <button className="muted" onClick={handleClearWishlist}>
                {t("Vaciar lista")}
              </button>
            </div>
          ) : (
            <Link className="underline" to="/tienda/catalogo">
              {t("Explorar la tienda")}
            </Link>
          )}
        </section>
      </div>
    </>
  );
};

export default WishlistPage;
