import { env } from "../../common/config/env.js";
import type { Request, Response, NextFunction } from "express";
import { getJWKS } from "../../common/config/jwks.js";

export class DiscoveryController {
  //* get discovery
  static async getDiscoveryJSON(
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ISSUER = env.APP_URL;
      res.status(200).json({
        issuer: `${ISSUER}`,
        authorization_endpoint: `${ISSUER}/o/oauth/authenticate`,
        token_endpoint: `${ISSUER}/token`,
        userinfo_endpoint: `${ISSUER}/userinfo`,
        revocation_endpoint: `${ISSUER}/revoke`,
        jwks_uri: `${ISSUER}/.well-known/o/jwks.json`,
        response_types_supported: ["code", "token", "id_token", "none"],
        response_modes_supported: ["query"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        scopes_supported: ["openid", "email", "profile"],
        token_endpoint_auth_methods_supported: [
          "client_secret_post",
          "client_secret_basic",
        ],
        claims_supported: [
          "aud",
          "email",
          "email_verified",
          "exp",
          "family_name",
          "given_name",
          "iat",
          "iss",
          "name",
          "picture",
          "sub",
        ],
        code_challenge_methods_supported: ["S256"],
        grant_types_supported: ["authorization_code", "refresh_token"],
        authorization_response_iss_parameter_supported: true,
      });
    } catch (error) {
      next(error);
    }
  }

  //* get public jwks
  static async getPublicJwks(
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    res.status(200).json(getJWKS());
  }
}
