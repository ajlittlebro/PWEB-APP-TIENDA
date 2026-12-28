import { t } from "../../idioma";
import Portada from "../../components/Portada";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNoticias } from "../../context/noticiasContext.js";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);

function CUNoticias() {
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();
  const { createNoticia, getNoticia, updateNoticia } = useNoticias();
  const navigate = useNavigate();
  const params = useParams();
  const [imagenUrl, setImagenUrl] = useState("");
  const [idNoticia, setIdNoticia] = useState(null);
  const [nombreUsuario, setNombreUsuario] = useState(null);

  useEffect(() => {
    async function loadNoticia() {
      if (params.id) {
        const noticia = await getNoticia(params.id);
        if (!noticia) return setError("root", { message: t("No se pudo cargar el registro.") });
        const formattedFecha = dayjs(noticia.fecha, "DD/MM/YYYY").format("YYYY-MM-DD");
        setValue("id_noticia", noticia.id_noticia);
        setValue("nombre_usuario", noticia.nombre_usuario);
        setValue("titulo", noticia.titulo);
        setIdNoticia(noticia.id_noticia);
        setNombreUsuario(noticia.nombre_usuario);
        setValue("descripcion", noticia.descripcion);
        setValue("fecha", formattedFecha);
        setImagenUrl(noticia.imagen);
      }
    }
    loadNoticia();
  }, [params.id, setValue, setError, getNoticia]);

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setValue("image", file);
    setImagenUrl(URL.createObjectURL(file));
  };

  const onSubmit = handleSubmit(async (data) => {
    const dataValid = {
      ...data,
      fecha: data.fecha
        ? dayjs(data.fecha, "DD/MM/YYYY").format("YYYY/MM/DD")
        : dayjs.utc().format("YYYY/MM/DD"),
    };

    try {
      if (params.id) {
        await updateNoticia(params.id, dataValid);
      } else {
        await createNoticia(dataValid);
      }

      navigate("/crud/noticias");
    } catch (error) {
      setError("root", {
        message:
          error.response?.status === 409
            ? t("Registro en uso o duplicado.")
            : t("No se pudo guardar. Revisa los datos e inténtalo de nuevo."),
      });
    }
  });

  return (
    <div className="w-full max-w-md mx-auto">
      <form
        onSubmit={onSubmit}
        aria-busy={isSubmitting}
        className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4"
      >
        {errors.root && <p role="alert">{errors.root.message}</p>}
        {imagenUrl && <Portada src={imagenUrl} alt={t("Imagen")} />}
        {idNoticia !== null && (
          <label className="block text-gray-700 text-sm font-bold mb-2">{t("ID de la Noticia:")} {idNoticia}</label>
        )}
        {nombreUsuario !== null && (
          <label className="block text-gray-700 text-sm font-bold mb-2">
            {t("Nombre de Usuario:")} {nombreUsuario}
          </label>
        )}
        <h3 className="block text-gray-700 text-sm font-bold mb-2">{t("Título")}</h3>
        <input
          type="text"
          placeholder={t("Titulo")}
          {...register("titulo", { required: true })}
          autoFocus
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
        {errors.titulo && <p>{t("Título es requerido")}</p>}
        <h3 className="block text-gray-700 text-sm font-bold mb-2">{t("Descripción")}</h3>
        <textarea
          rows="3"
          placeholder={t("Descripción")}
          {...register("descripcion", { required: true })}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        ></textarea>
        {errors.descripcion && <p>{t("Descripción es requerida")}</p>}
        <input
          type="file"
          onChange={onFileChange}
          className="block w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500 mt-4"
        />
        {errors.imagen && <p className="text-red-500 text-xs italic mt-2">{t("Imagen es requerida")}</p>}
        <h3 className="block text-gray-700 text-sm font-bold mb-2">{t("Fecha")}</h3>
        <input
          type="date"
          placeholder={t("Fecha")}
          {...register("fecha", { required: true })}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
        {errors.fecha && <p>{t("Fecha es requerida")}</p>}
        <button
          disabled={isSubmitting}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline mt-4"
        >
          {t("Guardar")}
        </button>
      </form>
    </div>
  );
}

export default CUNoticias;
