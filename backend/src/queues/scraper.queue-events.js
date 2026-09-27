import { QueueEvents } from "bullmq";

const scraperQueueEvents = new QueueEvents("product-scraper", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});

export default scraperQueueEvents;