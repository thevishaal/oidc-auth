import express from "express";
import cookieParser from "cookie-parser";

import "./common/db/index.js";
import { authenticationMiddleware } from "./common/middleware/authenticate-middleware.js";
import { errorHandler } from "./common/middleware/error-handler.js";

import DiscoveryRoutes from "./module/discovery/discovery-routes.js";
import AuthRoutes from "./module/auth/auth-routes.js";
import ClientRoutes from "./module/client/client-routes.js";

export function createApplication(): express.Application {
  const app: express.Application = express();

  //* middlewares
  app.use(express.json());
  app.use(cookieParser());
  app.use(authenticationMiddleware());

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
  app.use("/auth", AuthRoutes);
  app.use("/clients", ClientRoutes);

  //* middlewares
  app.use(errorHandler);

  return app;
}
