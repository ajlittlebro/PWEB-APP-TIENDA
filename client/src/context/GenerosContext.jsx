import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createGeneroRequest,
  getGenerosRequest,
  deleteGeneroRequest,
  getGeneroRequest,
  updateGeneroRequest,
} from "../api/generos.js";

import { generosContext } from "./GenerosContext.js";

export function GeneroProvider({ children }) {
  const [generos, setGeneros] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const getGeneros = useCallback(async () => {
    try {
      if (!dataLoaded) {
        const res = await getGenerosRequest();
        setGeneros(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      console.error(error);
    }
  }, [dataLoaded]);
  const createGenero = async (genero) => {
    return createGeneroRequest(genero);
  };

  const deleteGenero = async (id) => {
    try {
      const res = await deleteGeneroRequest(id);
      if (res.status === 204) setGeneros(generos.filter((genero) => genero.id_genero !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const getGenero = useCallback(async (id) => {
    try {
      const res = await getGeneroRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  const updateGenero = (id, genero) => updateGeneroRequest(id, genero);

  return (
    <generosContext.Provider
      value={{
        generos,
        createGenero,
        getGeneros,
        deleteGenero,
        getGenero,
        updateGenero,
        setDataLoaded,
      }}
    >
      {children}
    </generosContext.Provider>
  );
}

GeneroProvider.propTypes = { children: PropTypes.node.isRequired };
