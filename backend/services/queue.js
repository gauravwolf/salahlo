import { Queue } from "bullmq";

let leadQueue = null;

// 🔥 ONLY create queue in development
if (process.env.NODE_ENV !== "production") {
  leadQueue = new Queue("leadQueue", {
    connection: {
      host: "127.0.0.1",
      port: 6379
    }
  });
}

export { leadQueue };