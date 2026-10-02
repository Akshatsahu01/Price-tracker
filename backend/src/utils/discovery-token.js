import jwt from "jsonwebtoken";

const createDiscoveryToken = (product) => {
  return jwt.sign(
    {
      product,
    },
    process.env.DISCOVERY_TOKEN_SECRET,
  );
};


const verifyDiscoveryToken = (token) => {
  return jwt.verify(
    token,
    process.env.DISCOVERY_TOKEN_SECRET
  );
};


export {
  createDiscoveryToken,
  verifyDiscoveryToken,
};