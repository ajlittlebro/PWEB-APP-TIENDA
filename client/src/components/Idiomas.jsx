import { IDIOMAS, cambiarIdioma, idioma, t } from "../idioma";

export default function Idiomas() {
  return (
    <div className="idiomas" role="group" aria-label={t("Idioma")}>
      {Object.entries(IDIOMAS).map(([codigo, nombre]) => (
        <button
          key={codigo}
          type="button"
          lang={codigo}
          title={nombre}
          aria-label={nombre}
          aria-pressed={codigo === idioma}
          onClick={() => codigo !== idioma && cambiarIdioma(codigo)}
        >
          {codigo.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
