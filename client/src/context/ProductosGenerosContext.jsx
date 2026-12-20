import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createProductoGeneroRequest,
  getProductosGenerosRequest,
  deleteProductoGeneroRequest,
  getProductoGeneroRequest,
  updateProductoGeneroRequest,
} from "../api/prodgen";

import { productosGenerosContext } from "./ProductosGenerosContext.js";

export function ProductosGenerosProvider({ children }) {
  const [productosGeneros, setProductosGeneros] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const getProductosGeneros = useCallback(async () => {
    try {
      if (!dataLoaded) {
        const res = await getProductosGenerosRequest();
        setProductosGeneros(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      console.error(error);
    }
  }, [dataLoaded]);

  const createProductoGenero = (datos) => createProductoGeneroRequest(datos);

  const deleteProductoGenero = async (idProducto, idGenero) => {
    try {
      const res = await deleteProductoGeneroRequest(idProducto, idGenero);
      if (res.status === 204) {
        setProductosGeneros((prevProductosGeneros) =>
          prevProductosGeneros.filter((pg) => !(pg.id_producto === idProducto && pg.id_genero === idGenero)),
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  const getProductoGenero = useCallback(async (idProducto, idGenero) => {
    try {
      const res = await getProductoGeneroRequest(idProducto, idGenero);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);
  const updateProductoGenero = (producto, genero, datos) =>
    updateProductoGeneroRequest(producto, genero, datos);

  return (
    <productosGenerosContext.Provider
      value={{
        productosGeneros,
        getProductosGeneros,
        createProductoGenero,
        deleteProductoGenero,
        getProductoGenero,
        setDataLoaded,
        updateProductoGenero,
      }}
    >
      {children}
    </productosGenerosContext.Provider>
  );
}

ProductosGenerosProvider.propTypes = { children: PropTypes.node.isRequired };
