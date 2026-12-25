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

export interface GetProfileResponse{
  name:string;
  email:string;
  phone?:string | null;
  is_email_verified:boolean;
  roles:string[];
}

export interface AddressResponse{
  full_name:string;
  phone:string;
  line1:string;
  line2?:string;
  city:string;
  state:string;
  postal_code:string;
  country:string;
  is_default:boolean;
}

export type GetAddressesResponse={
  addresses:AddressResponse[];
  count:number;
}

export interface addSellerProfileResponse{
  business_name:string;
  business_email:string;
  business_phone?:string | null;
}