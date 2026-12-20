import { createContext, useContext } from "react";

export const productosGenerosContext = createContext();

export const useProductosGeneros = () => {
  const context = useContext(productosGenerosContext);

  if (!context) {
    throw new Error("useProductosGeneros must be used within a ProductosGenerosProvider");
  }

  return context;
};
