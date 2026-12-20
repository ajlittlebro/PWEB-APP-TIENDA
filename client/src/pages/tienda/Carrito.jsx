import Portada from "../../components/Portada";
import { useEffect } from "react";
import { useCarrito } from "../../context/CarritoContext.js";
import { Link } from "react-router-dom";

const CarritoPage = () => {
  const {
    dataLoaded,
    loadError,
    carrito,
    getCarritoData,
    updateCarritoItem,
    deleteCarritoItem,
    clearCarritoData,
  } = useCarrito();

  useEffect(() => {
    getCarritoData();
  }, [getCarritoData]);

  const handleUpdateCarritoItem = async (id_producto, nuevaCantidad) => {
    await updateCarritoItem(id_producto, nuevaCantidad);
  };

  const handleDeleteCarritoItem = async (id_producto) => {
    await deleteCarritoItem(id_producto);
  };

  const handleClearCarrito = async () => {
    if (window.confirm("¿Vaciar tu carrito?")) await clearCarritoData();
  };

  const calcularPrecioTotal = () => {
    return carrito.reduce((total, producto) => total + producto.precio * producto.cantidad, 0);
  };

  if (loadError)
    return (
      <p role="alert">
        No se pudo cargar la información. <button onClick={getCarritoData}>Reintentar</button>
      </p>
    );
  if (!dataLoaded) return <p role="status">Cargando…</p>;
  return (
    <>
      <h1>Mi carrito</h1>
      {!carrito.length ? (
        <Link className="underline" to="/tienda/catalogo">
          Carrito vacío. Volver a la tienda
        </Link>
      ) : (
        <div className="mi-carrito">
          <section>
            {carrito.map((p) => (
              <article key={p.id_producto}>
                <Link to={"/tienda/catalogo/producto/" + p.id_producto}>
                  <Portada src={p.imagen} alt={p.nombre} />
                </Link>
                <div>
                  <strong>{p.nombre}</strong>
                  <p>Plataforma: {p.nombre_plataforma}</p>
                  {p.cantidad > p.existencia && <p role="alert">Disponibles: {p.existencia}</p>}
                </div>
                <div className="unidades">
                  <button
                    aria-label={"Aumentar cantidad de " + p.nombre}
                    disabled={p.cantidad >= p.existencia}
                    onClick={() => handleUpdateCarritoItem(p.id_producto, p.cantidad + 1)}
                  >
                    +
                  </button>
                  {p.cantidad}
                  <button
                    aria-label={"Reducir cantidad de " + p.nombre}
                    disabled={p.cantidad <= 1 || !p.existencia}
                    onClick={() =>
                      handleUpdateCarritoItem(p.id_producto, Math.min(p.cantidad - 1, p.existencia))
                    }
                  >
                    −
                  </button>
                  <strong>${(p.precio * p.cantidad).toFixed(2)}</strong>
                </div>
                <button
                  className="quitar"
                  aria-label={"Eliminar " + p.nombre}
                  onClick={() => handleDeleteCarritoItem(p.id_producto)}
                >
                  ×
                </button>
              </article>
            ))}
          </section>
          <aside>
            {carrito.some((p) => p.cantidad > p.existencia) ? (
              <p role="alert">Reduce las cantidades o retira los productos agotados.</p>
            ) : (
              <Link className="naranja" to="/tienda/checkout">
                Pasar a comprar
              </Link>
            )}
            <p>
              {carrito.reduce((suma, p) => suma + p.cantidad, 0)} productos{" "}
              <span>${calcularPrecioTotal().toFixed(2)}</span>
            </p>
            <p>
              Total: <span>${calcularPrecioTotal().toFixed(2)} MXN</span>
            </p>
            <button onClick={handleClearCarrito} className="muted">
              Vaciar carrito
            </button>
          </aside>
        </div>
      )}
    </>
  );
};

export default CarritoPage;
