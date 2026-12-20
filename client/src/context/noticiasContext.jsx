import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createNoticiaRequest,
  getNoticiasRequest,
  deleteNoticiaRequest,
  getNoticiaRequest,
  updateNoticiaRequest,
} from "../api/noticias.js";

import { noticiasContext } from "./noticiasContext.js";

export function NoticiaProvider({ children }) {
  const [noticias, setNoticias] = useState([]);
  const getNoticias = useCallback(async () => {
    try {
      const res = await getNoticiasRequest();
      setNoticias(res.data);
    } catch (error) {
      console.error(error);
    }
  }, []);
  const createNoticia = async (noticia) => {
    return createNoticiaRequest(noticia);
  };

  const deleteNoticia = async (id) => {
    try {
      const res = await deleteNoticiaRequest(id);
      if (res.status === 204) setNoticias(noticias.filter((noticia) => noticia.id_noticia !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const getNoticia = useCallback(async (id) => {
    try {
      const res = await getNoticiaRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  const updateNoticia = (id, noticia) => updateNoticiaRequest(id, noticia);

  return (
    <noticiasContext.Provider
      value={{
        noticias,
        createNoticia,
        getNoticias,
        deleteNoticia,
        getNoticia,
        updateNoticia,
      }}
    >
      {children}
    </noticiasContext.Provider>
  );
}

NoticiaProvider.propTypes = { children: PropTypes.node.isRequired };
