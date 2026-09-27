import { Queue } from "bullmq";

const scraperQueue = new Queue("product-scraper", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});

export default scraperQueue;    