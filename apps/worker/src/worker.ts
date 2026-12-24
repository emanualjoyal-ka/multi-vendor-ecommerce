import { emailWorker } from "./workers/email.worker.js";

async function shutdown() {
  console.log("Shutting down worker...");

  await emailWorker.close();

  console.log("Worker stopped gracefully.");

  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

console.log("Background worker application started!");
