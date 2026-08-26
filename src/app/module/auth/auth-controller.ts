import type { Request, Response, NextFunction } from "express";

import { AuthServices } from "./auth-services.js";
import {
  changePasswordInput,
  forgotPasswordInput,
  resetPasswordInput,
  signInInput,
  signUpInput,
  verifyEmailInput,
} from "./dto/auth-dto.js";
import { ApiResponse } from "../../common/utils/api-response.js";
import { env } from "../../common/config/env.js";
import type { AuthRequest } from "../../common/middleware/authenticate-middleware.js";
import { ApiError } from "../../common/utils/api-error.js";

export class AuthController {
  //* 1. utility function for set cookie
  private static async setCookie(res: Response, name: string, token: string) {
    res.cookie(name, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
      maxAge: 1 * 24 * 60 * 60 * 1000,
    });
  }
  //* 2. singUp controller
  static async signUp(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parse = signUpInput.parse(req.body);
      const result = await AuthServices.signUp(parse);

      ApiResponse.created(res, result.message, result.user);
    } catch (error) {
      next(error);
    }
  }

  //* 3. signIn controller
  static async signIn(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parse = signInInput.parse(req.body);
      const result = await AuthServices.signIn(parse);

      if (result.accessToken) {
        await AuthController.setCookie(res, "auth-session", result.accessToken);
      }

      ApiResponse.ok(res, result.message, {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
    } catch (error) {
      next(error);
    }
  }

  //* 4. verify email controller
  static async verifyEmail(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parse = verifyEmailInput.parse(req.query);
      const result = await AuthServices.verifyEmail(parse);

      ApiResponse.ok(res, result.message);
    } catch (error) {
      next(error);
    }
  }

  //* 5. re-generate verify email controller
  static async generateEmailVerificationLink(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parse = forgotPasswordInput.parse(req.body);
      const result = await AuthServices.generateEmailVerificationLink(parse);

      ApiResponse.ok(res, result.message);
    } catch (error) {
      next(error);
    }
  }

  //* 6. forgot password controller
  static async forgotPassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parse = forgotPasswordInput.parse(req.body);
      const result = await AuthServices.forgotPassword(parse);

      ApiResponse.ok(res, result.message);
    } catch (error) {
      next(error);
    }
  }

  //* 7. reset password controller
  static async resetPassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const token = req.query.token;
      const password = req.body.password;
      const parse = resetPasswordInput.parse({ token, password });
      const result = await AuthServices.resetPassword(parse);

      ApiResponse.ok(res, result.message);
    } catch (error) {
      next(error);
    }
  }

  //* 8. change password controller
  static async changePassword(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        throw ApiError.unauthorized(
          "Authorization token is invalid or missing",
        );
      }
      const parse = changePasswordInput.parse(req.body);
      const result = await AuthServices.changePassword(user.userId, parse);

      ApiResponse.ok(res, result.message);
    } catch (error) {
      next(error);
    }
  }

  //* 9. profile controller
  static async me(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        throw ApiError.unauthorized(
          "Authorization token is invalid or missing",
        );
      }
      const result = await AuthServices.me(user.userId);

      ApiResponse.ok(res, "User profile fetched successfully", result);
    } catch (error) {
      next(error);
    }
  }

  //* 10. delete user controller
  static async deleteUser(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        throw ApiError.unauthorized(
          "Authorization token is invalid or missing",
        );
      }
      const result = await AuthServices.deleteUser(user.userId);

      ApiResponse.ok(res, result.message);
    } catch (error) {
      next(error);
    }
  }

  //* 11. logout controller
  static async logout(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        throw ApiError.unauthorized(
          "Authorization token is invalid or missing",
        );
      }
      res.clearCookie("auth-session");
      await AuthServices.logout(user.userId);

      ApiResponse.ok(res, "Logout successfully");
    } catch (error) {
      next(error);
    }
  }
}
