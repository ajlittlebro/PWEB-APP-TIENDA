import axios from "./axios.js";

export const crearUsuarioRequest = (user) => axios.post("/register", user);

export const entrarDemoRequest = (tipo) => axios.post("/demo/" + tipo);

export const loginRequest = (user) => axios.post("/login", user);

export const verifyTokenRequest = () => axios.get("/verify");

export const logoutRequest = () => axios.post("/logout");

export const updateCuentaRequest = (data) => axios.put("/profile", data);
export const deleteCuentaRequest = (data) => axios.delete("/profile", { data });
