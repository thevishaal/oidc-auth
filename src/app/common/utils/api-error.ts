export class ApiError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(statusCode: number, message: string, isOperational = true) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  //* badRequest api-error
  static badRequest(message: string = "Bad Request"): ApiError {
    return new ApiError(400, message);
  }

  //* unauthorized api-error
  static unauthorized(message: string = "Unauthorized"): ApiError {
    return new ApiError(401, message);
  }

  //* conflict api-error
  static conflict(message: string = "Conflict"): ApiError {
    return new ApiError(409, message);
  }

  //* not-found api-error
  static notFound(message: string = "Not Found"): ApiError {
    return new ApiError(404, message);
  }

  //* forbidden api-error
  static forbidden(message: string = "Forbidden"): ApiError {
    return new ApiError(429, message);
  }

  //* unprocessable api-error
  static unprocessable(message: string = "Unprocessable Entity"): ApiError {
    return new ApiError(422, message);
  }

  //* internal-server api-error
  static internal(message: string = "Internal Server Error"): ApiError {
    return new ApiError(500, message);
  }
}
