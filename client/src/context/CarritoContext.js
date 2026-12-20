import { createContext, useContext } from "react";

export const CarritoContext = createContext();

export const useCarrito = () => {
  const context = useContext(CarritoContext);

  if (!context) {
    throw new Error("useCarrito must be used within a CarritoProvider");
  }

  return context;
};
