import { t } from "../idioma";
import { demo } from "../demo";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FaFacebookSquare, FaInstagram, FaTwitter } from "react-icons/fa";

const redes = [
  ["Facebook", import.meta.env.VITE_FACEBOOK_URL, FaFacebookSquare],
  ["Instagram", import.meta.env.VITE_INSTAGRAM_URL, FaInstagram],
  ["X", import.meta.env.VITE_X_URL, FaTwitter],
].filter(([, url]) => url?.startsWith("https://"));

function Footer({ logo }) {
  return (
    <footer>
      {!demo && (
        <div className="pagos">
          <img src="/tienda/pagos.jpg" alt={t("Formas de pago")} />
        </div>
      )}
      <div className="pie">
        <div>
          <section>
            <strong>{t("Sobre Tienda")}</strong>
            <Link to="/tienda/sobrenosotros">{t("Sobre nosotros")}</Link>
            <Link to="/tienda/soporte">{t("Soporte")}</Link>
            <Link to="/crud/login">{demo ? t("Administración de prueba") : t("Acceso de empleados")}</Link>
            {demo && <a href="https://alain-tolentino-portfolio.vercel.app/">{t("Portafolio de Alain Tolentino")}</a>}
          </section>
          {redes.length > 0 && (
            <section>
              <strong>{t("Síguenos")}</strong>
              <div className="redes">
                {redes.map(([label, href, Icon]) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>
                    <Icon />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
        <div>
          {logo}
          <span>© {new Date().getFullYear()} {t("Tienda.")} {demo ? t("Proyecto académico de demostración.") : t("Todos los derechos reservados.")}</span>
          <span className="ml-auto">
            <Link to="/tienda/soporte#privacidad">{t("Política de privacidad")}</Link>
            <Link to="/tienda/soporte#terminos">{t("Términos de servicio")}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

Footer.propTypes = { logo: PropTypes.node };
