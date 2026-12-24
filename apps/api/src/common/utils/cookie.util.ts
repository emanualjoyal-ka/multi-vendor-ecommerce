import type { CookieOptions } from "express";
import { Response } from "express";
import { env } from "../../config/env.js";

export const refreshCookieOptions:CookieOptions= {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path:"/"
};


export const clearAuthCookies = (res: Response) => {
    res.clearCookie("refreshToken",refreshCookieOptions);
};
