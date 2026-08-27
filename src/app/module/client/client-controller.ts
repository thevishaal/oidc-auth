import type { Request, Response, NextFunction } from "express";
import type { AuthRequest } from "../../common/middleware/authenticate-middleware.js";
import { ApiError } from "../../common/utils/api-error.js";
import { ClientServices } from "./client-services.js";
import { clientInput } from "./dto/client-dto.js";
import { ApiResponse } from "../../common/utils/api-response.js";

export class ClientController {
  //* create client
  static async createClient(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        throw ApiError.unauthorized();
      }

      const parse = clientInput.parse(req.body);
      const result = await ClientServices.createClient(user.userId, parse);

      ApiResponse.created(res, result.message, {
        clientId: result.clientId,
        clientSecret: result.clientSecret,
        clientName: result.name,
        redirectUris: result.redirectUris,
      });
    } catch (error) {
      next(error);
    }
  }
}
