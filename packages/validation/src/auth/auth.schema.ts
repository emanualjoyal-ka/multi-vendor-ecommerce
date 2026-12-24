import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(3, "Name must contain at least 3 characters"),
    email: z.email("Invalid email address"),
    password: z.string().min(8, "Password must contain at least 8 characters"),
    phone: z.string().min(10, "Invalid phone number")
}).strict();

export const loginSchema=z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(8, "Password must contain at least 8 characters")
}).strict()
