import scraperQueue from "./queues/scraper.queue.js";

const addTestJob = async () => {
  const job = await scraperQueue.add("test-scraping", {
    productUrl: "https://example.com/product/123",
    store: "amazon",
  });

  console.log("Job added:", job.id);

  await scraperQueue.close();
};

addTestJob();