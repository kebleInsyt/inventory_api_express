import { createProduct, deleteProductById, getProductById, getProducts, updateProductById } from "@/controllers/products";
import express from "express";

const productRouter = express.Router();

productRouter.post("/product", createProduct);
productRouter.get("/product", getProducts);
productRouter.get("/product/:id", getProductById);
productRouter.put("/product/:id", updateProductById);
productRouter.delete("/product/:id", deleteProductById);

export default productRouter;
