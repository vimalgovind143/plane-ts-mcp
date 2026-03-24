// Error Classes for Plane API

export class PlaneAPIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public responseBody: string
  ) {
    super(message);
    this.name = "PlaneAPIError";
  }
}

export class AuthenticationError extends PlaneAPIError {
  constructor(message: string) {
    super(message, 401, "");
    this.name = "AuthenticationError";
  }
}

export class NotFoundError extends PlaneAPIError {
  constructor(resource: string, id: string) {
    super(`${resource} not found: ${id}`, 404, "");
    this.name = "NotFoundError";
  }
}

export class RateLimitError extends PlaneAPIError {
  constructor(message: string, public retryAfter?: number) {
    super(message, 429, "");
    this.name = "RateLimitError";
  }
}

export class ValidationError extends PlaneAPIError {
  constructor(message: string, public field?: string) {
    super(message, 400, "");
    this.name = "ValidationError";
  }
}
