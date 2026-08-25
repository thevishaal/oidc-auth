import express from "express";

import "./common/db/index.js";
import { errorHandler } from "./common/middleware/error-handler.js";

import DiscoveryRoutes from "./module/discovery/discovery-routes.js";

export function createApplication(): express.Application {
  const app: express.Application = express();

  //* middlewares
  app.use(express.json());

  //* home route
  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Hello, I am from OIDC Server",
    });
  });

  //* health route
  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Server is healthy",
      healthy: true,
    });
  });

  //* services routes
  app.use("/.well-known", DiscoveryRoutes);

  //* middlewares
  app.use(errorHandler);

  return app;
}
