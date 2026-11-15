import Jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";
function createAccessToken(payload) {
  return new Promise((resolve, reject) => {
    Jwt.sign(
      payload,
      JWT_SECRET,
      {
        expiresIn: "1d",
      },
      (err, token) => {
        if (err) reject(err);
        resolve(token);
      }
    );
  });
}

export default createAccessToken;
