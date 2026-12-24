interface Pagination{
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

interface Sessions {
    id:string;
    created_at:Date
};


export type GetAllSessionResponse= {
  data:Sessions[];
  pagination:Pagination;
}

export interface SendChangeEmailTokenResponse{
    message:string;
    verificationToken?:string
}