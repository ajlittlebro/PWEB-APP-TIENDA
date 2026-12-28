import PropTypes from "prop-types";
import { demo } from "../demo";

export default function AvisoDemo({ admin = false }) {
  if (!demo) return null;
  return (
    <aside className="aviso-demo" aria-label="Demostración">
      {admin ? (
        <>
          <strong>Vista de solo lectura.</strong> Puedes consultar, buscar, ordenar y generar reportes. Los
          clientes y los pedidos son ficticios.
        </>
      ) : (
        <>
          <strong>Tienda ficticia de demostración.</strong> No se vende ni se cobra nada y no hace falta
          ningún dato personal. <span lang="en">Fictitious demo store, nothing is sold.</span>
        </>
      )}
    </aside>
  );
}

AvisoDemo.propTypes = { admin: PropTypes.bool };
