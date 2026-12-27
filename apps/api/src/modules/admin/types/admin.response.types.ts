import { SellerProfile } from "../../../../../../packages/database/generated/prisma/client.js";
import { Pagination } from "../../../common/types/pagination.response.types.js";

export type GetSellerProfileApplicationsResponse= {
  data:SellerProfile[];
  pagination:Pagination;
}

export interface RegisterAdminResponse{
    id:string;
    name:string;
    email:string;
    roles:string[];
}