import createScrapingJob from "./scraper-job.service.js";


const discoverProduct = async (url) => {
  const normalizedUrl = url.trim();

  return createScrapingJob({
    productUrl: normalizedUrl,
    store: "amazon",
  });
};

export default discoverProduct;