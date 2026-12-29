# Videogame Store

**Live demo:** [tienda-videojuegos-demo.vercel.app](https://tienda-videojuegos-demo.vercel.app), without an account and with fictitious data

React and Express storefront with a MySQL inventory and an administration panel. It began as coursework for *Programación Web* at FIME, UANL. The interface is written in Spanish and translated into German and English; prices are in Mexican pesos. Checkout simulates an order and shipping. No money changes hands.

| Area | Technology |
| --- | --- |
| Front end | React 18, Vite, Tailwind CSS, React Router, React Hook Form, Axios |
| API | Node.js 22, Express 4, Zod, session cookie with a signed token |
| Database | MySQL 8, or TiDB Cloud for the live demo; 17 tables |
| Checks | Node test runner, Playwright, GitHub Actions |

![Storefront with sample products](docs/catalog-1440.png)

[Mobile view](docs/catalog-360.png) · [Tablet view](docs/catalog-768.png)

## How it works

The storefront uses React Router, React Hook Form and Axios. Express checks the session cookie and looks up the current role in MySQL. The admin panel loads on demand. A customer can filter the catalog, save games, adjust quantities and see previous orders. Administrators manage the catalog, genres, media, news, accounts, payment methods and shipping status.

Checkout locks the cart and stock rows, checks current prices and quantities and writes the order, line items and shipping record in one transaction. If a price changes, the cart stays intact. The media handlers remove old files after a successful database commit and skip files that another record still uses. Cleanup is best effort. A storage outage may leave an unused file.

## Public demo

`DEMO_MODE=true` on the server and `VITE_DEMO=true` in the frontend build turn the store into the [demo without accounts](https://tienda-videojuegos-demo.vercel.app):

- One click creates a temporary fictitious customer with a cart, a wish list and simulated orders of their own. Nobody types a name, an email, a password or an address.
- A second button opens the administration panel in read-only mode.
- The API refuses every change that is not on a short list ([server/demo](server/demo/index.js)).
- Demo customers older than 24 hours are deleted with their orders, once a day or when the next visitor arrives. The stock is refilled.
- The interface is available in German, English and Spanish. The Spanish wording is the key of the dictionaries in [client/src/textos](client/src/textos), and `tests/languages.test.js` fails if a text is missing.

[vercel.json](vercel.json) and [api/index.js](api/index.js) run the frontend and the API on one Vercel domain with a TiDB Cloud Starter database. The build prepares the database. Its connection comes from the variables of the TiDB integration (TIDB_HOST, TIDB_PORT, TIDB_USER, TIDB_PASSWORD, TIDB_DATABASE) or from DB_HOST, DB_PORT, DB_USER, DB_PASSWORD and DB_NAME. Set DB_SSL=true for hosted databases.

`integration/demo.test.js` checks the demo against an empty MySQL or TiDB database. `e2e/demo.test.js` checks its languages in Chrome.

## Local setup

Use Node.js 22.12 or later and npm. Start in the repository root. Run the following in PowerShell.

```powershell
npm ci
npm ci --prefix client
Copy-Item .env.example .env -NoClobber
```

Set DB_PASSWORD, JWT_SECRET and SEED_ADMIN_PASSWORD in the local .env file. Use a random secret and a unique password for the sample administrator. Retain the database name tienda-db. Leave Cloudinary variables blank for local JPG, PNG and WebP storage. Keep credentials outside Git. Existing installations can keep their .env file.

### Windows with Docker Desktop

With Docker Desktop running, execute the following command.

```powershell
.\docker\iniciar.ps1
```

MySQL listens on 127.0.0.1 port 3307, the API on port 4000 and Vite on port 5173. The script starts the storefront and loads fixtures for a new database. Use docker/detener.ps1 to stop the services. The seed script refuses to clear an existing store. Back up existing data before changing versions. Different copies of this repo use the same Docker project and volume by default.

### Existing MySQL 8 installation

Set DB_PORT to the actual database port and run `npm run db:setup`. It creates the database, the tables and, if the store is empty, the sample data. Running it again changes nothing. Start the API with `npm start` and Vite with `npm run dev --prefix client` in a second terminal. The API initializes missing columns, role IDs 1 and 2, recovery and shipping tables. It needs permission to perform those schema changes.

## Checks

```powershell
npm test
npm run lint --prefix client
npm run build --prefix client
npm run test:e2e
```

The Node tests cover HTTP routes, sessions, checkout conflicts, rollback, media cleanup and recovery with simulated external services. Browser tests use an installed Google Chrome and mock API responses. The GitHub Actions workflow additionally prepares a temporary MySQL 8 instance to test registration, a purchase, stock and order history. It runs after a push or pull request.

For a manual check, open [API health](http://localhost:4000/api/ping) and the [catalog](http://localhost:5173/tienda/catalogo). Register a fictional customer, search for a game, add it twice, adjust the quantity and place a simulated order. Show the order history. Log out and open [employee login](http://localhost:5173/crud/login) with the seeded administrator to show inventory and shipping. The seed script only runs on an empty store.

## Optional services and hosting

- FRONTEND_URL sets the allowed browser origin and recovery link origin. PUBLIC_API_URL sets the public origin for local uploads. Use HTTPS in production.
- Set RESEND_API_KEY and MAIL_FROM for password recovery. A one-use link expires in 15 minutes. Without a configured sender the storefront reports that recovery is disabled. Delivery is not guaranteed by the local tests.
- Set all three CLOUDINARY variables for cloud storage. Otherwise persist upload/imagenes on disk.
- The frontend reads client/.env.example at setup time only if copied to client/.env. Configure VITE_SUPPORT_EMAIL and the optional social links with real contact details. Empty entries are hidden.
- Serve client/dist with history fallback to index.html. Proxy /api and /imagenes to Express on the same origin or set VITE_API_URL at build time. Keep NODE_ENV=production behind HTTPS. Do not expose the database or include administrative credentials in a public deployment.
- This is a portfolio project. Before opening public access with real accounts, review account abuse controls, backups, media rights and external service quotas.

## Author

Alain Josué Tolentino Ibarra · [Portfolio](https://alain-tolentino-portfolio.vercel.app/en/) · [GitHub](https://github.com/ajlittlebro)
