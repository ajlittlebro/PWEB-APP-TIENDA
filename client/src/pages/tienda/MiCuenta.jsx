import { demo } from "../../demo";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { UseAuth } from "../../context/AuthContext";

function MiCuenta() {
  const { user, logout, updateCuenta } = UseAuth();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  return (
    <section className="cuenta">
      <h1>Mi cuenta</h1>
      {demo ? <div className="dato"><span>{user.nombre}</span></div> : <><form className="dato" onSubmit={handleSubmit(updateCuenta)}>
        <input aria-label="Nombre completo" required maxLength={50} defaultValue={user.nombre} {...register("nombre")} />
        <button disabled={isSubmitting}>Guardar</button>
      </form>
      <div className="dato"><span>{user.correo}</span><Link to="/tienda/cuenta/correo">Cambiar</Link></div>
      <div className="dato"><span>Contraseña</span><Link to="/tienda/cuenta/contrasena">Cambiar</Link></div></>}
      <nav>
        <Link to="/tienda/pedidos">Mis pedidos</Link>
        <Link to="/tienda/compras">Mis compras</Link>
        <button onClick={logout}>Cerrar sesión</button>
        {!demo && user.id_rol === 2 && <Link to="/tienda/cuenta/eliminar">Eliminar cuenta</Link>}
      </nav>
    </section>
  );
}

export default MiCuenta;
