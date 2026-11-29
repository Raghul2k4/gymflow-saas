class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }

  static success(data, message = 'Success', statusCode = 200) {
    return {
      success: statusCode < 400,
      statusCode: statusCode,
      data: data,
      message: message,
    };
  }

  static error(message = 'Error', statusCode = 400, errors = null) {
    return {
      success: false,
      statusCode: statusCode,
      data: null,
      message: message,
      errors: errors,
    };
  }
}

module.exports = ApiResponse;
