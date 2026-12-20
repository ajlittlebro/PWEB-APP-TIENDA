export const PORT = process.env.PORT || 4000;
export const FRONTEND_URL = new URL(process.env.FRONTEND_URL || "http://localhost:5173").origin;
export const PUBLIC_API_URL = new URL(process.env.PUBLIC_API_URL || "http://localhost:" + PORT).origin;
export const DB_HOST = process.env.DB_HOST || "localhost";
export const DB_USER = process.env.DB_USER || "root";
export const DB_PASSWORD = process.env.DB_PASSWORD || "";
export const DB_NAME = process.env.DB_NAME || "tienda-db";
export const DB_PORT = process.env.DB_PORT || "3306";

// Secret used to sign and verify JSON Web Tokens. Must be set in .env.
export const JWT_SECRET = process.env.JWT_SECRET;

export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

if (!JWT_SECRET) {
  throw new Error("Missing JWT_SECRET environment variable. Copy .env.example to .env and set it.");
}
