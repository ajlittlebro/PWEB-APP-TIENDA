import { FECHA, t } from "../../idioma";
import Portada from "../../components/Portada";
import { useEffect, useState } from "react";
import { getNoticiasRequest } from "../../api/noticias";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);

function NoticiasTienda() {
  const [noticias, setNoticias] = useState([]);
  const [mensaje, setMensaje] = useState(t("Cargando noticias…"));

  useEffect(() => {
    async function loadNoticias() {
      const response = await getNoticiasRequest();
      setNoticias(response.data);
      setMensaje(response.data.length ? "" : t("No hay noticias publicadas."));
    }
    loadNoticias().catch(() => setMensaje(t("No se pudieron cargar las noticias.")));
  }, []);

  return (
    <>
      <h1>{t("Noticias")}</h1>
      <section className="noticias">
        {mensaje && <p role="status">{mensaje}</p>}
        {noticias.map((noticia) => (
          <article key={noticia.id_noticia}>
            <Portada src={noticia.imagen} alt={noticia.titulo} />
            <div>
              <h2>{t(noticia.titulo)}</h2>
              <p>{t(noticia.descripcion)}</p>
              <small>
                {t(noticia.nombre_usuario)} · {dayjs(noticia.fecha).format(FECHA)}
              </small>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

export default NoticiasTienda;
