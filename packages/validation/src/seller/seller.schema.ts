import {z} from "zod"

export const updateSellerProfileSchema = z.object({
    business_name:z.string().trim().min(3, "Business name must contain at least 3 characters").optional(),
    business_email:z.email("Invalid email address").optional(),
    business_phone:z.string().min(10, "Invalid phone number").optional(),
    tax_identifier:z.string().min(10, "Invalid tax identifier").optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,{
        message: "At least one field is required to update profile"
    }
);