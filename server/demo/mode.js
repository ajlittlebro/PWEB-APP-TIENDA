// The public demo: fictitious visitors instead of accounts, and a read-only administration panel.

/** Orders of the demo never contain an address typed by a visitor. */
export const ADDRESS = {
  calle: "Calle Ejemplo",
  numcasa: "123",
  colonia: "Colonia Ficticia",
  ciudad: "Ciudad Demo",
  provincia: "Estado Demo",
  cp: "00000",
};

export const demo = process.env.DEMO_MODE === "true";
