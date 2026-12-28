// The interface is written in Spanish; the dictionaries translate those texts, and the demo data, by their Spanish wording.
import { demo } from "./demo";

export const IDIOMAS = { de: "Deutsch", en: "English", es: "Español" };
const CLAVE = "idioma";

function elegir() {
  const pedido = new URLSearchParams(location.search).get("lang");
  if (Object.hasOwn(IDIOMAS, pedido)) return pedido;
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (Object.hasOwn(IDIOMAS, guardado)) return guardado;
  } catch {
    // Storage may be blocked.
  }
  if (!demo) return "es";
  return (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2)).find((l) => Object.hasOwn(IDIOMAS, l)) ?? "en";
}

const elegido = elegir();
const diccionarios = { de: () => import("./textos/de.js"), en: () => import("./textos/en.js"), es: async () => ({ default: {} }) };
const cargado = await diccionarios[elegido]().catch(() => null);
const textos = cargado?.default ?? {};
/** Spanish needs no dictionary, so the page still opens if the file of another language does not arrive. */
export const idioma = cargado ? elegido : "es";

/** @param {string} texto Spanish wording; spaces around it are kept. {name} is replaced by the value of that name. */
export function t(texto, valores) {
  if (typeof texto !== "string") return texto;
  const clave = texto.trim();
  const traducido = texto.replace(clave, () => (Object.hasOwn(textos, clave) ? textos[clave] : clave));
  return valores ? traducido.replace(/\{(\w+)\}/g, (_, nombre) => valores[nombre]) : traducido;
}

/** Stores the choice and starts again: every text is read once, when the page loads. */
export function cambiarIdioma(nuevo) {
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  try {
    localStorage.setItem(CLAVE, nuevo);
  } catch {
    url.searchParams.set("lang", nuevo);
  }
  // With a hash, going to the same address would not load the page again.
  if (url.hash && url.search === location.search) location.reload();
  else location.replace(url);
}

const moneda = new Intl.NumberFormat(idioma === "de" ? "de-DE" : "en-GB", {
  style: "currency",
  currency: "MXN",
  trailingZeroDisplay: "stripIfInteger",
});
export const precio = (valor) => (idioma === "es" ? "$" + valor : moneda.format(valor));
/** Spanish prices name the currency after the amount; the other languages show it as part of the price. */
export const mxn = idioma === "es" ? " MXN" : "";
export const region = idioma === "es" ? "es-MX" : idioma === "de" ? "de-DE" : "en-GB";
export const FECHA = { de: "DD.MM.YYYY", en: "D MMM YYYY", es: "DD/MM/YYYY" }[idioma];
export const FECHA_HORA = { de: "DD.MM.YYYY HH:mm", en: "D MMM YYYY, HH:mm", es: "MMM D, YYYY h:mm A" }[idioma];

document.documentElement.lang = idioma;
document.title = t("Tienda de videojuegos");
