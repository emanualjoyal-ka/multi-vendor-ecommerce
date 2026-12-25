import { z } from "zod";

export const registerCustomerSchema = z.object({
    name: z.string().trim().min(3, "Name must contain at least 3 characters"),
    email: z.email("Invalid email address"),
    password: z.string().min(8, "Password must contain at least 8 characters"),
    phone: z.string().min(10, "Invalid phone number")
}).strict();

export const registerSellerSchema = z.object({
    name: z.string().trim().min(3, "Name must contain at least 3 characters"),
    email: z.email("Invalid email address"),
    password: z.string().min(8, "Password must contain at least 8 characters"),
    phone: z.string().min(10, "Invalid phone number"),
    business_name:z.string().trim().min(3, "Business name must contain at least 3 characters"),
    business_email:z.email("Invalid email address"),
    businees_phone:z.string().min(10, "Invalid phone number").optional(),
    tax_identifier:z.string().min(10, "Invalid tax identifier").optional()
}).strict();


export const loginSchema=z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(8, "Password must contain at least 8 characters"),
    reactivate:z.boolean().default(false).optional()
}).strict()


export const resendVerificationTokenSchema=z.object({
    email:z.email("Invalid email address")
}).strict();


export const sendResetPasswordTokenSchema=z.object({
    email:z.email("Invalid email address")
}).strict();


export const resetPasswordSchema=z.object({
    token:z.string(),
    newPassword:z.string().min(8,"Password must contain at least 8 characters"),
    confirmPassword:z.string().min(1, "Please confirm your password")
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }).strict();