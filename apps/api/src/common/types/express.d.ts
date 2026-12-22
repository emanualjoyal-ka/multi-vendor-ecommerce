declare global {
  namespace Express {
    interface Request {
      user?: {
        user_id: string;
        token_id:string;
        role: string[];
        tokenVersion:number;
      };
    }
  }
}

export {};
