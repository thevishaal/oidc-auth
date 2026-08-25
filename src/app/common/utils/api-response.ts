import type { Response } from "express";

export class ApiResponse {
  //* ok response
  static ok<T>(
    res: Response,
    message: string,
    data: T | null = null,
  ): Response {
    return res.status(200).json({ success: true, message, data });
  }

  //* created response
  static created<T>(
    res: Response,
    message: string,
    data: T | null = null,
  ): Response {
    return res.status(201).json({ success: true, message, data });
  }

  //* no-content response
  static noContent(res: Response): Response {
    return res.status(204).send();
  }

  //* paginated response
  static paginated<T>(
    res: Response,
    message: string,
    data: T,
    meta: {
      limit: number;
      page: number;
      total: number;
    },
  ): Response {
    return res.status(200).json({
      success: true,
      message,
      data,
      meta: {
        ...meta,
        totalPages: Math.ceil(meta.total / meta.limit),
        hasNextPage: meta.page * meta.limit < meta.total,
      },
    });
  }
}
