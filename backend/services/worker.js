import { Worker } from "bullmq";
import { processLeads } from "./leadProcessor.js";

const worker = new Worker(
  "leadQueue",
  async job => {
    console.log("🔥 Processing job:", job.id);

    await processLeads(job.data.leads);
  },
  {
    connection: {
      host: "127.0.0.1",
      port: 6379
    }
  }
);

worker.on("completed", job => {
  console.log(`✅ Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.log(`❌ Job ${job.id} failed:`, err.message);
});