import { chromium } from "playwright";

const AMAZON_TIMEOUT = 30000;

const parsePrice = (priceText) => {
  if (!priceText) {
    return null;
  }

  const cleanedPrice = priceText
    .replace(/[^\d.,]/g, "")
    .replace(/,/g, "");

  const price = Number(cleanedPrice);

  return Number.isFinite(price) ? price : null;
};

const scrapeAmazonProduct = async (url) => {
  let browser;

  try {
    browser = await chromium.launch({
      headless: false,
    });

    const page = await browser.newPage({
      viewport: {
        width: 1366,
        height: 768,
      },
      locale: "en-IN",
    });

    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: AMAZON_TIMEOUT,
    });

    // -----------------------------
    // 1. Wait for product title
    // -----------------------------

    const titleLocator = page
      .locator("#productTitle")
      .first();

    await titleLocator.waitFor({
      state: "visible",
      timeout: AMAZON_TIMEOUT,
    });

    const title = (
      await titleLocator.innerText()
    ).trim();

    // -----------------------------
    // 2. Product image
    // -----------------------------

    const imageLocator = page
      .locator("#landingImage")
      .first();

    let imageUrl = null;

    if (await imageLocator.count() > 0) {
      imageUrl = await imageLocator.getAttribute("src");

      // Fallback to high-resolution image
      if (!imageUrl) {
        imageUrl = await imageLocator.getAttribute(
          "data-old-hires"
        );
      }
    }

    // -----------------------------
    // 3. Product price
    // -----------------------------

    const priceLocator = page
      .locator("#corePrice_feature_div")
      .first()
      .locator(
        ".apex-pricetopay-value .a-offscreen"
      )
      .first();

    await priceLocator.waitFor({
      state: "visible",
      timeout: 10000,
    });

    const priceText = (
      await priceLocator.innerText()
    ).trim();

    const currentPrice = parsePrice(priceText);

    // -----------------------------
    // 4. Required value validation
    // -----------------------------

    if (!title) {
      console.log("Can't extract Title of the product ")
      throw new Error(
        "Unable to extract Amazon product title"
      );
    }

    if (currentPrice === null) {
      console.log("CurrentPrice can't be null")
      throw new Error(
        `Unable to parse Amazon price: ${priceText}`
      );
    }

    // -----------------------------
    // 5. Return scraped data
    // -----------------------------

    return {
      url,
      title,
      imageUrl,
      storeName: "Amazon",
      currentPrice,
    };
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

export default scrapeAmazonProduct;