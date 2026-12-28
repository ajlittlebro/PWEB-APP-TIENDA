import { FECHA, precio, t } from "../../idioma";
import { demo } from "../../demo";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaUsers, FaDollarSign, FaCheck, FaShoppingBag } from "react-icons/fa";
import dayjs from "dayjs";
import { getVentasRequest } from "../../api/ventas";
import { getProductosRequest } from "../../api/productos";
import { getUsuariosRequest } from "../../api/usuarios";
import Reporte, { Datos } from "../../components/Reporte";

function Dashboard() {
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [clientes, setClientes] = useState(0);
  const [mensaje, setMensaje] = useState(t("Cargando resumen..."));

  useEffect(() => {
    Promise.all([getProductosRequest(), getVentasRequest(), getUsuariosRequest()]).then(([catalogo, pedidos, usuarios]) => {
      setProductos(catalogo.data);
      setVentas(pedidos.data);
      setClientes(usuarios.data.filter((u) => u.id_rol === 2).length);
      setMensaje("");
    }).catch(() => setMensaje(t("No se pudo cargar el resumen.")));
  }, []);

  if (mensaje) return <p>{mensaje}</p>;
  const dinero = (valor) => precio(valor.toFixed(2));
  const total = ventas.reduce((suma, venta) => suma + venta.total, 0);
  const juegos = new Map();
  ventas.forEach((v) => v.productos.forEach((p) => {
    const juego = juegos.get(p.id_producto) || { nombre: p.nombre, cantidad: 0, total: 0 };
    juego.cantidad += Number(p.cantidad);
    juego.total += p.cantidad * p.precio_unitario;
    juegos.set(p.id_producto, juego);
  }));
  const primero = [...juegos.values()].sort((a, b) => b.cantidad - a.cantidad)[0];
  const columnas = [t("ID venta"), t("Juego"), t("Cuenta"), t("Cantidad"), t("Total"), t("Fecha")];
  const filas = ventas.map((v) => [v.id_venta, v.productos.map((p) => p.nombre).join(", "), v.cliente,
    v.productos.reduce((s, p) => s + Number(p.cantidad), 0), dinero(v.total), dayjs(v.fecha).format(FECHA)]);

  return (
    <>
      <h1>{t("Dashboard")}</h1>
      <div className="indicadores">
        {[[t("Clientes"), clientes, "cuentas", FaUsers], [t("Ingresos"), dinero(total), "ventas", FaDollarSign],
          [t("Total de juegos"), productos.length, "productos", FaCheck], [t("Ventas"), ventas.length, "ventas", FaShoppingBag]].map(([titulo, valor, ruta, Icono]) => (
          <Link key={titulo} to={"/crud/" + ruta}><span>{titulo} <Icono /></span><strong>{valor}</strong></Link>
        ))}
      </div>
      <h2>{t("Ventas recientes")}</h2>
      <div className="resumen-ventas">
        <div className="registros" role="region" aria-label={t("Ventas recientes")} tabIndex={0}>
          <Datos columnas={columnas} filas={filas.slice(0, 9)} minimo={ventas.length ? 9 : 0} />
          {!ventas.length && <p>{t("Todavía no hay ventas.")}</p>}
        </div>
        <div className="destacado">
          <div>{t("Lo más vendido")}<strong>{primero?.nombre || t("Sin ventas")}</strong></div>
          <div>{t("Total generado")}<strong>{dinero(primero?.total || 0)}</strong></div>
          <div>{t("Cantidad vendida")}<strong>{primero?.cantidad || 0}</strong></div>
        </div>
        <div className="opciones">
          <Reporte titulo={t("Ventas")} columnas={columnas} filas={filas} />
          <Link to="/crud/ventas">{t("Ver más")}</Link>
        </div>
      </div>
      <details className="reposicion">
        <summary>{t("Inventario por reponer")}</summary>
        {!productos.some((p) => p.existencia <= 5) && <p>{t("Todos los juegos tienen más de cinco unidades.")}</p>}
        {productos.filter((p) => p.existencia <= 5).map((p) => (
          <Link key={p.id_producto} to={demo ? "/crud/productos" : "/crud/productos/" + p.id_producto}>
            {p.nombre} · {p.nombre_plataforma} · {p.existencia} {t("unidades")}
          </Link>
        ))}
      </details>
    </>
  );
}

export default Dashboard;
