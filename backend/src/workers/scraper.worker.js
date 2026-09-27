import { Worker } from "bullmq";
import scrapeProduct from "../services/product-scraper.service.js";

const worker = new Worker(
  "product-scraper",
  async (job) => {
    console.log("Processing job:", job.id);
    const result=await scrapeProduct(job.data);
    console.log("Scraping result:", result);
    return result ;
  },
  {
    connection: {
      host: "localhost",
      port: 6379,
      concurrency: 4,
    },
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});


