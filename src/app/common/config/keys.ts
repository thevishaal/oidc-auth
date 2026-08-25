import fs from "node:fs";
import path from "node:path";

const certPath =
  process.env.NODE_ENV === "production"
    ? "/etc/secrets"
    : path.resolve(process.cwd(), "cert");

export const PRIVATE_KEY = fs.readFileSync(
  path.resolve(certPath, "private-key.pem"),
  "utf-8",
);
export const PUBLIC_KEY = fs.readFileSync(
  path.resolve(certPath, "public-key.pub"),
  "utf-8",
);
