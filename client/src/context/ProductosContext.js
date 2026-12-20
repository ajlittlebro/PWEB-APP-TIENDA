import { createContext, useContext } from "react";

export const productosContext = createContext();

export const useProductos = () => {
  const context = useContext(productosContext);

  if (!context) {
    throw new Error("useProductos must be used within a ProductoProvider");
  }

  return context;
};
