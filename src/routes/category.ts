import { createCategory, deleteCategoryById, getCategories, getCategoryById, updateCategoryById } from "@/controllers/categories";
import express from "express";

const categoryRouter = express.Router();

categoryRouter.post("/category", createCategory);
categoryRouter.get("/category", getCategories);
categoryRouter.get("/category/:id", getCategoryById);
categoryRouter.put("/category/:id", updateCategoryById);
categoryRouter.delete("/brand/:id", deleteCategoryById);

export default categoryRouter;
