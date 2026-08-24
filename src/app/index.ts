import express from "express";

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

  return app;
}
