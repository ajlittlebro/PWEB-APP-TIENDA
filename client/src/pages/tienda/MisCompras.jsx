import Portada from "../../components/Portada";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import dayjs from "dayjs";
import { getMisComprasRequest } from "../../api/ventas";

function MisCompras() {
  const [compras, setCompras] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mensaje, setMensaje] = useState("Cargando pedidos...");
  const { state, pathname } = useLocation();
  const [abierto, setAbierto] = useState(state?.pedido || null);

  useEffect(() => {
    getMisComprasRequest().then(({ data }) => {
      setCompras(data);
      setMensaje(data.length ? "" : "Todavía no tienes pedidos.");
    }).catch(() => setMensaje("No se pudieron cargar tus pedidos."));
  }, []);

  const pedidos = compras.filter((v) => String(v.id_venta).includes(busqueda) ||
    v.productos.some((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase())));

return (
    <section className="mis-pedidos">
      <h1 className="titulo">{pathname.endsWith("pedidos") ? "Mis pedidos" : "Mis compras"}</h1>
      {state?.pedido && <p role="status">Compra confirmada · Pedido #{state.pedido}</p>}
      <input type="search" placeholder="Buscar" aria-label="Buscar por juego o pedido" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      {mensaje || (!pedidos.length && <p>Sin resultados.</p>)}
      {pedidos.map((venta) => (
        <article className="pedido" key={venta.id_venta}>
          <div className="fecha-pedido">
            <h2>{new Date(venta.fecha).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })} · #{venta.id_venta}</h2>
            <button className={abierto === venta.id_venta ? "naranja" : "borde"} aria-expanded={abierto === venta.id_venta}
              onClick={() => setAbierto(abierto === venta.id_venta ? null : venta.id_venta)}>Ver detalles</button>
          </div>
          {venta.productos.map((p) => (
            <div className="linea-pedido" key={p.id_producto}>
              <Portada src={p.imagen} alt={p.nombre} />
              <div>
                <span>{venta.estado || "Registrado"}</span>
                <p>{p.nombre} · {p.plataforma}</p>
                <p>{p.cantidad} × ${p.precio_unitario} MXN</p>
              </div>
              <Link className="borde" to={"/tienda/catalogo/producto/" + p.id_producto}>Volver a comprar</Link>
            </div>
          ))}
          {abierto === venta.id_venta && <div className="detalle-pedido">
            <p className="muted">Método de pago</p>
            <p>{venta.metodo} · Pago simulado</p>
            <p className="muted">Domicilio</p>
            <p>{venta.calle} {venta.numcasa}, {venta.colonia}, {venta.ciudad}, {venta.provincia}, CP {venta.cp}, México</p>
            {venta.entrega && <p>Envío {venta.envio} · Entrega estimada {dayjs(venta.entrega).format("DD/MM/YYYY")}</p>}
            <p>Productos: {venta.productos.reduce((suma, p) => suma + p.cantidad, 0)}</p>
            <strong>Total: ${venta.total.toFixed(2)} MXN</strong>
          </div>}
        </article>
      ))}
    </section>
  );
}

export default MisCompras;
