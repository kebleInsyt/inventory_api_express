import db from "@/db/db";
import { Request, Response } from "express";
import bcrypt from "bcrypt";

export async function createProduct(req: Request, res: Response) {
  try {
    const {
      name,
      description,
      sku,
      batchNo,
      price,
      buyingPrice,
      productCode,
      alertQty,
      stockQty,
      tax,
      expiryDate,
      image,
      barCode,
      slug,
      supplierId,
      unitId,
      brandId,
      categoryId,
    } = req.body;

    // Check if required fields exist
  if (
      !name ||
      !sku ||
      !price ||
      !buyingPrice ||
      !productCode ||
      !alertQty ||
      !stockQty ||
      !expiryDate ||
      !slug ||
      !supplierId ||
      !unitId ||
      !brandId ||
      !categoryId
  ) {
    return res.status(400).json({ message: "Missing required fields" });
  }

    const trimmedSlug = slug?.trim();
    const trimmedSku = sku?.trim();
    const trimmedProductCode = productCode?.trim();
    const trimmedBarCode = barCode?.trim();

    // Check if products unique details is in use  
      const existingProduct = await db.product.findFirst({
        where: {
          OR: [
            slug && { slug: { equals: trimmedSlug, mode: "insensitive" } },
            sku && { sku: { equals: trimmedSku, mode: "insensitive" } },
            productCode && { productCode: { equals: trimmedProductCode, mode: "insensitive" } },
            barCode && { barCode: { equals: trimmedBarCode, mode: "insensitive" } },
          ].filter(Boolean),
        },
      });

      if (existingProduct) {
        let conflictField =
          existingProduct.slug === trimmedSlug
            ? "Slug"
            : existingProduct.sku === trimmedSku
            ? "SKU"
            : existingProduct.productCode === trimmedProductCode
            ? "Product Code"
            : "Bar Code";
        let actualData =
          existingProduct.slug === trimmedSlug
            ? trimmedSlug
            : existingProduct.sku === trimmedSku
            ? trimmedSku
            : existingProduct.productCode === trimmedProductCode
            ? trimmedProductCode
            : trimmedBarCode;

        return res
          .status(409)
          .json({ message: `${conflictField}(${actualData}) already exists` });
      }

    //create the shop
    const newProduct = await db.product.create({
      data: {
        name,
        description,
        sku: trimmedSku,
        batchNo,
        price,
        buyingPrice,
        productCode: trimmedProductCode,
        alertQty,
        stockQty,
        tax,
        expiryDate,
        image,
        barCode: trimmedBarCode,
        slug: trimmedSlug,
        supplierId,
        unitId,
        brandId,
        categoryId,
      },
    });

    return res.status(201).json({ data: newProduct, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}

export async function getProducts(req: Request, res: Response) {
  try {
    const products = await db.product.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!products)
      return res.status(404).json({ data: null, error: "No Product found" });

    return res.status(201).json({ data: products, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}
export async function getProductById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const product = await db.product.findUnique({
      where: {
        id,
      },
    });

    if (!product)
      return res.status(404).json({ data: null, error: "No Product found" });

    return res.status(201).json({ data: product, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}
export async function updateProductById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      sku,
      batchNo,
      price,
      buyingPrice,
      productCode,
      alertQty,
      stockQty,
      tax,
      expiryDate,
      image,
      barCode,
      slug,
      supplierId,
      unitId,
      brandId,
      categoryId,
    } = req.body;

    const existingProduct = await db.product.findUnique({ where: { id } });

    if (!existingProduct) {
      return res.status(404).json({ message: "Product does not exit" });
    }

    const trimmedSlug = slug?.trim();
    const trimmedSku = sku?.trim();
    const trimmedProductCode = productCode?.trim();
    const trimmedBarCode = barCode?.trim();

    // Check if product conflict with other products. exclude the current product
    const conflictingProduct = await db.product.findFirst({
      where: {
        AND: [
          { NOT: { id } },
          {
            OR: [
              trimmedSlug && {
                slug: { equals: trimmedSlug, mode: "insensitive" },
              },
              trimmedSku && {
                sku: { equals: trimmedSku, mode: "insensitive" },
              },
              trimmedProductCode && {
                productCode: {
                  equals: trimmedProductCode,
                  mode: "insensitive",
                },
              },
              trimmedBarCode && {
                barCode: { equals: trimmedBarCode, mode: "insensitive" },
              },
            ].filter(Boolean),
          },
        ],
      },
    });

    if (conflictingProduct) {
      let conflictField =
        conflictingProduct.slug === trimmedSlug
          ? "Slug"
          : conflictingProduct.sku === trimmedSku
          ? "SKU"
          : conflictingProduct.productCode === trimmedProductCode
          ? "Product Code"
          : "Bar Code";
      let actualData =
        conflictingProduct.slug === trimmedSlug
          ? trimmedSlug
          : conflictingProduct.sku === trimmedSku
          ? trimmedSku
          : conflictingProduct.productCode === trimmedProductCode
          ? trimmedProductCode
          : trimmedBarCode;

      return res
        .status(409)
        .json({ message: `${conflictField}(${actualData}) already exists` });
    }

    // Validate expiry date
    const parsedExpiryDate = expiryDate ? new Date(expiryDate) : null;

    if (parsedExpiryDate && isNaN(parsedExpiryDate.getTime())) {
      return res.status(400).json({ message: "Invalid expiryDate format" });
    }

    const updatedProduct = await db.product.update({
      where: { id },
      data: {
        name,
        description,
        sku: trimmedSku,
        batchNo,
        price: Number(price),
        buyingPrice: Number(buyingPrice),
        productCode: trimmedProductCode,
        alertQty: Number(alertQty),
        stockQty: Number(stockQty),
        tax: tax !== undefined ? Number(tax) : null,
        expiryDate: passedExpiryDate,
        image,
        barCode: trimmedBarCode,
        slug: trimmedSlug,
        supplierId,
        unitId,
        brandId,
        categoryId,
      },
    });

    return res.status(200).json(updatedProduct);
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
}
export async function deleteProductById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const product = await db.product.findUnique({
      where: {
        id,
      },
    });

    if (product) {
      await db.product.delete({
        where: {
          id,
        },
      });
      return res.status(200).json({ success: true });
    } else {
      return res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    console.log(error);
    console.log("====================================");
    return res.status(500).json({ message: "Something Went wrong" });
  }
}
