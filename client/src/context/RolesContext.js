import { createContext, useContext } from "react";

export const rolesContext = createContext();

export const useRoles = () => {
  const context = useContext(rolesContext);

  if (!context) {
    throw new Error("useRoles must be used within a RolProvider");
  }

  return context;
};
