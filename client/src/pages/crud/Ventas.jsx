import { FECHA, precio, t } from "../../idioma";
import { demo } from "../../demo";
import Listado from "../../components/Listado";
import { useState, useEffect } from "react";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { getVentasRequest, updateVentaRequest } from "../../api/ventas";

function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [mensaje, setMensaje] = useState(t("Cargando ventas..."));
  const cargarVentas = async () => {
    try {
      const { data } = await getVentasRequest();
      setVentas(data);
      setMensaje(data.length ? "" : t("Todavía no hay ventas."));
    } catch (error) {
      setMensaje(t("No se pudieron cargar las ventas."));
    }
  };

  useEffect(() => { cargarVentas(); }, []);
  const actualizar = async (id, estado) => {
    try {
      await updateVentaRequest(id, estado);
      await cargarVentas();
      toast.success(t("Envío actualizado"));
    } catch (error) {
      toast.error(t("No se pudo actualizar el envío"));
    }
  };

  const filas = ventas.map((v) => [v.id_venta, v.cliente,
    v.productos.map((p) => p.cantidad + " × " + p.nombre + " · " + p.plataforma).join(", "),
    t(v.metodo), precio(v.total.toFixed(2)), dayjs(v.fecha).format(FECHA), t(v.estado || "Registrado")]);

  return (
    <Listado titulo={t("Ventas")} filas={filas} mensaje={mensaje}
      columnas={[t("Pedido"), t("Cliente"), t("Productos y envío"), t("Pago"), t("Total"), t("Fecha"), t("Estado")]}
      renderizar={(fila) => {
        const v = ventas.find((venta) => venta.id_venta === fila[0]);
        return (
          <tr key={v.id_venta}>
            <td>#{v.id_venta}</td>
            <td>{v.cliente}</td>
            <td>
              {v.productos.map((p) => <p key={p.id_producto}>{p.cantidad} × {p.nombre} · {p.plataforma}</p>)}
              <details><summary className="cursor-pointer text-blue-700">{t("Domicilio")}</summary>
                {v.calle} {v.numcasa}, {v.colonia}, {v.ciudad}, {v.provincia}{t(", CP")} {v.cp}
                {v.entrega && <p>{t(v.envio)} · {dayjs(v.entrega).format(FECHA)}</p>}
              </details>
            </td>
            <td>{t(v.metodo)}</td><td>{fila[4]}</td><td>{fila[5]}</td>
            <td>{v.estado && demo ? t(v.estado) : v.estado ? <select aria-label={t("Estado del pedido ") + v.id_venta} className="border p-2 rounded" value={v.estado}
              onChange={(e) => actualizar(v.id_venta, e.target.value)}>
              <option value="En preparación">{t("En preparación")}</option><option value="Enviado">{t("Enviado")}</option><option value="Entregado">{t("Entregado")}</option>
            </select> : t("Registrado")}</td>
          </tr>
        );
      }} />
  );
}

export default Ventas;
