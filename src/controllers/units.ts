import db from "@/db/db";
import { Request, Response } from "express";
import bcrypt from "bcrypt";

export async function createUnit(req: Request, res: Response ){

  try {
    const { name, slug, abbreviation } = req.body;

    const trimmedSlug = slug?.trim();

    // Check if unit exists by slug
    const existingUnit = await db.unit.findUnique({
      where: {
        slug: trimmedSlug,
      },
    });

    if (existingUnit)
      return res
        .status(409)
        .json({ error: `Name(${name}) already exists`, data: null });

    //create the unit
    const newUnit = await db.unit.create({
      data: {
        name,
        slug: trimmedSlug,
        abbreviation
      },
    });

    return res.status(201).json({ data: newUnit, error: null });
  } catch (error) {
    console.log(error);
    
    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}

export async function getUnits(req: Request, res: Response) {
  try {
    const units = await db.unit.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!units)
      return res.status(404).json({ data: null, error: "No unit found" });

    return res.status(201).json({ data: units, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}
export async function getUnitById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const unit = await db.unit.findUnique({
      where: {
        id,
      },
    });

    if (!unit)
      return res.status(404).json({ data: null, error: "No Unit found" });

    return res.status(201).json({ data: unit, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}
export async function updateUnitById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { name, abbreviation, slug } = req.body;


    const existingUnit = await db.unit.findUnique({ where: { id } });

    if (!existingUnit) {
      return res.status(404).json({ message: "Unit does not exit" });
    }

    const trimmedSlug = slug?.trim();

    if(trimmedSlug != existingUnit.slug) {
        const existingSlug = await db.unit.findUnique({
          where: {
             slug: trimmedSlug,
          },
        });

        if(existingSlug) {
          return res.status(409).json({ message: `Name(${name}) already exists` });
        }
    }

    const updatedUnit = await db.unit.update({
      where: { id },
      data: {
        name,
        abbreviation,
        slug: trimmedSlug
      }
    });
    return res.status(200).json(updatedUnit);
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
}
export async function deleteUnitById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const unit = await db.unit.findUnique({
      where: {
        id,
      },
    });

    if (unit) {
        await db.unit.delete({
          where: {
            id,
          },
        });
      return res.status(200).json({ success: true });
    } else {
      return res.status(404).json({ message: "Unit not found" });
    }
  } catch (error) {
    console.log(error);
    console.log("====================================");
    return res.status(500).json({ message: "Something Went wrong" });
  }
}
