import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createPlataformaRequest,
  getPlataformasRequest,
  deletePlataformaRequest,
  getPlataformaRequest,
  updatePlataformaRequest,
} from "../api/plataformas.js";

import { plataformasContext } from "./PlataformasContext.js";

export function PlataformaProvider({ children }) {
  const [plataformas, setPlataformas] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const getPlataformas = useCallback(async () => {
    try {
      if (!dataLoaded) {
        const res = await getPlataformasRequest();
        setPlataformas(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      console.error(error);
    }
  }, [dataLoaded]);
  const createPlataforma = async (plataforma) => {
    return createPlataformaRequest(plataforma);
  };

  const deletePlataforma = async (id) => {
    try {
      const res = await deletePlataformaRequest(id);
      if (res.status === 204)
        setPlataformas(plataformas.filter((plataforma) => plataforma.id_plataforma !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const getPlataforma = useCallback(async (id) => {
    try {
      const res = await getPlataformaRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  const updatePlataforma = (id, plataforma) => updatePlataformaRequest(id, plataforma);

  return (
    <plataformasContext.Provider
      value={{
        plataformas,
        createPlataforma,
        getPlataformas,
        deletePlataforma,
        getPlataforma,
        updatePlataforma,
        setDataLoaded,
      }}
    >
      {children}
    </plataformasContext.Provider>
  );
}

PlataformaProvider.propTypes = { children: PropTypes.node.isRequired };
