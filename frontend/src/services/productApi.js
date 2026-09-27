const API_BASE_URL = "http://localhost:5000/api";

export const discoverProduct = async (url) => {
  const response = await fetch(`${API_BASE_URL}/products/discover`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to discover product");
  }

  return data;
};

export const trackProduct = async (productId, token) => {
  const response = await fetch(`${API_BASE_URL}/products/track`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      productId,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to track product");
  }

  return data;
};