import { createContext, useContext } from "react";

export const noticiasContext = createContext();

export const useNoticias = () => {
  const context = useContext(noticiasContext);

  if (!context) {
    throw new Error("useNoticias must be used within a NoticiaProvider");
  }

  return context;
};
