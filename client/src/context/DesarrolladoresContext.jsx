import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createDesarrolladorRequest,
  getDesarrolladorRequest,
  deleteDesarrolladorRequest,
  getDesarrolladoresRequest,
  updateDesarrolladorRequest,
} from "../api/desarrolladores.js";

import { desarrolladoresContext } from "./DesarrolladoresContext.js";

export function DesarrolladorProvider({ children }) {
  const [desarrolladores, setDesarrolladores] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const getDesarrolladores = useCallback(async () => {
    try {
      if (!dataLoaded) {
        const res = await getDesarrolladoresRequest();
        setDesarrolladores(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      console.error(error);
    }
  }, [dataLoaded]);
  const createDesarrollador = async (desarrollador) => {
    return createDesarrolladorRequest(desarrollador);
  };

  const deleteDesarrollador = async (id) => {
    try {
      const res = await deleteDesarrolladorRequest(id);
      if (res.status === 204)
        setDesarrolladores(desarrolladores.filter((desarrollador) => desarrollador.id_desarrollador !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const getDesarrollador = useCallback(async (id) => {
    try {
      const res = await getDesarrolladorRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  const updateDesarrollador = (id, desarrollador) => updateDesarrolladorRequest(id, desarrollador);

  return (
    <desarrolladoresContext.Provider
      value={{
        setDataLoaded,
        desarrolladores,
        createDesarrollador,
        getDesarrollador,
        deleteDesarrollador,
        getDesarrolladores,
        updateDesarrollador,
      }}
    >
      {children}
    </desarrolladoresContext.Provider>
  );
}

DesarrolladorProvider.propTypes = { children: PropTypes.node.isRequired };
