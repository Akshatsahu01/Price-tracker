import { Queue } from "bullmq";

const scraperQueue = new Queue("product-scraper", {
  connection: {
    host: "localhost",
    port: 6379,
  },
    defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: true,
  },
});

export default scraperQueue;    