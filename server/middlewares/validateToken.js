import Jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";
export const authRequired = (req, res, next) => {
  const { token } = req.cookies;
  if (!token)
    return res.status(401).json({
      message: "No token, authorization denied",
    });
  Jwt.verify(token, JWT_SECRET, (err, usuario) => {
    if (err)
      return res.status(403).json({
        message: "Invalid Token",
      });
      req.usuario = usuario;
    next();
  });
};
