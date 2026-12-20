import { createContext, useContext } from "react";

export const desarrolladoresContext = createContext();

export const useDesarrolladores = () => {
  const context = useContext(desarrolladoresContext);

  if (!context) {
    throw new Error("useDesarrolladores must be used within a DesarrolladorProvider");
  }

  return context;
};
