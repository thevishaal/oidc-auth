import bcrypt from "bcrypt";

import type {
  ChangePasswordInputType,
  ForgotPasswordInputType,
  ResetPasswordInputType,
  SignInInputType,
  SignUpInputType,
  VerifyEmailInputType,
} from "./dto/auth-dto.js";
import { AuthRepository } from "./auth-repository.js";
import { ApiError } from "../../common/utils/api-error.js";
import {
  generateAccessToken,
  generateRandomToken,
  generateRefreshToken,
  tokenHashFn,
} from "./utils/auth-tokens.js";
import { de } from "zod/locales";

export class AuthServices {
  //* 1. utility function for passwordHash
  private static async passwordHashFn(password: string): Promise<string> {
    const SALT_ROUNDS: number = 10;
    return await bcrypt.hash(password, SALT_ROUNDS);
  }

  //* 2. utility function for compare passwordHash
  private static async passwordHashCompareFn(
    password: string,
    passwordHash: string,
  ): Promise<boolean> {
    return await bcrypt.compare(password, passwordHash);
  }

  //* 3. utility function to send verification email
  private static async generateVerificationTokenAndSendEmail(userId: string) {
    const {
      token: verificationToken,
      tokenHash: verificationTokenHash,
      expiresAt,
    } = generateRandomToken();

    await AuthRepository.saveToken(
      verificationTokenHash,
      "verification",
      userId,
      expiresAt,
    );

    // TODO:- send verification email
    console.log(
      `http://localhost:8080/auth/verify-email?token=${verificationToken}`,
    );

    return verificationToken;
  }

  //* 4. create user service
  static async signUp(data: SignUpInputType) {
    const existingUser = await AuthRepository.findUserByEmail(data.email);
    if (existingUser && !existingUser.deletedAt) {
      throw ApiError.conflict(
        `User already exists with this email ${data.email}`,
      );
    }

    const passwordHash = await AuthServices.passwordHashFn(data.password);
    if (existingUser?.deletedAt) {
      const user = await AuthRepository.updateSoftDeleteUserById(
        data,
        existingUser.id,
        passwordHash,
      );
      return {
        user,
        message: "User created successfully. Now you can signin",
      };
    }

    const user = await AuthRepository.createUser(data, passwordHash);
    if (!user) {
      throw ApiError.internal("User not created");
    }

    const verificationToken =
      await AuthServices.generateVerificationTokenAndSendEmail(user.id);

    return {
      user: { ...user, verificationToken },
      message: "User created successfully. Please check your email",
    };
  }

  //* 5. verify email service
  static async verifyEmail(data: VerifyEmailInputType) {
    const tokenHash = tokenHashFn(data.token);

    const tokenInfo = await AuthRepository.findTokenInfoByToken(
      tokenHash,
      "verification",
    );
    if (
      !tokenInfo ||
      !tokenInfo.expiresAt ||
      tokenInfo.expiresAt < new Date()
    ) {
      throw ApiError.badRequest("Token is invalid or expired");
    }

    const user = await AuthRepository.findUserById(tokenInfo.userId);
    if (!user) {
      throw ApiError.notFound("User not found");
    }
    if (user.emailVerified) {
      throw ApiError.unprocessable("User already verified. you can signin");
    }

    await AuthRepository.updateEmailVerifiedById(tokenInfo.userId);
    await AuthRepository.deleteToken(tokenHash, "verification");
    return { message: "User verified. Now you can signin" };
  }

  //* 6. re-generate verify email token
  static async generateEmailVerificationLink(data: ForgotPasswordInputType) {
    const user = await AuthRepository.findUserByEmail(data.email);
    if (!user) {
      throw ApiError.notFound("Invalid Email. User not found");
    }
    if (user.emailVerified) {
      throw ApiError.unprocessable("User already verified. you can signin");
    }

    const verificationToken =
      await AuthServices.generateVerificationTokenAndSendEmail(user.id);
    return {
      verificationToken,
      message: "Verification link send your email. Please check your email",
    };
  }

  //* 7. signin user service
  static async signIn(data: SignInInputType) {
    const existingUser = await AuthRepository.findUserByEmail(data.email);
    if (!existingUser || existingUser.deletedAt) {
      throw ApiError.badRequest("Invalid email or password");
    }

    if (!existingUser.emailVerified) {
      return {
        refreshToken: null,
        accessToken: null,
        message: "User not verified. first verify your email after signin",
      };
    }

    const isMatch = await AuthServices.passwordHashCompareFn(
      data.password,
      existingUser.passwordHash,
    );
    if (!isMatch) {
      throw ApiError.badRequest("Invalid email or password");
    }

    const { accessToken, accessTokenHash } = generateAccessToken({
      userId: existingUser.id,
      type: "access",
    });
    await AuthRepository.saveAuthTokenById(existingUser.id, accessTokenHash);

    const { refreshToken, refreshTokenHash } = generateRefreshToken({
      userId: existingUser.id,
      type: "refresh",
    });
    await AuthRepository.saveRefreshTokenById(
      existingUser.id,
      refreshTokenHash,
    );

    return { refreshToken, accessToken, message: "Signin successfully" };
  }

  //* 8. forgot password  service
  static async forgotPassword(data: ForgotPasswordInputType) {
    const existingUser = await AuthRepository.findUserByEmail(data.email);
    if (!existingUser || existingUser.deletedAt) {
      throw ApiError.notFound("Invalid email. User not found");
    }

    const {
      token: resetToken,
      tokenHash: resetTokenHash,
      expiresAt,
    } = generateRandomToken();

    await AuthRepository.saveToken(
      resetTokenHash,
      "reset",
      existingUser.id,
      expiresAt,
    );

    // TODO: send email
    console.log(
      `http://localhost:8080/auth/reset-password?token=${resetToken}`,
    );

    return {
      resetToken,
      message: "Reset link send your email. Please check your email",
    };
  }

  //* 9. reset password service
  static async resetPassword(data: ResetPasswordInputType) {
    const tokenHash = tokenHashFn(data.token);
    const tokenInfo = await AuthRepository.findTokenInfoByToken(
      tokenHash,
      "reset",
    );

    if (
      !tokenInfo ||
      !tokenInfo.expiresAt ||
      tokenInfo.expiresAt < new Date()
    ) {
      throw ApiError.badRequest("Token is invalid or expired");
    }

    const passwordHash = await AuthServices.passwordHashFn(data.password);
    await AuthRepository.updatePasswordHashById(tokenInfo.userId, passwordHash);
    await AuthRepository.deleteToken(tokenHash, "reset");

    return { message: "Password Reset successfully. Now you can signin" };
  }

  //* 10. change password service
  static async changePassword(userId: string, data: ChangePasswordInputType) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw ApiError.unauthorized();
    }

    const isMatch = await AuthServices.passwordHashCompareFn(
      data.oldPassword,
      user.passwordHash,
    );
    if (!isMatch) {
      throw ApiError.badRequest("Old password is incorrect");
    }

    const newPasswordCheck = await AuthServices.passwordHashCompareFn(
      data.newPassword,
      user.passwordHash,
    );
    if (newPasswordCheck) {
      throw ApiError.conflict("New password and old passwords are same");
    }

    const passwordHash = await AuthServices.passwordHashFn(data.newPassword);
    await AuthRepository.updatePasswordHashById(userId, passwordHash);

    return { message: "Password updated successfully" };
  }

  //* 11. profile service
  static async me(userId: string) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw ApiError.unauthorized();
    }

    const {
      id,
      firstName,
      lastName,
      email,
      emailVerified,
      profileImageUrl,
      createdAt,
      updatedAt,
    } = user;

    return {
      id,
      firstName,
      lastName,
      email,
      emailVerified,
      profileImageUrl,
      createdAt,
      updatedAt,
    };
  }

  //* 12. delete user service
  static async deleteUser(userId: string) {
    await AuthRepository.softDeleteUser(userId);
    await AuthRepository.deleteAuthSessionsById(userId);
    return { message: "Account deleted" };
  }

  //* 13. logout user service
  static async logout(userId: string) {
    await AuthRepository.deleteAuthSessionsById(userId);
  }
}
