import type { Job } from "bullmq";
import type { VerificationEmailJob } from "@repo/queues";

export async function processEmailJob(job: Job<VerificationEmailJob>) {
  console.log("--------------------------------");
  console.log("Processing Email Job");
  console.log("--------------------------------");

  console.log("Job ID:", job.id);
  console.log("Job Name:", job.name);

  const { email, name, token } = job.data;

  console.log("Email:", email);
  console.log("Name:", name);
  console.log("Token:", token);

  console.log("Email processing completed!");

  return {
    success: true,
    email
  };
}
