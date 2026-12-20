import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createImagenRequest,
  getImagenesRequest,
  deleteImagenRequest,
  getImagenRequest,
  updateImagenRequest,
} from "../api/imagenes.js";

import { imagenesContext } from "./ImagenesContext.js";

export function ImagenProvider({ children }) {
  const [imagenes, setImagenes] = useState([]);
  const getImagenes = useCallback(async () => {
    try {
      const res = await getImagenesRequest();
      setImagenes(res.data);
    } catch (error) {
      console.error(error);
    }
  }, []);
  const createImagen = async (imagen) => {
    return createImagenRequest(imagen);
  };

  const deleteImagen = async (id) => {
    try {
      const res = await deleteImagenRequest(id);
      if (res.status === 204) setImagenes(imagenes.filter((imagen) => imagen.id_imagen !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const getImagen = useCallback(async (id) => {
    try {
      const res = await getImagenRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  const updateImagen = (id, imagen) => updateImagenRequest(id, imagen);

  return (
    <imagenesContext.Provider
      value={{
        imagenes,
        createImagen,
        getImagen,
        deleteImagen,
        getImagenes,
        updateImagen,
      }}
    >
      {children}
    </imagenesContext.Provider>
  );
}

ImagenProvider.propTypes = { children: PropTypes.node.isRequired };
