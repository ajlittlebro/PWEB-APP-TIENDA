# Videogame Store – Full-Stack Web Application & Admin Dashboard

> **🔒 Security update (November 2026):** this repository was reviewed for security and data protection. Hard-coded credentials (Cloudinary API key/secret and the JWT signing secret) were moved to environment variables (see `.env.example`) and removed from the Git history.

University project (Programación Web, FIME – UANL, 2024–2025): a multi-tier web application for an online videogame store with a public storefront, a protected admin CRUD dashboard and a RESTful API backed by a relational MySQL database.

> Source code for learning and portfolio purposes. It is not deployed as a production shop.

## Architecture

```
┌──────────────────────────────┐   HTTP/JSON (axios)   ┌─────────────────────────────┐   SQL    ┌───────────┐
│  client/  React 18 + Vite    │ ⇄ cookies (JWT)  ⇄    │  server/  Node.js + Express │ ⇄      │  MySQL    │
│  • Storefront                │                       │  • REST routes per resource │        │  schema:  │
│  • Admin CRUD dashboard      │                       │  • JWT auth middleware      │        │  BDD.sql  │
│  • Context API state         │                       │  • Zod request validation   │        └───────────┘
└──────────────────────────────┘                       │  • Cloudinary image upload  │
                                                       └─────────────────────────────┘
```

### Frontend (`client/`)
- **React 18** with **Vite** and **React Router 6**
- **Context API** for shared state – one provider per domain (e.g. `AuthContext`, `CarritoContext`, `WishlistContext`, `ProductosContext`)
- **Tailwind CSS** for the responsive UI
- **TanStack Table** for sortable/filterable admin tables
- **React Hook Form** for forms, **axios** for API calls (with credentials, so the browser sends the session cookie)
- Storefront: catalog with dynamic filtering, product pages, cart and wishlist, user account pages
- Admin dashboard (`/crud`): create/read/update/delete for products, genres, platforms, publishers, developers, images, news and users; only reachable after authentication (`RutaProtegida`) and for administrators (`RutaAdmin`)

### Backend (`server/`)
- **Node.js** + **Express 4** (ES modules)
- **JWT** (`jsonwebtoken`) issued at login and stored in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production), so client-side JavaScript cannot read it
- **Role-based access control on the server:** `authRequired` checks the session and `requireRole` checks the user's role in the database on every request. Logged-in customers can read catalog data; only administrators can create, update or delete records and manage users and roles (otherwise `403`)
- **bcryptjs** for password hashing
- **Zod** schemas for request validation
- **Cloudinary** (via `express-fileupload`) for image uploads
- **mysql2/promise** connection pool

### Database (`server/sql/BDD.sql`)
Relational MySQL schema with the tables `usuarios`, `roles`, `productos`, `generos`, `productos_generos` (n:m), `plataformas`, `editoras`, `desarrolladores`, `imagenes`, `noticias`, `carrito`, `wishlist`, `ventas`, `detalle_venta` and `metododepago`.

## Getting started

Requirements: Node.js 18+, a local MySQL server and a Cloudinary account (for image uploads).

```bash
# 1. Database
mysql -u root -p < server/sql/BDD.sql

# 2. Environment variables
cp .env.example .env        # then fill in your own values

# 3. Backend (http://localhost:4000)
npm install
npm run dev

# 4. Frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

### Alternative: MySQL and the API in Docker

On Windows with Docker Desktop, `docker/iniciar.ps1` starts MySQL 8 and the API (Node 22 LTS) in containers, loads the schema and sample data on the first run, and starts the Vite frontend. `docker/detener.ps1` stops the containers and `docker/cargar-datos.ps1` reloads the sample data (`docker/seed.mjs`).

### Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `4000`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection |
| `JWT_SECRET` | Secret used to sign and verify JWTs (required) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Admin user created by `docker/seed.mjs` (local sample data only) |

`.env` is listed in `.gitignore` and must never be committed.

## Project structure

```
client/            React frontend (Vite)
  src/api/         axios request functions per resource
  src/context/     Context API providers
  src/pages/tienda Storefront pages
  src/pages/crud   Admin dashboard pages
server/            Express API
  routes/          REST routes per resource
  controllers/     Request handlers
  middlewares/     JWT auth, role check + Zod validation
  libs/            JWT and Cloudinary helpers
  schemas/         Zod schemas
  sql/BDD.sql      Database schema
docker/            Local MySQL + API containers and sample data
```

## Author

Alain Josué Tolentino Ibarra – [Portfolio](https://alain-tolentino-portfolio.vercel.app/en/) · [GitHub](https://github.com/ajlittlebro)
