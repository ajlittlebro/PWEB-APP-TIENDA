import Portada from "../../components/Portada";
import React, { useEffect, useState } from "react";
import { getProductoRequest } from "../../api/productos";
import { getImagenesRequest } from "../../api/imagenes";
import { getProductosGenerosRequest } from "../../api/prodgen";
import { UseAuth } from "../../context/AuthContext";
import { Link, useParams, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useWishlist } from "../../context/WishlistContext.js";
import { useCarrito } from "../../context/CarritoContext.js";

dayjs.extend(utc);

function ProductoDetalle() {
  const { user } = UseAuth();
  const navigate = useNavigate();
  const [imagenes, setImagenes] = useState([]);
  const [imagen, setImagen] = useState("");
  const [generos, setGeneros] = useState([]);
  const agregar = async (accion, comprar) => {
    if (!user) return navigate("/tienda/login", { state: { desde: "/tienda/catalogo/producto/" + id } });
    if ((await accion(producto.id_producto)) && comprar) navigate("/tienda/checkout");
  };
  const { id } = useParams();

  const { addToWishlistItem } = useWishlist();
  const { addToCarritoItem } = useCarrito();
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setError(null);
    setLoading(true);
    const fetchProducto = async () => {
      try {
        const { data: productoData } = await getProductoRequest(id);
        if (!active) return;
        setProducto(productoData);
        const [galeria, relaciones] = await Promise.all([getImagenesRequest(), getProductosGenerosRequest()]);
        if (!active) return;
        const fotos = galeria.data.filter((i) => i.id_producto === Number(id)).map((i) => i.imagen);
        const lista = [...new Set([productoData?.imagen, ...fotos].filter(Boolean))];
        setImagenes(lista);
        setImagen(lista[0]);
        setGeneros(relaciones.data.filter((g) => g.id_producto === Number(id)));
        setLoading(false);
      } catch (error) {
        if (!active) return;
        console.error(error);
        setError("Error al cargar el producto.");
        setLoading(false);
      }
    };

    fetchProducto();
    return () => {
      active = false;
    };
  }, [id]);

  const visor = React.useRef(null);
  const abrir = (foto) => {
    setImagen(foto);
    visor.current.showModal();
  };

  if (loading) return <p>Cargando...</p>;
  if (error || !producto) return <p>{error || "No se encontró el producto."}</p>;

  return (
    <div className="ficha">
      <section>
        <div className="descripcion">
          <button onClick={() => abrir(imagen)} disabled={!imagen} aria-label="Ampliar portada">
            <Portada src={imagen} alt={producto.nombre} />
          </button>
          <div>
            <h1>
              {producto.nombre} ({producto.nombre_plataforma})
            </h1>
            <div className="estrellas" aria-hidden="true">
              ★★★★★
            </div>
            <p>{producto.descripcion}</p>
          </div>
        </div>
        <div className="galeria">
          {imagenes.map((foto, i) => (
            <button key={foto} onClick={() => abrir(foto)}>
              <Portada src={foto} alt={"Vista " + (i + 1)} />
            </button>
          ))}
        </div>
        <p className="muted">Géneros</p>
        {generos.length
          ? generos.map((g, i) => (
              <span key={g.id_genero}>
                {i > 0 && ", "}
                <Link className="underline" to={"/tienda/catalogo?genero=" + g.id_genero + "#catalogo"}>
                  {g.nombre_genero}
                </Link>
              </span>
            ))
          : "Sin género asignado"}
        <dialog ref={visor} onClick={() => visor.current.close()}>
          <button aria-label="Cerrar imagen">×</button>
          <Portada src={imagen} alt={producto.nombre} />
        </dialog>
      </section>
      <div className="precio-ficha">
        Plataforma:<p>{producto.nombre_plataforma}</p>
        <strong>${producto.precio}</strong>
        <small>JUEGO FÍSICO</small>
      </div>
      <aside>
        <button
          className="naranja"
          disabled={!producto.existencia}
          onClick={() => agregar(addToCarritoItem, true)}
        >
          Cómpralo ahora
        </button>
        <button className="borde" disabled={!producto.existencia} onClick={() => agregar(addToCarritoItem)}>
          Añadir al carrito
        </button>
        <button className="borde" onClick={() => agregar(addToWishlistItem)}>
          Añadir a la lista de deseos
        </button>
        <dl>
          <div>
            <dt>Desarrollador</dt>
            <dd>{producto.nombre_desarrollador}</dd>
          </div>
          <div>
            <dt>Editora</dt>
            <dd>{producto.nombre_editora}</dd>
          </div>
          <div>
            <dt>Fecha de lanzamiento</dt>
            <dd>{dayjs(producto.fecha_lanzamiento).format("DD/MM/YY")}</dd>
          </div>
          <div>
            <dt>Clasificación</dt>
            <dd>{producto.clasificacion}</dd>
          </div>
          <div>
            <dt>Existencias</dt>
            <dd>{producto.existencia || "Agotado"}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}

export default ProductoDetalle;
