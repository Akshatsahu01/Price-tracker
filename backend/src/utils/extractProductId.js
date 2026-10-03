const extractProductId = (url, storeName) => {
  const parsedUrl = new URL(url);

  if (storeName.toLowerCase() === "amazon") {
    const match = parsedUrl.pathname.match(
      /\/(?:dp|gp\/product)\/([^/]+)/i
    );

    if (!match) {
      throw new Error("Unable to extract Amazon product ID");
    }

    return match[1];
  }

  throw new Error(`Unsupported store: ${storeName}`);
};

export default extractProductId;