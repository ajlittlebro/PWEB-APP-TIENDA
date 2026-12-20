import { createContext, useContext } from "react";

export const editorasContext = createContext();

export const useEditoras = () => {
  const context = useContext(editorasContext);

  if (!context) {
    throw new Error("useEditoras must be used within a EditoraProvider");
  }

  return context;
};
