import { and, eq } from "drizzle-orm";

import { db } from "../../common/db/index.js";
import {
  authSessionsTable,
  refreshTokensTable,
  tokensTable,
  usersTable,
} from "../../common/db/schema.js";
import type { SignUpInputType } from "./dto/auth-dto.js";

export class AuthRepository {
  //* 1. find user by email
  static async findUserByEmail(email: string) {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);
    return user;
  }

  //* 2. find user by id
  static async findUserById(userId: string) {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);
    return user;
  }

  //* 3. find token info by token
  static async findTokenInfoByToken(
    tokenHash: string,
    name: "reset" | "verification",
  ) {
    const [tokenInfo] = await db
      .select()
      .from(tokensTable)
      .where(
        and(eq(tokensTable.tokenHash, tokenHash), eq(tokensTable.name, name)),
      );
    return tokenInfo;
  }

  //* 4. create user
  static async createUser(
    data: Omit<SignUpInputType, "password">,
    passwordHash: string,
  ) {
    const [user] = await db
      .insert(usersTable)
      .values({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        passwordHash,
        emailVerified: false,
      })
      .returning({
        id: usersTable.id,
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        profileImageUrl: usersTable.profileImageUrl,
        createdAt: usersTable.createdAt,
        updatedAt: usersTable.updatedAt,
      });
    return user;
  }

  //* 5. token save in db
  static async saveToken(
    tokenHash: string,
    name: "reset" | "verification",
    userId: string,
    expiresAt: Date,
  ) {
    await db.insert(tokensTable).values({ name, tokenHash, userId, expiresAt });
  }

  //* 6. delete token
  static async deleteToken(tokenHash: string, name: "reset" | "verification") {
    await db
      .delete(tokensTable)
      .where(
        and(eq(tokensTable.tokenHash, tokenHash), eq(tokensTable.name, name)),
      );
  }

  //* 7. soft delete user
  static async softDeleteUser(userId: string) {
    await db
      .update(usersTable)
      .set({ deletedAt: new Date() })
      .where(eq(usersTable.id, userId));
  }

  //* 8. update email verified field
  static async updateEmailVerifiedById(userId: string) {
    await db
      .update(usersTable)
      .set({ emailVerified: true })
      .where(eq(usersTable.id, userId));
  }

  //* 9. update soft delete user
  static async updateSoftDeleteUserById(
    data: Omit<SignUpInputType, "password">,
    userId: string,
    passwordHash: string,
  ) {
    const [user] = await db
      .update(usersTable)
      .set({
        firstName: data.firstName,
        lastName: data.lastName,
        passwordHash,
        email: data.email,
        deletedAt: null,
      })
      .where(eq(usersTable.id, userId))
      .returning({
        id: usersTable.id,
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        profileImageUrl: usersTable.profileImageUrl,
        createdAt: usersTable.createdAt,
        updatedAt: usersTable.updatedAt,
      });
    return user;
  }

  //* 10. save authToken  by id
  static async saveAuthTokenById(userId: string, tokenHash: string) {
    await db.insert(authSessionsTable).values({ userId, tokenHash });
  }

  //* 11. save refresh token by id
  static async saveRefreshTokenById(
    userId: string,
    tokenHash: string,
    clientId: string | null = null,
    grantedTypeSupport: string = "self",
    scopes: string[] | null = null,
  ) {
    return await db
      .insert(refreshTokensTable)
      .values({ userId, tokenHash, grantedTypeSupport, isSelf: true })
      .returning();
  }

  //* 12. update passwordHash by id
  static async updatePasswordHashById(userId: string, passwordHash: string) {
    await db
      .update(usersTable)
      .set({ passwordHash })
      .where(eq(usersTable.id, userId));
  }

  //* 13. delete authSessions for logout
  static async deleteAuthSessionsById(userId: string) {
    await db
      .delete(authSessionsTable)
      .where(eq(authSessionsTable.userId, userId));
  }
}
