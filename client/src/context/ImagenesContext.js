import { createContext, useContext } from "react";

export const imagenesContext = createContext();

export const useImagenes = () => {
  const context = useContext(imagenesContext);

  if (!context) {
    throw new Error("useImagenes must be used within a ImagenProvider");
  }

  return context;
};
