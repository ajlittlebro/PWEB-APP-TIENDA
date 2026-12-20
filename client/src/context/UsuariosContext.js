import { createContext, useContext } from "react";

export const usuariosContext = createContext();

export const useUsuarios = () => {
  const context = useContext(usuariosContext);

  if (!context) {
    throw new Error("useUsuarios must be used within a UsuarioProvider");
  }

  return context;
};
