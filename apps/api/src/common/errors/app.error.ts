
class ApiError extends Error {
    statusCode:number;
    isOperational:boolean;
    errorCode?: string;
    constructor(message:string, statusCode:number=500,errorCode?: string) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        this.errorCode = errorCode;
        Error.captureStackTrace(this, this.constructor);
    }
}

export default ApiError