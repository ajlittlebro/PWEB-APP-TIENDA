import { z } from "zod";

const nombre = z.string().trim().min(1, "Escribe tu nombre").max(50);
export const correo = z.string().trim().email("Correo inválido").max(200);
export const contrasena = z
  .string()
  .min(6, "Usa al menos seis caracteres")
  .refine((valor) => Buffer.byteLength(valor) <= 72, "Contraseña demasiado larga");

export const loginSchema = z.object({ correo, contrasena: z.string().min(1) });
export const registerSchema = z.object({ nombre, correo, contrasena });
export const cuentaSchema = z.union([
  z.object({ nombre }).strict(),
  z.object({ correo, actual: z.string() }).strict(),
  z.object({ contrasena, actual: z.string() }).strict(),
]);
export const eliminarSchema = z.object({ actual: z.string() });
