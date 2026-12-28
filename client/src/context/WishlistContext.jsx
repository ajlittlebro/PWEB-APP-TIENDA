import { t } from "../idioma";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import { useCallback, useState } from "react";
import {
  getWishlist,
  addToWishlist,
  deleteProductoWishlist,
  deleteWishlist,
  addCarrito,
  addProductoCarrito,
} from "../api/wishlist";

import { WishlistContext } from "./WishlistContext.js";

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  const getWishlistData = useCallback(async () => {
    try {
      if (!dataLoaded) {
        setLoadError(false);
        const res = await getWishlist();
        setWishlist(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      setLoadError(true);
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  }, [dataLoaded]);

  const addToWishlistItem = async (id_producto) => {
    try {
      await addToWishlist(id_producto);
      toast.success(t("Lista actualizada"));
      setDataLoaded(false);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  const deleteWishlistItem = async (id_producto) => {
    try {
      await deleteProductoWishlist(id_producto);
      setWishlist((prevWishlist) => prevWishlist.filter((producto) => producto.id_producto !== id_producto));
      setDataLoaded(false);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  const clearWishlist = async () => {
    try {
      await deleteWishlist();
      setWishlist([]);
      setDataLoaded(false);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  const addToCarritoFromWishlist = async () => {
    try {
      await addCarrito();
      setDataLoaded(false);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  const addProductoToCarrito = async (id_producto) => {
    try {
      await addProductoCarrito(id_producto);
      toast.success(t("Agregado al carrito"));
      setDataLoaded(false);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || t("No se pudo completar la operación"));
      return false;
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        dataLoaded,
        loadError,
        wishlist,
        getWishlistData,
        addToWishlistItem,
        deleteWishlistItem,
        clearWishlist,
        addToCarritoFromWishlist,
        addProductoToCarrito,
        setDataLoaded,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

WishlistProvider.propTypes = { children: PropTypes.node.isRequired };
