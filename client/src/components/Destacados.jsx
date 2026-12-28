import { t } from "../idioma";
import { demo } from "../demo";
import PropTypes from "prop-types";
import { useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

function Destacados({ productos, agregar, restablecer }) {
  const [inicio, setInicio] = useState(0);
  const n = productos.length;
  const mover = (paso) => setInicio((inicio + paso + n) % n);
  // Without games yet, three empty cards keep the place.
  const posiciones = n === 1 ? [1] : n === 2 ? [0, 1] : [0, 1, 2];

  return (
    <section className={demo ? "destacados con-portadas" : "destacados"}>
      <div className="introduccion">
        <h1>
          {t("Descubre la")} <br />
          {t("tendencia")}
        </h1>
        <p>
          {t("Encuentra tu próxima aventura entre los lanzamientos de la tienda. Explora juegos de acción, carreras y estrategia, descubre quién los desarrolla y elige una edición física para tu plataforma.")}
        </p>
        <p>{t("Guarda tus favoritos en la lista de deseos o agrégalos directamente al carrito.")}</p>
        <a onClick={restablecer} href="#catalogo">
          {t("Ver Todo")}{" "}
          <span>
            <FaChevronRight />
          </span>
        </a>
      </div>
      <div className="carrusel" aria-label={t("Juegos destacados")}>
        {posiciones.map((i) => {
          const juego = productos[(inicio + i) % n];
          if (!juego)
            return <article key={i} className={(i === 1 ? "principal" : "lateral") + " hueco"} aria-hidden="true" />;
          return (
            <article key={i} className={i === 1 ? "principal" : "lateral"}>
              <Link to={"/tienda/catalogo/producto/" + juego.id_producto}>
                <img
                  alt=""
                  src={
                    juego.imagen && (demo || !juego.imagen.includes("/portadas/juego-"))
                      ? juego.imagen
                      : i === 1
                        ? "/tienda/imagensincopyright.png"
                        : "/tienda/apexsincopyright.png"
                  }
                />
                <strong title={juego.nombre}>{juego.nombre}</strong>
                <span>{juego.nombre_plataforma}</span>
              </Link>
              <button
                className="anadir"
                disabled={!juego.existencia}
                onClick={() => agregar(juego.id_producto)}
              >
                {juego.existencia ? t("Añadir al carrito") : t("Agotado")}
              </button>
              {i === 1 && n > 1 && (
                <>
                  <button className="anterior" aria-label={t("Juego anterior")} onClick={() => mover(-1)}>
                    <FaChevronLeft />
                  </button>
                  <button className="siguiente" aria-label={t("Juego siguiente")} onClick={() => mover(1)}>
                    <FaChevronRight />
                  </button>
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default Destacados;

Destacados.propTypes = { productos: PropTypes.array, agregar: PropTypes.func, restablecer: PropTypes.func };
