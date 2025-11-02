/**
 * Standardized response helper for consistent API responses
 */
class ResponseHelper {
  static success(reply, data = null, message = 'Success', statusCode = 200) {
    return reply.status(statusCode).send({
      success: true,
      message,
      data
    });
  }

  static error(reply, message = 'An error occurred', statusCode = 500, error = null) {
    const response = {
      success: false,
      message
    };

    if (error && process.env.NODE_ENV === 'development') {
      response.error = error.message || error;
    }

    return reply.status(statusCode).send(response);
  }

  static validationError(reply, errors) {
    return reply.status(400).send({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  static notFound(reply, message = 'Resource not found') {
    return reply.status(404).send({
      success: false,
      message
    });
  }

  static unauthorized(reply, message = 'Unauthorized') {
    return reply.status(401).send({
      success: false,
      message
    });
  }
}

module.exports = ResponseHelper;

