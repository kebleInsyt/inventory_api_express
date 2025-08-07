import db from "@/db/db";
import { Request, Response } from "express";
import bcrypt from "bcrypt";

export async function createCategory(req: Request, res: Response) {
  try {
    const { name, slug } = req.body;

    const trimmedSlug = slug?.trim();

    // Check if category exists by slug
    const existingCategory = await db.category.findUnique({
      where: {
        slug: trimmedSlug,
      },
    });

    if (existingCategory)
      return res
        .status(409)
        .json({ error: `Name(${name}) already exists`, data: null });

    //create the shop
    const newCategory = await db.category.create({
      data: {
        name,
        slug: trimmedSlug,
      },
    });

    return res.status(201).json({ data: newCategory, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}

export async function getCategories(req: Request, res: Response) {
  try {
    const categories = await db.category.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!categories)
      return res.status(404).json({ data: null, error: "No Category found" });

    return res.status(201).json({ data: categories, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}
export async function getCategoryById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const category = await db.category.findUnique({
      where: {
        id,
      },
    });

    if (!category)
      return res.status(404).json({ data: null, error: "No Category found" });

    return res.status(201).json({ data: category, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}
export async function updateCategoryById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { name, slug } = req.body;

    const existingCategory = await db.category.findUnique({ where: { id } });

    if (!existingCategory) {
      return res.status(404).json({ message: "Category does not exit" });
    }

    const trimmedSlug = slug?.trim();

    if (trimmedSlug != existingCategory.slug) {
      const existingSlug = await db.category.findUnique({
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

    const updatedCategory = await db.category.update({
      where: { id },
      data: {
        name,
        slug: trimmedSlug,
      },
    });
    return res.status(200).json(updatedCategory);
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
}
export async function deleteCategoryById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const category = await db.category.findUnique({
      where: {
        id,
      },
    });

    if (category) {
      await db.category.delete({
        where: {
          id,
        },
      });
      return res.status(200).json({ success: true });
    } else {
      return res.status(404).json({ message: "Category not found" });
    }
  } catch (error) {
    console.log(error);
    console.log("====================================");
    return res.status(500).json({ message: "Something Went wrong" });
  }
}
