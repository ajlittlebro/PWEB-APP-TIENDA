import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: "dgc9p61lb",
  api_key: "REMOVED_SECRET",
  api_secret: "REMOVED_SECRET",
});

export const uploadImagen = async (filePath) => {
  return await cloudinary.uploader.upload(filePath, {
    folder: "ImagenesPWEB",
  });
};

export const deleteImagen = async (public_id) => {
  return await cloudinary.uploader.destroy(public_id);
};
