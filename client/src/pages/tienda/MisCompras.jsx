import { FECHA, mxn, precio, region, t } from "../../idioma";
import Portada from "../../components/Portada";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import dayjs from "dayjs";
import { getMisComprasRequest } from "../../api/ventas";

function MisCompras() {
  const [compras, setCompras] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mensaje, setMensaje] = useState(t("Cargando pedidos..."));
  const { state, pathname } = useLocation();
  const [abierto, setAbierto] = useState(state?.pedido || null);

  useEffect(() => {
    getMisComprasRequest().then(({ data }) => {
      setCompras(data);
      setMensaje(data.length ? "" : t("Todavía no tienes pedidos."));
    }).catch(() => setMensaje(t("No se pudieron cargar tus pedidos.")));
  }, []);

  const pedidos = compras.filter((v) => String(v.id_venta).includes(busqueda) ||
    v.productos.some((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase())));

return (
    <section className="mis-pedidos">
      <h1 className="titulo">{pathname.endsWith("pedidos") ? t("Mis pedidos") : t("Mis compras")}</h1>
      {state?.pedido && <p role="status">{t("Compra confirmada · Pedido #")}{state.pedido}</p>}
      <input type="search" placeholder={t("Buscar")} aria-label={t("Buscar por juego o pedido")} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      {mensaje || (!pedidos.length && <p>{t("Sin resultados.")}</p>)}
      {pedidos.map((venta) => (
        <article className="pedido" key={venta.id_venta}>
          <div className="fecha-pedido">
            <h2>{new Date(venta.fecha).toLocaleDateString(region, { day: "numeric", month: "long", year: "numeric" })} · #{venta.id_venta}</h2>
            <button className={abierto === venta.id_venta ? "naranja" : "borde"} aria-expanded={abierto === venta.id_venta}
              onClick={() => setAbierto(abierto === venta.id_venta ? null : venta.id_venta)}>{t("Ver detalles")}</button>
          </div>
          {venta.productos.map((p) => (
            <div className="linea-pedido" key={p.id_producto}>
              <Portada src={p.imagen} alt={p.nombre} />
              <div>
                <span>{t(venta.estado || "Registrado")}</span>
                <p>{p.nombre} · {p.plataforma}</p>
                <p>{p.cantidad} × {precio(p.precio_unitario)}{mxn}</p>
              </div>
              <Link className="borde" to={"/tienda/catalogo/producto/" + p.id_producto}>{t("Volver a comprar")}</Link>
            </div>
          ))}
          {abierto === venta.id_venta && <div className="detalle-pedido">
            <p className="muted">{t("Método de pago")}</p>
            <p>{t(venta.metodo)} {t("· Pago simulado")}</p>
            <p className="muted">{t("Domicilio")}</p>
            <p>{venta.calle} {venta.numcasa}, {venta.colonia}, {venta.ciudad}, {venta.provincia}{t(", CP")} {venta.cp}{t(", México")}</p>
            {venta.entrega && <p>{t("Envío")} {t(venta.envio)} {t("· Entrega estimada")} {dayjs(venta.entrega).format(FECHA)}</p>}
            <p>{t("Productos:")} {venta.productos.reduce((suma, p) => suma + p.cantidad, 0)}</p>
            <strong>{t("Total:")} {precio(venta.total.toFixed(2))}{mxn}</strong>
          </div>}
        </article>
      ))}
    </section>
  );
}

export default MisCompras;
