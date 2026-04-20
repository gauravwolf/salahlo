import { Queue } from "bullmq";

export const leadQueue = new Queue("leadQueue", {
  connection: {
    host: "127.0.0.1",
    port: 6379
  }
});