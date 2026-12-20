import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createEditoraRequest,
  getEditoraRequest,
  deleteEditoraRequest,
  getEditorasRequest,
  updateEditoraRequest,
} from "../api/editoras.js";

import { editorasContext } from "./EditorasContext.js";

export function EditoraProvider({ children }) {
  const [editoras, setEditoras] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const getEditoras = useCallback(async () => {
    try {
      if (!dataLoaded) {
        const res = await getEditorasRequest();
        setEditoras(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      console.error(error);
    }
  }, [dataLoaded]);
  const createEditora = async (editora) => {
    return createEditoraRequest(editora);
  };

  const deleteEditora = async (id) => {
    try {
      const res = await deleteEditoraRequest(id);
      if (res.status === 204) setEditoras(editoras.filter((editora) => editora.id_editora !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const getEditora = useCallback(async (id) => {
    try {
      const res = await getEditoraRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  const updateEditora = (id, editora) => updateEditoraRequest(id, editora);

  return (
    <editorasContext.Provider
      value={{
        editoras,
        createEditora,
        getEditoras,
        deleteEditora,
        getEditora,
        updateEditora,
        setDataLoaded,
      }}
    >
      {children}
    </editorasContext.Provider>
  );
}

EditoraProvider.propTypes = { children: PropTypes.node.isRequired };
