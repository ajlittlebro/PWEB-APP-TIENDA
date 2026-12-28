import { demo } from "../../demo";
import Listado from "../../components/Listado";
import { useState, useEffect } from "react";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { getVentasRequest, updateVentaRequest } from "../../api/ventas";

function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [mensaje, setMensaje] = useState("Cargando ventas...");
  const cargarVentas = async () => {
    try {
      const { data } = await getVentasRequest();
      setVentas(data);
      setMensaje(data.length ? "" : "Todavía no hay ventas.");
    } catch (error) {
      setMensaje("No se pudieron cargar las ventas.");
    }
  };

  useEffect(() => { cargarVentas(); }, []);
  const actualizar = async (id, estado) => {
    try {
      await updateVentaRequest(id, estado);
      await cargarVentas();
      toast.success("Envío actualizado");
    } catch (error) {
      toast.error("No se pudo actualizar el envío");
    }
  };

  const filas = ventas.map((v) => [v.id_venta, v.cliente,
    v.productos.map((p) => p.cantidad + " × " + p.nombre + " · " + p.plataforma).join(", "),
    v.metodo, "$" + v.total.toFixed(2), dayjs(v.fecha).format("DD/MM/YYYY"), v.estado || "Registrado"]);

  return (
    <Listado titulo="Ventas" filas={filas} mensaje={mensaje}
      columnas={["Pedido", "Cliente", "Productos y envío", "Pago", "Total", "Fecha", "Estado"]}
      renderizar={(fila) => {
        const v = ventas.find((venta) => venta.id_venta === fila[0]);
        return (
          <tr key={v.id_venta}>
            <td>#{v.id_venta}</td>
            <td>{v.cliente}</td>
            <td>
              {v.productos.map((p) => <p key={p.id_producto}>{p.cantidad} × {p.nombre} · {p.plataforma}</p>)}
              <details><summary className="cursor-pointer text-blue-700">Domicilio</summary>
                {v.calle} {v.numcasa}, {v.colonia}, {v.ciudad}, {v.provincia}, CP {v.cp}
                {v.entrega && <p>{v.envio} · {dayjs(v.entrega).format("DD/MM/YYYY")}</p>}
              </details>
            </td>
            <td>{v.metodo}</td><td>{fila[4]}</td><td>{fila[5]}</td>
            <td>{v.estado && demo ? v.estado : v.estado ? <select aria-label={"Estado del pedido " + v.id_venta} className="border p-2 rounded" value={v.estado}
              onChange={(e) => actualizar(v.id_venta, e.target.value)}>
              <option>En preparación</option><option>Enviado</option><option>Entregado</option>
            </select> : "Registrado"}</td>
          </tr>
        );
      }} />
  );
}

export default Ventas;
