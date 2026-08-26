import type { Request, Response, NextFunction } from "express";
import Jwt from "jsonwebtoken";

import { ApiError } from "../utils/api-error.js";
import {
  tokenHashFn,
  verifyAccessToken,
  type tokenPayload,
} from "../../module/auth/utils/auth-tokens.js";
import { db } from "../db/index.js";
import { authSessionsTable } from "../db/schema.js";
import { eq } from "drizzle-orm";

export interface AuthRequest extends Request {
  user?: tokenPayload;
}

//* utility function to check authSessions is active or not
async function checkAuthSessions(token: string) {
  const tokenHash = tokenHashFn(token);
  const [tokenInfo] = await db
    .select({ id: authSessionsTable.id })
    .from(authSessionsTable)
    .where(eq(authSessionsTable.tokenHash, tokenHash))
    .limit(1);
  return tokenInfo;
}

export function authenticationMiddleware() {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) return next();

      const [scheme, token] = authHeader.split(" ");
      if (scheme !== "Bearer" || !token) {
        throw ApiError.unauthorized(
          "Authorization token is invalid or missing",
        );
      }

      const decoded = verifyAccessToken(token);

      const tokenInfo = await checkAuthSessions(token);
      if (!tokenInfo) {
        throw ApiError.unauthorized(
          "Authorization token is invalid or missing",
        );
      }

      req.user = decoded;
      next();
    } catch (error) {
      if (error instanceof Jwt.JsonWebTokenError) {
        throw ApiError.unauthorized(
          "Authorization token is invalid or missing",
        );
      }
      next(error);
    }
  };
}

export function restrictMiddleware() {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw ApiError.unauthorized("Authorization token is invalid or missing");
    }
    return next();
  };
}
