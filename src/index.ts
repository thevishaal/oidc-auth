import http from "node:http";
import { createApplication } from "./app/index.js";
import { env } from "./app/common/config/env.js";

async function main() {
  const PORT: number = env.PORT ?? 8080;

  const server: http.Server = http.createServer(createApplication());

  server.listen(PORT, () => {
    console.log(`[Server] is running on PORT: ${PORT}`);
    console.log(`[Server] run in ${env.NODE_ENV} mode`);
  });
}

main().catch((err) => {
  console.log(`[Error] coming from starting`);
  console.log("[Error]:", err);
  process.exit(1);
});
