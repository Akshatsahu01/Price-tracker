import express from "express";
import { trackProduct,getTrackedProducts,discoverProductController,updateTargetPrice} from "../controllers/product.controller.js";
import protect from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protect, getTrackedProducts);
router.post("/discover",discoverProductController);  //not protected means a user can search a product without logging in
router.post("/track", protect, trackProduct);
router.patch("/:trackedProductId/target-price",protect,updateTargetPrice);

export default router;