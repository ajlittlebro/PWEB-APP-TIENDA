import axios from "./axios.js";

export const getMetodosRequest = () => axios.get("/tienda/metodos");
export const createMetodoRequest = (data) => axios.post("/crud/metodos", data);
export const updateMetodoRequest = (id, data) => axios.put("/crud/metodos/" + id, data);
export const deleteMetodoRequest = (id) => axios.delete("/crud/metodos/" + id);
export const createVentaRequest = (data) => axios.post("/tienda/compras", data);
export const getMisComprasRequest = () => axios.get("/tienda/compras");
export const getVentasRequest = () => axios.get("/crud/ventas");
export const updateVentaRequest = (id, estado) => axios.put("/crud/ventas/" + id, { estado });
