import { createContext, useContext } from "react";

export const generosContext = createContext();

export const useGeneros = () => {
  const context = useContext(generosContext);

  if (!context) {
    throw new Error("useGeneros must be used within a GeneroProvider");
  }

  return context;
};
