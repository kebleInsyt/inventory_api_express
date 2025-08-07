import db from "@/db/db";
import { Request, Response } from "express";
import bcrypt from "bcrypt";

export async function createBrand(req: Request, res: Response) {
  try {
    const { name, slug } = req.body;

    const trimmedSlug = slug?.trim();

    // Check if brand exists by slug
    const existingBrand = await db.brand.findUnique({
      where: {
        slug: trimmedSlug,
      },
    });

    if (existingBrand)
      return res
        .status(409)
        .json({ error: `Name(${name}) already exists`, data: null });

    //create the shop
    const newBrand = await db.brand.create({
      data: {
        name,
        slug: trimmedSlug
      },
    });

    return res.status(201).json({ data: newBrand, error: null });

  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}

export async function getBrands(req: Request, res: Response) {
  try {
    const brands = await db.brand.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!brands)
      return res.status(404).json({ data: null, error: "No Brand found" });

    return res.status(201).json({ data: brands, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}
export async function getBrandById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const brand = await db.brand.findUnique({
      where: {
        id,
      },
    });

    if (!brand)
      return res.status(404).json({ data: null, error: "No Brand found" });

    return res.status(201).json({ data: brand, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}
export async function updateBrandById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { name, slug } = req.body;

    const existingBrand = await db.brand.findUnique({ where: { id } });

    if (!existingBrand) {
      return res.status(404).json({ message: "Brand does not exit" });
    }

    const trimmedSlug = slug?.trim();

    if (trimmedSlug != existingBrand.slug) {
      const existingSlug = await db.brand.findUnique({
        where: {
          slug: trimmedSlug,
        },
      });

      if (existingSlug) {
        return res
          .status(409)
          .json({ message: `Name(${name}) already exists` });
      }
    }

    const updatedBrand = await db.brand.update({
      where: { id },
      data: {
        name,
        slug: trimmedSlug,
      },
    });
    return res.status(200).json(updatedBrand);

  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
}
export async function deleteBrandById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const brand = await db.brand.findUnique({
      where: {
        id,
      },
    });

    if (brand) {
      await db.brand.delete({
        where: {
          id,
        },
      });
      return res.status(200).json({ success: true });
    } else {
      return res.status(404).json({ message: "Brand not found" });
    }
  } catch (error) {
    console.log(error);
    console.log("====================================");
    return res.status(500).json({ message: "Something Went wrong" });
  }
}
