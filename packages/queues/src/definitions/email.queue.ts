import { Queue } from "bullmq";
import { connection } from "../connections/redis.js";

export interface VerificationEmailJob {
  email: string;
  name: string;
  token: string;
}

export const emailQueue = new Queue<VerificationEmailJob>("email-queue", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000
    },
    removeOnComplete: {
      age: 3600
    },
    removeOnFail: {
      age: 86400
    }
  }
});