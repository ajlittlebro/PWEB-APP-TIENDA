import { t } from "../idioma";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import { useCallback, useState } from "react";
import { getCarrito, addToCarrito, updateCarrito, deleteProductoCarrito, clearCarrito } from "../api/carrito";

import { CarritoContext } from "./CarritoContext.js";

export function CarritoProvider({ children }) {
  const [carrito, setCarrito] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  const getCarritoData = useCallback(async () => {
    try {
      if (!dataLoaded) {
        setLoadError(false);
        const res = await getCarrito();
        setCarrito(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      setLoadError(true);
      if (error.response?.status === 409) setDataLoaded(false);
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  }, [dataLoaded]);

  const addToCarritoItem = async (id_producto) => {
    try {
      await addToCarrito(id_producto);
      toast.success(t("Carrito actualizado"));
      setDataLoaded(false);
      return true;
    } catch (error) {
      if (error.response?.status === 409) setDataLoaded(false);
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  const updateCarritoItem = async (id_producto, cantidad) => {
    try {
      await updateCarrito(id_producto, cantidad);
      setDataLoaded(false);
      return true;
    } catch (error) {
      if (error.response?.status === 409) setDataLoaded(false);
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  const deleteCarritoItem = async (id_producto) => {
    try {
      await deleteProductoCarrito(id_producto);
      setCarrito((prevCarrito) => prevCarrito.filter((producto) => producto.id_producto !== id_producto));
      setDataLoaded(false);
      return true;
    } catch (error) {
      if (error.response?.status === 409) setDataLoaded(false);
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  const clearCarritoData = async () => {
    try {
      await clearCarrito();
      setCarrito([]);
      setDataLoaded(false);
      return true;
    } catch (error) {
      if (error.response?.status === 409) setDataLoaded(false);
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  return (
    <CarritoContext.Provider
      value={{
        dataLoaded,
        loadError,
        carrito,
        getCarritoData,
        addToCarritoItem,
        updateCarritoItem,
        deleteCarritoItem,
        clearCarritoData,
        setDataLoaded,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
}

CarritoProvider.propTypes = { children: PropTypes.node.isRequired };
