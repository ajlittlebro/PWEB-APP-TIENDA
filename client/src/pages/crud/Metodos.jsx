import { t } from "../../idioma";
import { demo } from "../../demo";
import Listado from "../../components/Listado";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { getMetodosRequest, createMetodoRequest, updateMetodoRequest, deleteMetodoRequest } from "../../api/ventas";

function Metodos() {
  const [metodos, setMetodos] = useState([]);
  const [abierto, setAbierto] = useState(false);
  const [id, setId] = useState(null);
  const { register, handleSubmit, reset } = useForm();
  const cargar = async () => {
    try {
      const res = await getMetodosRequest();
      setMetodos(res.data);
    } catch (error) {
      toast.error(t("No se pudieron cargar los métodos"));
    }
  };
  useEffect(() => { cargar(); }, []);

  const editar = (m) => {
    setAbierto(true);
    setId(m?.id_metodo || null);
    reset({ metodo: m?.metodo || "" });
  };
  const guardar = async (peticion) => {
    try {
      await peticion;
      setAbierto(false);
      await cargar();
    } catch (error) {
      toast.error(error.response?.data?.message || t("No se pudo guardar el cambio"));
    }
  };

  return (
    <>
      <Listado titulo={t("Métodos de pago")} crear={<button onClick={() => editar(null)}>{t("Crear")}</button>}
        columnas={[t("ID"), t("Nombre")]} filas={metodos.map((m) => [m.id_metodo, t(m.metodo)])}
        renderizar={([clave, metodo]) => <tr key={clave}>
          <td>{clave}</td><td>{metodo}</td>
          {!demo && <td className="acciones">
            <button onClick={() => editar(metodos.find((m) => m.id_metodo === clave))}>{t("Editar")}</button>
            <button onClick={() => window.confirm(t("¿Eliminar este método?")) && guardar(deleteMetodoRequest(clave))}>{t("Eliminar")}</button>
          </td>}
        </tr>} />
      {abierto && <dialog className="formulario" ref={(d) => d && !d.open && d.showModal()} onClose={() => setAbierto(false)}>
        <button className="cerrar" aria-label={t("Cancelar")} onClick={() => setAbierto(false)}>×</button>
        <h1>{t("Métodos de pago")}</h1>
        <form onSubmit={handleSubmit((data) => guardar(id ? updateMetodoRequest(id, data) : createMetodoRequest(data)))}>
          <input required maxLength={50} placeholder={t("Método de pago")} {...register("metodo")} />
          <button>{id ? t("Guardar") : t("Crear")}</button>
        </form>
      </dialog>}
    </>
  );
}

export default Metodos;
