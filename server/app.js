import "dotenv/config"; // load .env before any other module reads process.env
import express from "express";
import fileUpload from "express-fileupload";
import { FRONTEND_URL } from "./config.js";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import indexRoutes from "./routes/index.routes.js";
import generosRoutes from "./routes/generos.routes.js";
import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import noticiasRoutes from "./routes/noticias.routes.js";
import plataformasRoutes from "./routes/plataformas.routes.js";
import editorasRoutes from "./routes/editoras.routes.js";
import desarrolladoresRoutes from "./routes/desarrolladores.routes.js";
import imagenesRoutes from "./routes/imagenes.routes.js";
import productosRoutes from "./routes/productos.routes.js";
import carritoRoutes from "./routes/carrito.routes.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
import productosgenerosRoutes from "./routes/prod_gen.routes.js";
import rolesRoutes from "./routes/roles.routes.js";
import ventasRoutes from "./routes/ventas.routes.js";
import fs from "node:fs/promises";
import { demo } from "./demo/mode.js";
import demoRoutes from "./demo/index.js";

const app = express();

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  }),
);
app.use("/imagenes", express.static("upload/imagenes"));
if (process.env.NODE_ENV !== "test" && !demo) app.use(morgan("dev"));
app.use(express.json());
// The demo accepts no files.
const upload = demo ? (_req, _res, next) => next() : fileUpload({
    limits: { fileSize: 8 * 1024 * 1024, files: 1 },
    abortOnLimit: true,
    useTempFiles: true,
    tempFileDir: "./upload",
  });
app.use(upload);
app.use((req, res, next) => {
  const files = Object.values(req.files || {}).flat();
  res.once("finish", () => {
    for (const file of files)
      if (file.tempFilePath) fs.rm(file.tempFilePath, { force: true }).catch(() => {});
  });
  if (files.length && (!req.files.image || Array.isArray(req.files.image))) return res.sendStatus(400);
  next();
});
app.use(cookieParser());
app.use((req, _res, next) => {
  for (const [field, value] of Object.entries(req.body || {}))
    if (typeof value === "string" && !["contrasena", "actual"].includes(field)) req.body[field] = value.trim();
  next();
});
if (demo) app.use("/api", demoRoutes);
app.use("/api", authRoutes);
app.use("/api", indexRoutes);
app.use("/api", generosRoutes);
app.use("/api", usuariosRoutes);
app.use("/api", noticiasRoutes);
app.use("/api", desarrolladoresRoutes);
app.use("/api", editorasRoutes);
app.use("/api", plataformasRoutes);
app.use("/api", imagenesRoutes);
app.use("/api", productosRoutes);
app.use("/api", carritoRoutes);
app.use("/api", wishlistRoutes);
app.use("/api", productosgenerosRoutes);
app.use("/api", rolesRoutes);
app.use("/api", ventasRoutes);

export default app;
