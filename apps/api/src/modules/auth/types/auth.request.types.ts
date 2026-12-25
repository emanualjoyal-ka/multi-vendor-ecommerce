import { AddSellerProfileRequest } from "../../users/types/user.request.types.js";

export interface RegisterCustomerRequest{
    name:string;
    email:string;
    password:string;
    phone:string
}

export interface RegisterSellerRequest extends RegisterCustomerRequest,AddSellerProfileRequest{}

export interface LoginRequest{
    email:string;
    password:string;
    reactivate?:boolean;
}