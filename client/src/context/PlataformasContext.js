import { createContext, useContext } from "react";

export const plataformasContext = createContext();

export const usePlataformas = () => {
  const context = useContext(plataformasContext);

  if (!context) {
    throw new Error("usePlataformas must be used within a PlataformaProvider");
  }

  return context;
};
