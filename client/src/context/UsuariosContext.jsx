import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createUsuarioRequest,
  getUsuarioRequest,
  deleteUsuarioRequest,
  getUsuariosRequest,
  updateUsuarioRequest,
} from "../api/usuarios.js";

import { usuariosContext } from "./UsuariosContext.js";

export function UsuarioProvider({ children }) {
  const [usuarios, setUsuarios] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const getUsuarios = useCallback(async () => {
    try {
      if (!dataLoaded) {
        const res = await getUsuariosRequest();
        setUsuarios(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      console.error(error);
    }
  }, [dataLoaded]);
  const createUsuario = async (usuario) => {
    return createUsuarioRequest(usuario);
  };

  const deleteUsuario = async (id) => {
    try {
      const res = await deleteUsuarioRequest(id);
      if (res.status === 204) setUsuarios(usuarios.filter((usuario) => usuario.id_usuario !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const getUsuario = useCallback(async (id) => {
    try {
      const res = await getUsuarioRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  const updateUsuario = (id, usuario) => updateUsuarioRequest(id, usuario);

  return (
    <usuariosContext.Provider
      value={{
        usuarios,
        createUsuario,
        getUsuario,
        deleteUsuario,
        getUsuarios,
        updateUsuario,
        setDataLoaded,
      }}
    >
      {children}
    </usuariosContext.Provider>
  );
}

UsuarioProvider.propTypes = { children: PropTypes.node.isRequired };
