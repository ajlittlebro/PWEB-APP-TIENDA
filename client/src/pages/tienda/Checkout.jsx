import { demo } from "../../demo";
import { FaCcMastercard, FaCcVisa, FaCcPaypal } from "react-icons/fa";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getCarrito } from "../../api/carrito";
import { getMetodosRequest, createVentaRequest } from "../../api/ventas";
import { useCarrito } from "../../context/CarritoContext.js";
import { useProductos } from "../../context/ProductosContext.js";
import { UseAuth } from "../../context/AuthContext";

function Checkout() {
  const { user } = UseAuth();
  const { setDataLoaded } = useCarrito();
  const { setDataLoaded: cargarProductos } = useProductos();
  const [carrito, setCarrito] = useState(null);
  const [metodos, setMetodos] = useState([]);
  const [submitError, setSubmitError] = useState("");
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getCarrito(), getMetodosRequest()])
      .then(([productos, pagos]) => {
        setCarrito(productos.data);
        setMetodos(pagos.data);
      })
      .catch(() => setError("No se pudo cargar tu compra."));
  }, []);

  const onSubmit = handleSubmit(async (data) => {
    setSubmitError("");
    try {
      const productos = carrito.map(({ id_producto, cantidad, precio }) => ({
        id_producto,
        cantidad,
        precio,
      }));
      const { data: venta } = await createVentaRequest({
        ...data,
        id_metodo: Number(data.id_metodo),
        productos,
      });
      setDataLoaded(false);
      cargarProductos(false);
      toast.success("Pedido registrado");
      navigate("/tienda/pedidos", { replace: true, state: { pedido: venta.id_venta } });
    } catch (error) {
      setDataLoaded(false);
      const data = error.response?.data;
      setSubmitError(data?.message || (Array.isArray(data) && data[0]) || "No se pudo confirmar la compra.");
    }
  });

  if (error)
    return (
      <p role="alert">
        {error}{" "}
        <Link className="underline" to="/tienda/carrito">
          Revisar carrito
        </Link>
      </p>
    );
  if (!carrito) return <p>Cargando compra...</p>;
  if (!carrito.length) return <Link to="/tienda/catalogo">Carrito vacío. Volver al catálogo</Link>;

  const total = carrito.reduce((suma, p) => suma + Math.round(p.precio * 100) * p.cantidad, 0) / 100;
  const campos = {
    calle: "Calle",
    numcasa: "Número",
    colonia: "Colonia",
    ciudad: "Ciudad",
    provincia: "Estado",
    cp: "Código postal",
  };

  return (
    <form onSubmit={onSubmit} className="checkout">
      <section>
        <h1 className="titulo">Checkout</h1>
        <h2>Información de la cuenta</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label>
            Nombre
            <input readOnly value={user.nombre.split(" ")[0]} />
          </label>
          <label>
            Apellido
            <input readOnly value={user.nombre.split(" ").slice(1).join(" ")} />
          </label>
          <label className="sm:col-span-2">
            Email
            <input readOnly value={user.correo} />
          </label>
        </div>
        <fieldset className="space-y-2">
          <legend className="text-lg font-bold">Selecciona tu método de pago</legend>
          {!metodos.length && <p>No hay métodos disponibles.</p>}
          {metodos.map((m) => (
            <label key={m.id_metodo} className="metodo">
              <input required type="radio" value={m.id_metodo} {...register("id_metodo")} /> {m.metodo}{" "}
              {m.metodo === "Tarjeta" && (
                <span>
                  <FaCcMastercard /> <FaCcVisa />
                </span>
              )}
              {m.metodo === "PayPal" && <FaCcPaypal />}
            </label>
          ))}
        </fieldset>

        <h2>Dirección de envío en México</h2>
        {demo && <p>El pedido usa un domicilio de ejemplo. No tienes que escribir ninguna dirección.</p>}
        <div className="grid sm:grid-cols-2 gap-4">
          {!demo && Object.entries(campos).map(([nombre, titulo]) => (
            <label key={nombre}>
              {titulo}
              <input
                required
                maxLength={nombre === "cp" ? 5 : 200}
                pattern={nombre === "cp" ? "[0-9]{5}" : ".*\\S.*"}
                {...register(nombre)}
              />
            </label>
          ))}
        </div>
        <label className="block">
          Envío sin costo
          <select {...register("envio")}>
            <option value="Estándar">Estándar · 5 días</option>
            <option value="Exprés">Exprés · 2 días</option>
          </select>
        </label>
      </section>
      <aside className="resumen">
        <h2 className="text-2xl font-bold">Tu compra</h2>
        {carrito.map((p) => (
          <div key={p.id_producto} className="flex justify-between gap-3">
            <span>
              {p.cantidad} × {p.nombre} · {p.nombre_plataforma}
            </span>
            <span>${(p.cantidad * p.precio).toFixed(2)}</span>
          </div>
        ))}
        <p className="border-t pt-4 text-xl font-bold">Total ${total.toFixed(2)} MXN</p>
        <p>Compra simulada. {demo ? "" : "Usa datos ficticios. "}No se realizará ningún cobro ni envío.</p>
        {submitError && <p role="alert">{submitError}</p>}
        <button disabled={isSubmitting || !metodos.length} className="naranja">
          {isSubmitting ? "Procesando..." : "Compra ahora"}
        </button>
        <Link className="block text-center underline text-sm" to="/tienda/carrito">
          Volver al carrito
        </Link>
      </aside>
    </form>
  );
}

export default Checkout;
