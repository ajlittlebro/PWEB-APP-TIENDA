import { v2 as cloudinary } from "cloudinary";
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} from "../config.js";

// Credentials are read from environment variables (see .env.example).
cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

export const uploadImagen = async (filePath) => {
  return await cloudinary.uploader.upload(filePath, {
    folder: "ImagenesPWEB",
  });
};

export const deleteImagen = async (public_id) => {
  return await cloudinary.uploader.destroy(public_id);
};
