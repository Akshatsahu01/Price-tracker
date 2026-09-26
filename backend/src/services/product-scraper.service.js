import scrapeAmazonProduct from "./scrapers/amazon.scraper.js";

const scrapeProduct = async (url) => {
  const parsedUrl = new URL(url);

  const hostname = parsedUrl.hostname.toLowerCase();

  if (
    hostname === "amazon.in" ||
    hostname === "www.amazon.in"
  ) {
    return scrapeAmazonProduct(url);
  }

  throw new Error(
    "Currently only Amazon India is supported."
  );
};

// const scrapeProduct = async ({ productUrl, store }) => {
//   console.log(`Scraping ${store}: ${productUrl}`);

//   // Temporary fake result
//   return {
//     title: "Test Product",
//     price: 49999,
//     productUrl,
//     store,
//   };
// };

// export default scrapeProduct;