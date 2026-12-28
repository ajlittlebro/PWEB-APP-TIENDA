import { t } from "../idioma";
import PropTypes from "prop-types";
import { demo } from "../demo";

export default function AvisoDemo({ admin = false }) {
  if (!demo) return null;
  return (
    <aside className="aviso-demo" aria-label={t("Demostración")}>
      {admin ? (
        <>
          <strong>{t("Vista de solo lectura.")}</strong> {t("Puedes consultar, buscar, ordenar y generar reportes. Los clientes y los pedidos son ficticios.")}
        </>
      ) : (
        <>
          <strong>{t("Tienda ficticia de demostración.")}</strong> {t("No se vende ni se cobra nada y no hace falta ningún dato personal.")}
        </>
      )}
    </aside>
  );
}

AvisoDemo.propTypes = { admin: PropTypes.bool };
