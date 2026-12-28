// Datos de ejemplo para desarrollo local (catálogo, usuario administrador y noticias).
// Uso: node docker/seed.mjs   (lee la conexión de .env)
import "dotenv/config";
import { migrate } from "../server/migrate.js";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { createPool } from "mysql2/promise";
import { databaseName, databaseOptions } from "../server/database-options.js";
import { demo } from "../server/demo/mode.js";

const connectionPool = createPool({
  ...databaseOptions,
  ...(process.argv.includes("--docker") && { host: "127.0.0.1", port: 3307 }),
  database: databaseName,
});

const FRONT = "";
const plataformas = ["PlayStation 5", "Xbox Series X", "Nintendo Switch", "PC"];
const editoras = ["Northwind Interactive", "Bluepeak Games", "Lumen Publishing"];
const desarrolladores = ["Ironleaf Studio", "Pixel Harbor", "Quiet Owl Games", "Redline Works"];
const generos = ["Acción", "Aventura", "RPG", "Estrategia", "Carreras", "Deportes", "Puzzle"];

// nombre, precio, editora, desarrollador, plataforma, fecha, existencia, color, géneros, descripción
const productos = [
  [
    "Starfall Odyssey",
    1199,
    1,
    1,
    1,
    "2025-03-14",
    25,
    "#1f3a93",
    [1, 2],
    "Exploración espacial con combates en tiempo real y un mundo abierto lleno de secretos.",
  ],
  [
    "Kingdom of Ash",
    999,
    2,
    3,
    4,
    "2024-11-02",
    12,
    "#7b2d26",
    [3, 2],
    "RPG de fantasía oscura con decisiones que cambian el destino del reino.",
  ],
  [
    "Turbo Circuit 24",
    899,
    3,
    4,
    2,
    "2025-06-20",
    30,
    "#c0392b",
    [5, 6],
    "Carreras arcade con 40 pistas, modo carrera y multijugador local.",
  ],
  [
    "Pocket Gardeners",
    599,
    1,
    2,
    3,
    "2024-04-18",
    40,
    "#27ae60",
    [7],
    "Puzzle relajante: cultiva un jardín resolviendo rompecabezas de colores.",
  ],
  [
    "Iron Legion Tactics",
    1099,
    2,
    1,
    4,
    "2025-01-09",
    8,
    "#34495e",
    [4],
    "Estrategia por turnos con campañas históricas y editor de mapas.",
  ],
  [
    "Shadow Runner X",
    1299,
    3,
    4,
    1,
    "2025-09-05",
    15,
    "#2c3e50",
    [1],
    "Acción y sigilo en una ciudad futurista con parkour fluido.",
  ],
  [
    "Club Manager Pro",
    799,
    1,
    3,
    2,
    "2024-08-30",
    22,
    "#16a085",
    [6, 4],
    "Gestiona tu club de fútbol: fichajes, tácticas y finanzas.",
  ],
  [
    "Mystic Isles",
    699,
    2,
    2,
    3,
    "2023-12-01",
    18,
    "#8e44ad",
    [2, 7],
    "Aventura de islas con acertijos, barcos y criaturas mágicas.",
  ],
  [
    "Neon Drift",
    499,
    3,
    4,
    4,
    "2024-02-14",
    50,
    "#e67e22",
    [5],
    "Carreras nocturnas con derrapes, tuning y música synthwave.",
  ],
  [
    "Chronicles of Valor",
    1399,
    1,
    1,
    1,
    "2025-10-28",
    5,
    "#b7950b",
    [3, 1],
    "Épica de rol con combate táctico y más de 80 horas de historia.",
  ],
];

function portada(nombre, color) {
  const palabras = nombre.split(" ");
  const lineas =
    palabras.length > 2 ? [palabras.slice(0, 2).join(" "), palabras.slice(2).join(" ")] : [nombre];
  const texto = lineas
    .map(
      (l, i) =>
        `<text x="150" y="${200 + i * 34}" font-family="Segoe UI, Arial" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">${l}</text>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#111"/></linearGradient></defs>
<rect width="300" height="400" fill="url(#g)"/><rect x="16" y="16" width="268" height="368" fill="none" stroke="#ffffff55" stroke-width="2"/>
${texto}</svg>`;
}

const publicDir = path.resolve("client/public/portadas");
fs.mkdirSync(publicDir, { recursive: true });

const adminCorreo = demo ? "administracion@demo.invalid" : process.env.SEED_ADMIN_EMAIL || "admin@tienda.local";
// Nobody signs in with a password in the demo.
const adminPass = demo ? randomUUID() : process.env.SEED_ADMIN_PASSWORD;
if (!adminPass) throw new Error("Falta SEED_ADMIN_PASSWORD en .env");

const pool = await connectionPool.getConnection();
try {
  const [[{ locked }]] = await pool.query("SELECT GET_LOCK('tienda_seed',5) AS locked");
  if (!locked) throw new Error("Ya hay una inicialización en curso");
  await migrate(pool);
  await pool.beginTransaction();
  for (const table of [
    "usuarios",
    "productos",
    "ventas",
    "editoras",
    "generos",
    "plataformas",
    "desarrolladores",
    "metododepago",
    "noticias",
  ]) {
    const [rows] = await pool.query("SELECT 1 FROM ?? LIMIT 1 FOR UPDATE", [table]);
    if (rows.length) throw new Error("La tienda contiene datos. Se canceló sin vaciar tablas.");
  }
  await pool.query("INSERT INTO metododepago (metodo) VALUES ('Tarjeta'),('Transferencia'),('PayPal')");
  for (const [i, n] of plataformas.entries())
    await pool.query("INSERT INTO plataformas (id_plataforma,nombre) VALUES (?,?)", [i + 1, n]);
  for (const [i, n] of editoras.entries())
    await pool.query("INSERT INTO editoras (id_editora,nombre) VALUES (?,?)", [i + 1, n]);
  for (const [i, n] of desarrolladores.entries())
    await pool.query("INSERT INTO desarrolladores (id_desarrollador,nombre) VALUES (?,?)", [i + 1, n]);
  for (const [i, n] of generos.entries())
    await pool.query("INSERT INTO generos (id_genero,nombre) VALUES (?,?)", [i + 1, n]);

  const hash = await bcrypt.hash(adminPass, 10);
  const [u] = await pool.query(
    "INSERT INTO usuarios (id_rol, nombre, correo, contrasena) VALUES (1, 'Administrador', ?, ?)",
    [adminCorreo, hash],
  );

  let i = 0;
  for (const [nombre, precio, ed, dev, pl, fecha, stock, color, gens, desc] of productos) {
    i++;
    const file = `juego-${i}.svg`;
    if (!fs.existsSync(path.join(publicDir, file)))
      fs.writeFileSync(path.join(publicDir, file), portada(nombre, color), { flag: "wx" });
    const url = `${FRONT}/portadas/${file}`;
    const [r] = await pool.query(
      "INSERT INTO productos (nombre, precio, id_editora, id_desarrollador, id_plataforma, imagen, fecha_lanzamiento, descripcion, existencia, clasificacion) VALUES (?,?,?,?,?,?,?,?,?,?)",
      [
        nombre,
        precio,
        ed,
        dev,
        pl,
        url,
        fecha,
        desc,
        stock,
        ["B", "C", "A", "A", "B15", "C", "A", "A", "B", "B15"][i - 1],
      ],
    );
    for (const g of gens)
      await pool.query("INSERT INTO productos_generos (id_producto, id_genero) VALUES (?,?)", [
        r.insertId,
        g,
      ]);
    await pool.query("INSERT INTO imagenes (id_producto, imagen) VALUES (?,?)", [r.insertId, url]);
  }

  const noticias = [
    [
      "Nuevos lanzamientos de otoño",
      "Llegan Starfall Odyssey y Chronicles of Valor al catálogo.",
      "2025-10-28",
      1,
    ],
    ["Ofertas de fin de semana", "Descuentos en juegos de carreras y deportes.", "2025-11-15", 3],
  ];
  for (const [titulo, desc, fecha, img] of noticias)
    await pool.query(
      "INSERT INTO noticias (id_usuario, titulo, descripcion, fecha, imagen) VALUES (?,?,?,?,?)",
      [u.insertId, titulo, desc, fecha, `${FRONT}/portadas/juego-${img}.svg`],
    );

  await pool.commit();
  const [[c]] = await pool.query(
    "SELECT (SELECT COUNT(*) FROM productos) p, (SELECT COUNT(*) FROM usuarios) u, (SELECT COUNT(*) FROM noticias) n",
  );
  console.log(`Datos de ejemplo cargados: ${c.p} productos, ${c.u} usuario admin, ${c.n} noticias.`);
} catch (error) {
  await pool.rollback();
  throw error;
} finally {
  await pool.query("SELECT RELEASE_LOCK('tienda_seed')");
  pool.release();
  await connectionPool.end();
}
