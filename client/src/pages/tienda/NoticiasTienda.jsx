import Portada from "../../components/Portada";
import { useEffect, useState } from "react";
import { getNoticiasRequest } from "../../api/noticias";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);

function NoticiasTienda() {
  const [noticias, setNoticias] = useState([]);
  const [mensaje, setMensaje] = useState("Cargando noticias…");

  useEffect(() => {
    async function loadNoticias() {
      const response = await getNoticiasRequest();
      setNoticias(response.data);
      setMensaje(response.data.length ? "" : "No hay noticias publicadas.");
    }
    loadNoticias().catch(() => setMensaje("No se pudieron cargar las noticias."));
  }, []);

  return (
    <>
      <h1>Noticias</h1>
      <section className="noticias">
        {mensaje && <p role="status">{mensaje}</p>}
        {noticias.map((noticia) => (
          <article key={noticia.id_noticia}>
            <Portada src={noticia.imagen} alt={noticia.titulo} />
            <div>
              <h2>{noticia.titulo}</h2>
              <p>{noticia.descripcion}</p>
              <small>
                {noticia.nombre_usuario} · {dayjs(noticia.fecha).format("DD/MM/YYYY")}
              </small>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

export default NoticiasTienda;
