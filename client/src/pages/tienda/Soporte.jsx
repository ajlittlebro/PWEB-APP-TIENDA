import { t } from "../../idioma";
import { demo } from "../../demo";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const preguntas = [
  [
    "pedido",
    t("¿Cómo puedo ver los detalles de mi pedido?"),
    (demo ? t("Entra como cliente de prueba y abre Pedidos.") : t("Inicia sesión y abre Pedidos.")) + t(" Busca el título o número de pedido y selecciona Ver detalles para consultar el envío, el domicilio y el total."),
  ],
  [
    "devolucion",
    t("¿Cómo realizo una devolución?"),
    t("Las compras son simuladas. No se realizan cargos ni envíos reales, por lo que tampoco se procesan devoluciones."),
  ],
  [
    "clave",
    t("¿Cómo cambio mi contraseña?"),
    t("En Mi cuenta elige Cambiar junto a Contraseña. Introduce tu contraseña actual y la nueva. Si perdiste el acceso, abre Iniciar sesión y elige ¿Has olvidado tu contraseña?"),
  ],
  [
    "contacto",
    t("¿Cómo contacto al servicio al cliente?"),
    t("Para solicitar asistencia al administrador, indica el número de pedido y describe el problema. No compartas contraseñas ni datos bancarios."),
  ],
  [
    "privacidad",
    t("Política de privacidad"),
    t("Usa datos ficticios. La tienda guarda tus datos de cuenta, productos y pedidos en la base local. Los registros de venta y envío se conservan al cerrar la cuenta."),
  ],
  [
    "terminos",
    t("Términos de servicio"),
    t("Este proyecto académico permite simular compras en pesos mexicanos. Las fechas y existencias son ilustrativas. Ningún pedido genera una obligación de pago."),
  ],
].filter(([id]) => !demo || !["clave", "contacto"].includes(id));

if (demo)
  preguntas.find(([id]) => id === "privacidad")[2] =
    t("La demostración no pide nombre, correo, contraseña ni dirección. Al entrar se crea un visitante ficticio y una cookie de sesión, necesaria para reconocer tu visita: carrito, lista de deseos, pedidos o vista de administración. Caduca a las 24 horas. Los pedidos de prueba aparecen en la administración con el nombre ficticio. Una limpieza diaria borra los visitantes de más de 24 horas con todos sus datos. No hay publicidad ni seguimiento. El alojamiento (Vercel y TiDB Cloud) procesa datos técnicos de conexión, como la dirección IP, para servir la página.");

preguntas.find(([id]) => id === "privacidad")[2] +=
  " " + t("Si cambias el idioma, tu navegador guarda la elección (localStorage).");

function Soporte() {
  const { hash } = useLocation();
  useEffect(() => {
    const destino = document.getElementById(hash.slice(1));
    if (destino?.tagName === "DETAILS") {
      destino.open = true;
      destino.scrollIntoView();
    }
  }, [hash]);

  return (
    <>
      <h1>{t("Soporte")}</h1>
      <div className="ayuda">
        <h2>
          {t("¿NECESITAS")}
          <br />
          {t("AYUDA")}
          <br />
          {t("TÉCNICA?")}
        </h2>
        <div>
          <strong>
            {t("LEE LAS PREGUNTAS")}
            <br />
            {t("FRECUENTES DE LA COMUNIDAD ABAJO")}
          </strong>
          {import.meta.env.VITE_SUPPORT_EMAIL ? (
            <p>
              {t("Correo")}{" "}
              <a href={"mailto:" + import.meta.env.VITE_SUPPORT_EMAIL}>
                {import.meta.env.VITE_SUPPORT_EMAIL}
              </a>
            </p>
          ) : (
            <p>{t("Proyecto académico · Consulta las preguntas frecuentes")}</p>
          )}
          <p>
            {t("Dirección")} <span>San Nicolás de los Garza, Nuevo León, México</span>
          </p>
        </div>
      </div>
      <h3 className="font-bold mb-3">{t("PREGUNTAS FRECUENTES")}</h3>
      <div className="preguntas">
        {preguntas.map(([id, pregunta, respuesta], i) => (
          <details id={id} key={id} open={!hash && i === 0}>
            <summary>{pregunta}</summary>
            <p>{respuesta}</p>
            {demo && id === "privacidad" && (
              <p>
                <a className="underline" href="https://alain-tolentino-portfolio.vercel.app/en/privacy/">
                  {t("Responsable y derechos: política de privacidad del portafolio (en inglés)")}
                </a>
              </p>
            )}
          </details>
        ))}
      </div>
    </>
  );
}

export default Soporte;
