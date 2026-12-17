import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function generateAccessToken(userId, tokenVersion) {
  return jwt.sign(
    {
      sub: userId.toString(),
      tokenVersion,
    },
    env.JWT_SECRET,
    {
      expiresIn: "3d",
      issuer: "edujain-api",
      audience: "edujain-client",
      algorithm: "HS256",
    }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    issuer: "edujain-api",
    audience: "edujain-client",
    algorithms: ["HS256"],
  });
}