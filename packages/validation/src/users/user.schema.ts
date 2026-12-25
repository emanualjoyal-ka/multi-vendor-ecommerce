import { z } from "zod";

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
}).strict();


export const updateProfileSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(255, "Name cannot exceed 255 characters").optional(),
    phone: z.string().trim().min(10, "Phone number must be at least 10 characters").max(10, "Phone number cannot exceed 10 characters").optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,{
        message: "At least one field is required to update profile"
    }
);


export const updateAddressSchema = z.object({
    full_name: z.string().trim().min(2).max(150).optional(),
    phone: z.string().trim().min(10).max(20).optional(),
    line1: z.string().trim().min(1).max(255).optional(),
    line2: z.string().trim().max(255).nullable().optional(),
    city: z.string().trim().min(1).max(100).optional(),
    state: z.string().trim().min(1).max(100).optional(),
    postal_code: z.string().trim().min(1).max(20).optional(),
    country: z.string().trim().min(1).max(100).optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,{
        message: "At least one field is required to update address"
    }
);

export const createAddressSchema = z.object({
    full_name: z.string().trim().min(2).max(150),
    phone: z.string().trim().min(10).max(20),
    line1: z.string().trim().min(1).max(255),
    line2: z.string().trim().max(255).nullable().optional(),
    city: z.string().trim().min(1).max(100),
    state: z.string().trim().min(1).max(100),
    postal_code: z.string().trim().min(1).max(20),
    country: z.string().trim().min(1).max(100)
}).strict()


export const changeEmailSchema=z.object({
    email:z.email("Invalid email address")
}).strict()


export const addSellerProfileSchema = z.object({
    business_name:z.string().trim().min(3, "Business name must contain at least 3 characters"),
    business_email:z.email("Invalid email address"),
    businees_phone:z.string().min(10, "Invalid phone number").optional(),
    tax_identifier:z.string().min(10, "Invalid tax identifier").optional()
}).strict();