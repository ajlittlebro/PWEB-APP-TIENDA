import { t } from "../idioma";
import axios from "axios";
import toast from "react-hot-toast";

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:4000/api" : "/api"),
  timeout: 20000,
  withCredentials: true,
});

instance.interceptors.response.use(
  (res) => res,
  (error) => {
    const datos = error.response?.data;
    const mensaje = datos?.message || "";
    if (mensaje) datos.message = t(mensaje);
    if (Array.isArray(datos)) error.response.data = datos.map((aviso) => t(aviso));
    if (error.config?.url.startsWith("/crud/") && !error.config.url.startsWith("/crud/metodos")) {
      if (mensaje.includes("foreign key constraint") || error.response?.status === 409)
        toast.error(t("No se pudo guardar. Revisa si el registro está en uso o ya existe."));
      else if (mensaje.includes("Duplicate") || mensaje.includes("ya existe"))
        toast.error(t("El registro ya existe"));
      else if (mensaje.startsWith("Selecciona una imagen")) toast.error(t(mensaje));
      else toast.error(t("No se pudo completar la operación. Revisa los datos."));
    }
    return Promise.reject(error);
  },
);

export default instance;
