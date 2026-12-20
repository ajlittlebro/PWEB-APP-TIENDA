import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import {
  createProductoRequest,
  getInventoryRequest,
  deleteProductoRequest,
  getInventoryItemRequest,
  updateProductoRequest,
} from "../api/productos.js";

import { productosContext } from "./ProductosContext.js";

export function ProductoProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const getProductos = useCallback(async () => {
    try {
      if (!dataLoaded) {
        const res = await getInventoryRequest();
        setProductos(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      console.error(error);
    }
  }, [dataLoaded]);
  const createProducto = async (producto) => {
    return createProductoRequest(producto);
  };

  const deleteProducto = async (id) => {
    try {
      const res = await deleteProductoRequest(id);
      if (res.status === 204) setProductos(productos.filter((producto) => producto.id_producto !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const getProducto = useCallback(async (id) => {
    try {
      const res = await getInventoryItemRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  const updateProducto = (id, producto) => updateProductoRequest(id, producto);

  return (
    <productosContext.Provider
      value={{
        productos,
        createProducto,
        getProducto,
        deleteProducto,
        getProductos,
        updateProducto,
        dataLoaded,
        setDataLoaded,
      }}
    >
      {children}
    </productosContext.Provider>
  );
}

ProductoProvider.propTypes = { children: PropTypes.node.isRequired };
