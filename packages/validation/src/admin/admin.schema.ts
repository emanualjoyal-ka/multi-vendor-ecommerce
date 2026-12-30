import {z} from "zod"

export const rejectSellerProfileApplicationSchema = z.object({
    rejection_reason:z.string().trim().min(3, "Rejection reason must contain at least 3 characters")
}).strict();