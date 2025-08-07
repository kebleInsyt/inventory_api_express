import {
  createBrand,
  getBrandById,
  getBrands,
  deleteBrandById,
  updateBrandById,
} from "@/controllers/brands";
import express from "express";

const brandRouter = express.Router();

brandRouter.post("/brand", createBrand);
brandRouter.get("/brand", getBrands);
brandRouter.get("/brand/:id", getBrandById);
brandRouter.put("/brand/:id", updateBrandById);
brandRouter.delete("/brand/:id", deleteBrandById);

export default brandRouter;
