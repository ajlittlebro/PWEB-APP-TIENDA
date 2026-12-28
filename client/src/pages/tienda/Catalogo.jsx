import { precio, t } from "../../idioma";
import { useEffect, useState } from "react";
import { getProductosRequest } from "../../api/productos";
import { usePlataformas } from "../../context/PlataformasContext.js";
import { useGeneros } from "../../context/GenerosContext.js";
import { useProductosGeneros } from "../../context/ProductosGenerosContext.js";
import { useWishlist } from "../../context/WishlistContext.js";
import { useCarrito } from "../../context/CarritoContext.js";
import { UseAuth } from "../../context/AuthContext";
import { FaFilter, FaRegHeart, FaShoppingCart, FaTimes } from "react-icons/fa";
import Portada from "../../components/Portada";
import Filtro from "../../components/Filtro";
import Destacados from "../../components/Destacados";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../../css/Tienda.css";

function Catalogo() {
  const { search, hash, key } = useLocation();
  const { user } = UseAuth();
  const navigate = useNavigate();
  const [clasificacion, setClasificacion] = useState("");
  const [mensaje, setMensaje] = useState(t("Cargando catálogo..."));
  const agregar = (accion, id) =>
    user ? accion(id) : navigate("/tienda/login", { state: { desde: "/tienda/catalogo/producto/" + id } });
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroPrecioMin, setFiltroPrecioMin] = useState("");
  const [filtroPrecioMax, setFiltroPrecioMax] = useState("");
  const [filtroPlataformas, setFiltroPlataformas] = useState([]);
  const [filtroGeneros, setFiltroGeneros] = useState([]);
  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroNombrePlataforma, setFiltroNombrePlataforma] = useState("");
  const [ordenSeleccionado, setOrdenSeleccionado] = useState("fechaReciente");
  const { plataformas, getPlataformas } = usePlataformas();
  const { generos, getGeneros } = useGeneros();
  const { getProductosGeneros, productosGeneros } = useProductosGeneros();
  const [filtroNombreGenero, setFiltroNombreGenero] = useState("");
  const { addToWishlistItem } = useWishlist();
  const { addToCarritoItem } = useCarrito();

  useEffect(() => {
    let active = true;
    getProductosRequest()
      .then(({ data }) => {
        if (active) {
          setProductos(data);
          setMensaje("");
        }
      })
      .catch(() => {
        if (active) setMensaje(t("No se pudo cargar el catálogo. Comprueba la conexión con la API."));
      })
      .finally(() => {
        if (active) setCargando(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    getPlataformas();
  }, [getPlataformas]);
  useEffect(() => {
    getGeneros();
  }, [getGeneros]);
  useEffect(() => {
    getProductosGeneros();
  }, [getProductosGeneros]);

  const handlePrecioMinChange = (e) => {
    setFiltroPrecioMin(e.target.value);
  };

  const handlePrecioMaxChange = (e) => {
    setFiltroPrecioMax(e.target.value);
  };

  const handlePlataformaChange = (plataformaId) => {
    const updatedFiltros = [...filtroPlataformas];

    if (updatedFiltros.includes(plataformaId)) {
      updatedFiltros.splice(updatedFiltros.indexOf(plataformaId), 1);
    } else {
      updatedFiltros.push(plataformaId);
    }

    setFiltroPlataformas(updatedFiltros);
  };

  const handleGeneroChange = (generoId) => {
    const updatedFiltros = [...filtroGeneros];

    if (updatedFiltros.includes(generoId)) {
      updatedFiltros.splice(updatedFiltros.indexOf(generoId), 1);
    } else {
      updatedFiltros.push(generoId);
    }

    setFiltroGeneros(updatedFiltros);
  };

  const handleNombreChange = (e) => {
    setFiltroNombre(e.target.value);
  };

  const handleNombrePlataformaChange = (e) => {
    setFiltroNombrePlataforma(e.target.value);
  };

  const handleNombreGeneroChange = (e) => {
    setFiltroNombreGenero(e.target.value);
  };

  const handleOrdenChange = (e) => {
    setOrdenSeleccionado(e.target.value);
  };

  const handleRestablecerFiltros = () => {
    setClasificacion("");
    setFiltroPrecioMin("");
    setFiltroPrecioMax("");
    setFiltroPlataformas([]);
    setFiltroGeneros([]);
    setFiltroNombre("");
    setFiltroNombrePlataforma("");
    setFiltroNombreGenero("");
    setOrdenSeleccionado("fechaReciente");
  };

  useEffect(() => {
    handleRestablecerFiltros();
    const params = new URLSearchParams(search);
    setFiltroNombre(params.get("q") || "");
    if (params.get("genero")) setFiltroGeneros([Number(params.get("genero"))]);
  }, [key, search]);

  useEffect(() => {
    if (hash === "#catalogo" && productos.length) {
      const id = requestAnimationFrame(() => document.getElementById("catalogo")?.scrollIntoView());
      return () => cancelAnimationFrame(id);
    }
  }, [key, hash, productos]);

  const handleAddToWishlist = (productoId) => {
    addToWishlistItem(productoId);
  };

  const ordenarProductos = (productos) => {
    switch (ordenSeleccionado) {
      case "precioAsc":
        return productos.slice().sort((a, b) => a.precio - b.precio);
      case "precioDesc":
        return productos.slice().sort((a, b) => b.precio - a.precio);
      case "fechaReciente":
        return productos
          .slice()
          .sort((a, b) => new Date(b.fecha_lanzamiento) - new Date(a.fecha_lanzamiento));
      case "fechaAntigua":
        return productos
          .slice()
          .sort((a, b) => new Date(a.fecha_lanzamiento) - new Date(b.fecha_lanzamiento));
      case "nombreAZ":
        return productos.slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
      case "nombreZA":
        return productos.slice().sort((a, b) => b.nombre.localeCompare(a.nombre));
      default:
        return productos;
    }
  };

  const filtrarProductos = () => {
    const productosOrdenados = ordenarProductos(productos);

    return productosOrdenados.filter((producto) => {
      const precioMinCondicion = filtroPrecioMin === "" || producto.precio >= parseFloat(filtroPrecioMin);

      const precioMaxCondicion = filtroPrecioMax === "" || producto.precio <= parseFloat(filtroPrecioMax);

      const plataformaCondicion =
        filtroPlataformas.length === 0 || filtroPlataformas.includes(producto.id_plataforma);

      const nombreCondicion =
        filtroNombre === "" || producto.nombre.toLowerCase().includes(filtroNombre.toLowerCase());

      const nombrePlataformaCondicion =
        filtroNombrePlataforma === "" ||
        producto.nombre_plataforma.toLowerCase().includes(filtroNombrePlataforma.toLowerCase());

      const generoCondicion =
        filtroGeneros.length === 0 ||
        productosGeneros
          .filter((pg) => pg.id_producto === producto.id_producto)
          .some((pg) => filtroGeneros.includes(pg.id_genero));

      const nombreGeneroCondicion =
        filtroNombreGenero === "" ||
        productosGeneros
          .filter((pg) => pg.id_producto === producto.id_producto)
          .some((pg) =>
            t(generos.find((genero) => genero.id_genero === pg.id_genero)?.nombre)
              ?.toLowerCase()
              .includes(filtroNombreGenero.toLowerCase()),
          );

      return (
        (!clasificacion || clasificacion === producto.clasificacion) &&
        generoCondicion &&
        precioMinCondicion &&
        precioMaxCondicion &&
        plataformaCondicion &&
        nombreCondicion &&
        nombrePlataformaCondicion &&
        nombreGeneroCondicion
      );
    });
  };

  const destacados = productos
    .slice()
    .sort((a, b) => new Date(b.fecha_lanzamiento) - new Date(a.fecha_lanzamiento));
  const visibles = filtrarProductos();
  const plataformasFiltro = plataformas.map(({ id_plataforma: id, nombre }) => ({
    id,
    nombre,
    cantidad: productos.filter((p) => p.id_plataforma === id).length,
  }));
  const generosFiltro = generos.map(({ id_genero: id, nombre }) => ({
    id,
    nombre: t(nombre),
    cantidad: productosGeneros.filter((pg) => pg.id_genero === id).length,
  }));
  const filtros = [
    [filtroNombre, () => setFiltroNombre("")],
    [filtroPrecioMin && t("Desde {precio}", { precio: precio(filtroPrecioMin) }), () => setFiltroPrecioMin("")],
    [filtroPrecioMax && t("Hasta {precio}", { precio: precio(filtroPrecioMax) }), () => setFiltroPrecioMax("")],
    [filtroNombrePlataforma, () => setFiltroNombrePlataforma("")],
    [filtroNombreGenero, () => setFiltroNombreGenero("")],
    [clasificacion, () => setClasificacion("")],
    ...plataformasFiltro
      .filter((p) => filtroPlataformas.includes(p.id))
      .map((p) => [p.nombre, () => handlePlataformaChange(p.id)]),
    ...generosFiltro
      .filter((g) => filtroGeneros.includes(g.id))
      .map((g) => [g.nombre, () => handleGeneroChange(g.id)]),
  ].filter(([valor]) => valor);

  return (
    <>
      {(cargando || productos.length > 0) && (
        <Destacados
          productos={destacados}
          agregar={(id) => agregar(addToCarritoItem, id)}
          restablecer={handleRestablecerFiltros}
        />
      )}
      <div id="catalogo">
        <aside className="filtros">
          <section>
            <h3>{t("Nombre del producto")}</h3>
            <input
              type="search"
              aria-label={t("Nombre del producto")}
              value={filtroNombre}
              onChange={handleNombreChange}
              placeholder={t("Buscar")}
            />
          </section>
          <section>
            <h3>{t("Precio (MXN)")}</h3>
            <div className="rango">
              <input
                aria-label={t("Precio mínimo")}
                type="number"
                min="0"
                placeholder={t("Mín.")}
                value={filtroPrecioMin}
                onChange={handlePrecioMinChange}
              />
              –{" "}
              <input
                aria-label={t("Precio máximo")}
                type="number"
                min="0"
                placeholder={t("Máx.")}
                value={filtroPrecioMax}
                onChange={handlePrecioMaxChange}
              />
            </div>
          </section>
          <Filtro
            titulo={t("Plataforma")}
            opciones={plataformasFiltro}
            seleccion={filtroPlataformas}
            buscar={filtroNombrePlataforma}
            cambiar={handleNombrePlataformaChange}
            marcar={handlePlataformaChange}
            limite={3}
            cargando={cargando}
          />
          <Filtro
            titulo={t("Género")}
            opciones={generosFiltro}
            seleccion={filtroGeneros}
            buscar={filtroNombreGenero}
            cambiar={handleNombreGeneroChange}
            marcar={handleGeneroChange}
            limite={6}
            cargando={cargando}
          />
          <section>
            <h3>{t("Clasificación")}</h3>
            <select
              aria-label={t("Clasificación")}
              value={clasificacion}
              onChange={(e) => setClasificacion(e.target.value)}
            >
              <option value="">{t("Todas")}</option>
              {[...new Set(productos.map((p) => p.clasificacion))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </section>
        </aside>
        <section className="min-w-0">
          <div className="seleccion">
            {filtros.map(([valor, quitar], i) => (
              <button key={i} onClick={quitar}>
                {valor}
                <FaTimes />
              </button>
            ))}
            <button onClick={handleRestablecerFiltros}>{t("Restablecer todos los filtros")}</button>
          </div>
          <div className="orden">
            <span aria-live="polite">{t("Resultados encontrados:")} {visibles.length}</span>
            <label>
              <FaFilter />
              <select aria-label={t("Ordenar por")} value={ordenSeleccionado} onChange={handleOrdenChange}>
                <option value="precioAsc">{t("Precio: de bajo a alto")}</option>
                <option value="precioDesc">{t("Precio: de alto a bajo")}</option>
                <option value="fechaReciente">{t("Fecha: el más reciente primero")}</option>
                <option value="fechaAntigua">{t("Fecha: el más antiguo primero")}</option>
                <option value="nombreAZ">{t("Título: A-Z")}</option>
                <option value="nombreZA">{t("Título: Z-A")}</option>
              </select>
            </label>
          </div>
          {cargando ? (
            <p className="sr-only" role="status">
              {mensaje}
            </p>
          ) : (
            mensaje || (!visibles.length && <p>{t("Sin resultados. Prueba otros filtros.")}</p>)
          )}
          <div className="juegos">
            {/* Same size as the games, so that nothing moves when they arrive. */}
            {cargando &&
              Array.from({ length: 10 }, (_, i) => (
                <article className="hueco" key={i} aria-hidden="true">
                  <a>
                    <span className="sin-imagen" />
                    <small>&nbsp;</small>
                    <span>&nbsp;</span>
                  </a>
                  <div>
                    <strong>&nbsp;</strong>
                  </div>
                </article>
              ))}
            {visibles.map((p) => (
              <article key={p.id_producto}>
                <Link to={"/tienda/catalogo/producto/" + p.id_producto}>
                  <Portada src={p.imagen} alt={p.nombre} />
                  <small>{p.existencia ? t("JUEGO FÍSICO") : t("AGOTADO")}</small>
                  <span title={p.nombre + " · " + p.nombre_plataforma}>{p.nombre}</span>
                </Link>
                <div>
                  <button
                    className="corazon"
                    title={t("Añadir a la lista de deseos")}
                    aria-label={t("Añadir a deseos ") + p.nombre}
                    onClick={() => agregar(handleAddToWishlist, p.id_producto)}
                  >
                    <FaRegHeart />
                  </button>
                  <button
                    className="carrito-rapido"
                    disabled={!p.existencia}
                    title={t("Añadir al carrito")}
                    aria-label={t("Añadir al carrito ") + p.nombre}
                    onClick={() => agregar(addToCarritoItem, p.id_producto)}
                  >
                    <FaShoppingCart />
                  </button>
                  <strong>{precio(p.precio)}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export default Catalogo;
