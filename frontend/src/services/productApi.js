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
  console.log(data)

  if (!response.ok) {
    throw new Error(data.message || "Unable to discover product");
  }

  return data;
};

export const trackProduct = async (trackToken, token,targetPrice) => {
  const response = await fetch(`${API_BASE_URL}/products/track`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      trackToken,
      targetPrice:Number(targetPrice)
    }),
  });

  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Unable to track product");
  }

  return data;
};

export const updateTargetPrice = async (
  trackedProductId,
  targetPrice,
  token
) => {
  const response = await fetch(
    `${API_BASE_URL}/products/${trackedProductId}/target-price`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        targetPrice: Number(targetPrice),
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update target price"
    );
  }

  return data;
};

export const removeTrackedProduct = async (trackedProductId, token) => {
  const response = await fetch(
    `${API_BASE_URL}/products/${trackedProductId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to remove tracked product");
  }

  return data;
};

export const getTrackedProducts = async (token) => {
  const response = await fetch(`${API_BASE_URL}/products`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch tracked products");
  }

  return data;
};