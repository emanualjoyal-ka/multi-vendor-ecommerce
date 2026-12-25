
export interface UpdateProfileRequest {
    name?: string;
    phone?: string;
}

export interface UpdateAddressRequest {
    addressId: string;
    full_name?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
}


export interface CreateAddressRequest{
    full_name:string;
    phone:string;
    line1:string;
    line2?:string;
    city:string;
    state:string;
    postal_code:string;
    country:string;
}

export interface AddSellerProfileRequest{
    business_name:string;
    business_email:string;
    business_phone?:string;
    tax_identifier?:string;
}