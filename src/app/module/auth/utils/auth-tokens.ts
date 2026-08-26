import crypto from "node:crypto";

import Jwt from "jsonwebtoken";

import { PRIVATE_KEY, PUBLIC_KEY } from "../../../common/config/keys.js";

export interface tokenPayload {
  userId: string;
  type: "refresh" | "access";
}

//* 1. generate random token
export function generateRandomToken() {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("SHA256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
  return { token, tokenHash, expiresAt };
}

//* 2. generate access token
export function generateAccessToken(payload: tokenPayload) {
  const accessToken = Jwt.sign(payload, PRIVATE_KEY, {
    algorithm: "RS256",
    expiresIn: "1d",
  });
  const accessTokenHash = crypto
    .createHash("SHA256")
    .update(accessToken)
    .digest("hex");
  return { accessToken, accessTokenHash };
}

//* 3. verify access token
export function verifyAccessToken(token: string) {
  return Jwt.verify(token, PUBLIC_KEY) as tokenPayload;
}

//* 4. generate refresh token
export function generateRefreshToken(payload: tokenPayload) {
  const refreshToken = Jwt.sign(payload, PRIVATE_KEY, {
    algorithm: "RS256",
    expiresIn: "7d",
  });
  const refreshTokenHash = crypto
    .createHash("SHA256")
    .update(refreshToken)
    .digest("hex");
  return { refreshToken, refreshTokenHash };
}

//* 5. verify refresh token
export function verifyRefreshToken(token: string) {
  return Jwt.verify(token, PUBLIC_KEY) as tokenPayload;
}

//* 6. hash token
export function tokenHashFn(token: string) {
  return crypto.createHash("SHA256").update(token).digest("hex");
}
