import { Worker } from "bullmq";
import scrapeProduct from "../services/product-scraper.service";

const worker = new Worker(
  "product-scraper",
  async (job) => {
    console.log("Processing job:", job.id);
    console.log("Job data:", job.data);
    console.log("haKuna matata");

    return {
      success: true,
      message: "Job processed successfully",
    };
  },
  {
    connection: {
      host: "localhost",
      port: 6379,
    },
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});


