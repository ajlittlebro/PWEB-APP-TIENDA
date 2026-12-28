import { t } from "../idioma";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import { Fragment, createContext, useContext, useEffect, useState } from "react";
import {
  crearUsuarioRequest,
  loginRequest,
  entrarDemoRequest,
  verifyTokenRequest,
  logoutRequest,
  updateCuentaRequest,
  deleteCuentaRequest,
} from "../api/auth.api.js";

export const AuthContext = createContext();

export const UseAuth = () => {
  const Context = useContext(AuthContext);
  if (!Context) {
    throw new Error("useAuth must be used within an authProvider");
  }
  return Context;
};
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setisAuthenticated] = useState(false);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const autenticar = async (peticion, datos) => {
    try {
      setErrors([]);
      const res = await peticion(datos);
      setUser(res.data);
      setisAuthenticated(true);
    } catch (error) {
      const data = error.response?.data;
      setErrors(Array.isArray(data) ? data : [data?.message || t("No se pudo iniciar sesión")]);
    }
  };
  const signup = (datos) => autenticar(crearUsuarioRequest, datos);
  const signin = (datos) => autenticar(loginRequest, datos);
  const entrarDemo = (tipo) => autenticar(entrarDemoRequest, tipo);

  const updateCuenta = async (datos) => {
    try {
      const res = await updateCuentaRequest(datos);
      setUser(res.data);
      toast.success(t("Cuenta actualizada"));
      return true;
    } catch (error) {
      const data = error.response?.data;
      toast.error(data?.message || (Array.isArray(data) && data[0]) || t("Revisa tus datos"));
      return false;
    }
  };

  const deleteCuenta = async (datos) => {
    try {
      await deleteCuentaRequest(datos);
      setUser(null);
      setisAuthenticated(false);
      toast.success(t("Cuenta eliminada"));
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || t("No se pudo eliminar tu cuenta"));
      return false;
    }
  };

  const logout = async () => {
    // La cookie es httpOnly: solo el servidor puede borrarla.
    try {
      await logoutRequest();
    } catch (error) {
      toast.error(t("No se pudo cerrar la sesión"));
      return;
    }
    setisAuthenticated(false);
    setUser(null);
  };
  useEffect(() => {
    if (errors.length > 0) {
      const timer = setTimeout(() => {
        setErrors([]);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [errors]);

  useEffect(() => {
    async function checkLogin() {
      // El navegador envía la cookie httpOnly; el servidor decide si la sesión es válida.
      try {
        const res = await verifyTokenRequest();
        if (!res.data) {
          setisAuthenticated(false);
          setLoading(false);
          return;
        }

        setisAuthenticated(true);
        setUser(res.data);
        setLoading(false);
      } catch (error) {
        setisAuthenticated(false);
        setUser(null);
        setLoading(false);
      }
    }
    checkLogin();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        updateCuenta,
        deleteCuenta,
        signup,
        signin,
        entrarDemo,
        logout,
        loading,
        user,
        isAuthenticated,
        errors,
      }}
    >
      <Fragment key={user?.id || 0}>{children}</Fragment>
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = { children: PropTypes.node.isRequired };
