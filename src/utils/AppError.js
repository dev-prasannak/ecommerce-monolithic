class AppError extends Error {
    constructor(message, statusCode, options = {}) {
        super(message);

        this.statusCode = statusCode;
        this.isOperational = true;
        this.code = options.code;

        Error.captureStackTrace(this, this.constructor);
    }
}

export default AppError;

