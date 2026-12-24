import type { Response } from "express";
import { ApiResponse } from "../types/api-response.types.js";

type SendResponsePayload<T> = {
    statusCode: number;
    message?: string;
    data?: T;
};

export const sendResponse = <T>(res: Response, payload: SendResponsePayload<T>) => {
  return res.status(payload.statusCode).json({
    success: true,
    ...(payload.message && { message: payload.message }),
    ...(payload.data !== undefined && { data: payload.data }),
  } satisfies ApiResponse<T>);
};