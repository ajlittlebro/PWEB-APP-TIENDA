import { createContext, useContext, useEffect, useState } from "react";
import {
  crearUsuarioRequest,
  loginRequest,
  verifyTokenRequest,
  logoutRequest,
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
  const signup = async (user) => {
    try {
      const res = await crearUsuarioRequest(user);
      console.log(res.data);
      setUser(res.data);
      setisAuthenticated(true);
    } catch (error) {
      console.log(error.response);
      setErrors(error.response.data);
    }
  };

  const signin = async (user) => {
    try {
      const res = await loginRequest(user);
      console.log(res);
      setisAuthenticated(true);
      setUser(res.data);
    } catch (error) {
      if (Array.isArray(error.response.data)) {
        return setErrors(error.response.data);
      }
      setErrors([error.response.data.message]);
    }
  };

  const logout = async () => {
    // La cookie es httpOnly: solo el servidor puede borrarla.
    try {
      await logoutRequest();
    } catch (error) {
      console.log(error);
    }
    setisAuthenticated(false);
    setUser(null);
  };
  useEffect(() => {
    if (errors.length > 0) {
      const timer = setTimeout(() => {
        setErrors([]);
      }, 1000);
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
        console.log(error);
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
        signup,
        signin,
        logout,
        loading,
        user,
        isAuthenticated,
        errors,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
