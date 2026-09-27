import scraperQueue from "../queues/scraper.queue.js";
import scraperQueueEvents from "../queues/scraper.queue-events.js";

const createScrapingJob = async (jobData) => {
  const job = await scraperQueue.add(
    "scrape-product",
    jobData
  );

  console.log("Scraping job added:", job.id);

  const result = await job.waitUntilFinished(
    scraperQueueEvents
  );

  return result;
};

export default createScrapingJob;