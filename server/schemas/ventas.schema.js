import { z } from "zod";

const campo = z.string().trim().min(1, "Completa tu dirección").max(200);

export const ventaSchema = z.object({
  id_metodo: z.number().int().positive(),
  envio: z.enum(["Estándar", "Exprés"]),
  calle: campo,
  numcasa: campo,
  colonia: campo,
  ciudad: campo,
  provincia: campo,
  cp: z.string().regex(/^[0-9]{5}$/, "El código postal debe tener cinco dígitos"),
  productos: z.array(z.object({
    id_producto: z.number().int().positive(),
    cantidad: z.number().int().positive(),
    precio: z.string(),
  })).min(1),
});
