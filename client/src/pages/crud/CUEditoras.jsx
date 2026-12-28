import { t } from "../../idioma";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useEditoras } from "../../context/EditorasContext.js";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);

function CUEditoras() {
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();
  const { createEditora, getEditora, updateEditora, setDataLoaded } = useEditoras();
  const navigate = useNavigate();
  const params = useParams();
  const [idEditora, setIdEditora] = useState(null);

  useEffect(() => {
    async function loadEditora() {
      if (params.id) {
        const editora = await getEditora(params.id);
        if (!editora) return setError("root", { message: t("No se pudo cargar el registro.") });

        setValue("id_editora", editora.id_editora);
        setValue("nombre", editora.nombre);
        setIdEditora(editora.id_editora);
      }
    }
    loadEditora();
  }, [params.id, setValue, setError, getEditora]);

  const onSubmit = handleSubmit(async (data) => {
    const dataValid = {
      ...data,
    };

    try {
      if (params.id) {
        await updateEditora(params.id, dataValid);
      } else {
        await createEditora(dataValid);
      }

      setDataLoaded(false);
      navigate("/crud/editoras");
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
        {idEditora !== null && (
          <label className="block text-gray-700 text-sm font-bold mb-2">{t("ID de la editora:")} {idEditora}</label>
        )}

        <input
          type="text"
          placeholder={t("Nombre")}
          {...register("nombre", { required: true })}
          autoFocus
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
        {errors.nombre && <p className="text-red-500 text-xs italic">{t("Nombre es requerido")}</p>}
        <button
          disabled={isSubmitting}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          {t("Guardar")}
        </button>
      </form>
    </div>
  );
}

export default CUEditoras;
