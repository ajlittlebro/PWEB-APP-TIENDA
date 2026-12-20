import axios from "./axios.js";

export const getProductosGenerosRequest = () => axios.get("/tienda/productosgeneros");

export const getProductoGeneroRequest = (idproducto, idgenero) => axios.get("/crud/productosgeneros/" + idproducto + "/" + idgenero);

export const createProductoGeneroRequest = (productogenero) => {
  return axios.post("/crud/productosgeneros", productogenero);
};
export const updateProductoGeneroRequest = (producto, genero, datos) =>
  axios.put(`/crud/productosgeneros/${producto}/${genero}`, datos);
export const deleteProductoGeneroRequest = (idproducto, idgenero) =>
axios.delete(`/crud/productosgeneros/${idproducto}/${idgenero}`);

