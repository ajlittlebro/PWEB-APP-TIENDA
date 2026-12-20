import "dotenv/config";
import { PORT } from "./config.js";
import app from "./app.js";
import { pool } from "./db.js";
import { migrate } from "./migrate.js";

await migrate(pool);
app.listen(PORT, () => console.log("API listening on port " + PORT));
