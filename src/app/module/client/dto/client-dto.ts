import { z } from "zod";

const allowedScope = z.enum(["openid", "profile", "email"]);

export const clientInput = z.object({
  name: z.string().min(2).max(100),
  appUrl: z.url(),
  redirectUris: z.array(z.url()).min(1),
  allowedScopes: z
    .array(allowedScope)
    .min(1)
    .refine((scopes) => scopes.includes("openid"), "openid is required"),
});

export type ClientInputType = z.infer<typeof clientInput>;
