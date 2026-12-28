import { demo } from "../demo";
import PropTypes from "prop-types";
function Portada({ src, alt, className = "" }) {
  // The demo shows the covers drawn for the store, not the stand-in pictures.
  const muestra = !demo && src?.match(/\/portadas\/juego-(\d+)\.svg$/);
  const indice = muestra ? ([0, 0, 2, 2, 1, 1, 1, 2, 0, 0, 0][Number(muestra[1])] ?? 0) : -1;
  const fondos = ["morrigan.jpg", "video-game-character-7490765_1280.jpg", "flame.jpg"];
  const imagen = muestra ? "/tienda/" + fondos[indice] : src;
  if (!imagen) return <span className={"sin-imagen " + className}>{alt}</span>;
  return <img src={imagen} alt={alt} className={className + (indice === 1 ? " grayscale" : "")} />;
}

export default Portada;

Portada.propTypes = { src: PropTypes.string, alt: PropTypes.string, className: PropTypes.string };
