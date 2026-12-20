import PropTypes from "prop-types";
import { useState } from "react";

function Filtro({ titulo, opciones, seleccion, buscar, cambiar, marcar, limite }) {
  const [expandido, setExpandido] = useState(false);
  const lista = opciones.filter((opcion) => opcion.nombre.toLowerCase().includes(buscar.toLowerCase()));
  return (
    <section>
      <h3>{titulo}</h3>
      <input
        type="search"
        aria-label={"Buscar " + titulo}
        value={buscar}
        placeholder="Buscar"
        onChange={cambiar}
      />
      {lista.slice(0, expandido ? lista.length : limite).map(({ id, nombre, cantidad }) => (
        <label key={id}>
          <input type="checkbox" checked={seleccion.includes(id)} onChange={() => marcar(id)} />
          {nombre}
          <small>{cantidad}</small>
        </label>
      ))}
      {lista.length > limite && (
        <button onClick={() => setExpandido(!expandido)} aria-expanded={expandido}>
          {expandido ? "Ver menos ⌃" : lista.length - limite + " más ⌄"}
        </button>
      )}
    </section>
  );
}

export default Filtro;

Filtro.propTypes = {
  titulo: PropTypes.string,
  opciones: PropTypes.array,
  seleccion: PropTypes.array,
  buscar: PropTypes.string,
  cambiar: PropTypes.func,
  marcar: PropTypes.func,
  limite: PropTypes.number,
};
