import {
  boolean,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

//* timestamps for all tables
const timestamps = {
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

//* 1. usersTable
export const usersTable = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  firstName: varchar("first_name", { length: 50 }).notNull(),
  lastName: varchar("last_name", { length: 50 }),

  email: varchar("email", { length: 322 }).unique().notNull(),
  emailVerified: boolean("email_verified").default(false).notNull(),

  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  profileImageUrl: text("profile_image_url"),

  deletedAt: timestamp("deleted_at"),
  ...timestamps,
});

//* 2. authSessionsTable
export const authSessionsTable = pgTable("auth_sessions", {
  id: serial("id").primaryKey(),

  tokenHash: varchar("token_hash", { length: 255 }).notNull(),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  ...timestamps,
});

//* 3. clientsTable
export const clientsTable = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),

  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  name: varchar("name", { length: 100 }).notNull(),
  clientSecretHash: varchar("client_secret", { length: 255 }).notNull(),

  appUrl: text("app_url"),

  allowedScopes: text("allowed_scopes").array().notNull(),

  deletedAt: timestamp("deleted_at"),
  ...timestamps,
});

//* 4. redirectUris
export const redirectUrisTable = pgTable(
  "redirect_uris",
  {
    id: serial("id").primaryKey(),

    redirectUri: text("redirect_uri").notNull(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clientsTable.id, { onDelete: "cascade" }),

    ...timestamps,
  },
  (t) => ({
    uniqueClientUri: unique("unique_client_uri").on(t.redirectUri, t.clientId),
  }),
);

//* 5. authorizationsTable
export const authorizationsTable = pgTable("authorization_table", {
  id: serial("id").primaryKey(),
  codeHash: varchar("code_hash", { length: 100 }),

  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  clientId: uuid("client_id")
    .notNull()
    .references(() => clientsTable.id, { onDelete: "cascade" }),

  redirectUri: text("redirect_uri").notNull(),
  scopes: text("scopes").array().notNull(),

  nonce: varchar("nonce", { length: 255 }),

  codeChallenge: varchar("code_challenge", { length: 255 }).notNull(),
  codeChallengeMethod: varchar("code_challenge_method", { length: 5 })
    .default("S256")
    .notNull(),
  usedAt: timestamp("used_at"),

  expiresAt: timestamp("expires_at").notNull(),
  ...timestamps,
});

//* 6. refreshTokens
export const refreshTokensTable = pgTable("refresh_token", {
  tokenHash: varchar("token_hash", { length: 255 }).primaryKey(),

  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  clientId: uuid("client_id").references(() => clientsTable.id, {
    onDelete: "cascade",
  }),

  isSelf: boolean("is_self").default(false).notNull(),
  revokedAt: timestamp("revoked_at"),

  grantedTypeSupport: varchar("granted_type_support", { length: 30 }).notNull(),
  scopes: text("scopes").array(),

  ...timestamps,
});

//* 7. tokens
const tokenNameEnum = pgEnum("name", ["reset", "verification"]);
export const tokensTable = pgTable("tokens", {
  id: serial("id").primaryKey(),

  name: tokenNameEnum("name").notNull(),
  tokenHash: varchar("token_hash", { length: 255 }).notNull(),

  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  expiresAt: timestamp("expires_at"),
  ...timestamps,
});
