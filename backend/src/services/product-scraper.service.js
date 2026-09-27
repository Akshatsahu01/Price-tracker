import scrapeAmazonProduct from "./scrapers/amazon.scraper.js";

const scrapeProduct = async ({ productUrl, store }) => {
  console.log(`Scraping ${store}: ${productUrl}`);

  switch (store.toLowerCase()) {
    case "amazon":
      return await scrapeAmazonProduct(productUrl);

    default:
      throw new Error(
        `Unsupported store: ${store}`
      );
  }
};

export default scrapeProduct;