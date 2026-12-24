import { Worker } from "bullmq";
import { connection } from "@repo/queues";
import type { VerificationEmailJob } from "@repo/queues";
import { processEmailJob } from "../processors/email.processor.js";

// Create email worker
export const emailWorker = new Worker<VerificationEmailJob>(
  "email-queue",
  processEmailJob,
  {
    connection,
    concurrency: 5,
  }
);

// Listen for successful jobs
emailWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

// Listen for failed jobs
emailWorker.on("failed", (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);
});

// Listen for worker errors
emailWorker.on("error", (error) => {
  console.error("Worker error:", error);
});

console.log("Email worker started!");
