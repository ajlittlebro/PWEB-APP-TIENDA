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
    if (error.config?.url.startsWith("/crud/") && !error.config.url.startsWith("/crud/metodos")) {
      const mensaje = error.response?.data?.message || "";
      if (mensaje.includes("foreign key constraint") || error.response?.status === 409)
        toast.error("No se pudo guardar. Revisa si el registro está en uso o ya existe.");
      else if (mensaje.includes("Duplicate") || mensaje.includes("ya existe"))
        toast.error("El registro ya existe");
      else if (mensaje.startsWith("Selecciona una imagen")) toast.error(mensaje);
      else toast.error("No se pudo completar la operación. Revisa los datos.");
    }
    return Promise.reject(error);
  },
);

export default instance;
