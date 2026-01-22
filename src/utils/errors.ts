import {StatusCodes} from 'http-status-codes';


export class AppError extends Error {
    constructor(
        public message: string,
        public statusCode: number,
        public code?: string,
    ) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class NotFoundError extends AppError {
    constructor(message: string = 'Resource Not Found') {
        super(message, StatusCodes.NOT_FOUND);
    }
}

export class ValidationError extends AppError {
    constructor(message: string = 'Validation Failed') {
        super(message, StatusCodes.UNPROCESSABLE_ENTITY);
    }
}


export class UnauthorizedError extends AppError {
    constructor(message: string = 'Authentication Required', code?: string) {
        super(message, StatusCodes.UNAUTHORIZED, code);
    }
}

export class PasswordChangeRequiredError extends AppError {
    constructor(
        message: string = 'Password change required',
        code?: string,
        public readonly session?: string,
        public readonly challengeParameters?: Record<string, string>
    ) {
        super(message, StatusCodes.FORBIDDEN, code);
        this.name = 'PasswordChangeRequiredError';
    }
}

export class ForbiddenError extends AppError {
    constructor(message: string = 'Insufficient Permission') {
        super(message, StatusCodes.FORBIDDEN);
    }
}

export class ConflictError extends AppError {
    constructor(message: string = 'Resource Conflict') {
        super(message, StatusCodes.CONFLICT);
    }
}

export class BadRequestError extends AppError {
    constructor(message: string = 'Bad Request') {
        super(message, StatusCodes.BAD_REQUEST);
    }
}

export class InternalServerError extends AppError {
    constructor(message: string = 'Internal Server Error') {
        super(message, StatusCodes.INTERNAL_SERVER_ERROR);
    }
}

