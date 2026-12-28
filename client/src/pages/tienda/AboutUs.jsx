import { t } from "../../idioma";
function AboutUs() {
  return (
    <>
      <h1>{t("Sobre Tienda")}</h1>
      <section className="historia">
        <div>
          <h2>{t("Nuestra historia")}</h2>
          <p>{t("Esta tienda de videojuegos nació como un proyecto de estudiantes de la Facultad de Ingeniería Mecánica y Eléctrica de la UANL. Queríamos que encontrar un juego en formato físico fuera tan sencillo como elegir qué jugar.")}</p>
          <p>{t("Nos gustan tanto las aventuras que duran un fin de semana como las que nos llevan meses completar. Por eso reunimos en cada ficha la plataforma, el género y la información del estudio que creó el juego.")}</p>
          <p>{t("Explora los títulos, guarda tus favoritos y arma tu colección. Puedes probar todo el recorrido de una compra, desde la selección del juego hasta el seguimiento del pedido, sin realizar un pago real.")}</p>
        </div>
        <img src="/tienda/video-game-character-7490765_1280.jpg" alt={t("Personaje de ciencia ficción")} />
      </section>
    </>
  );
}

export default AboutUs;
