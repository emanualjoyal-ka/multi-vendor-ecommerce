import { Role } from "@repo/shared";

declare global {
  namespace Express {
    interface Request {
      user?: {
        user_id: string;
        token_id:string;
        role: Role[];
        tokenVersion:number;
      };
    }
  }
}

export {};
