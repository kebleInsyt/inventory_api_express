import db from "@/db/db";
import { Request, Response } from "express";
import bcrypt from "bcrypt";

export async function createShop(req: Request, res: Response ){

  try {
    const { name, slug, location, adminId, attendantIds } = req.body;
    // Check if required fields exist
    // if (!name || !slug || !location || !admin || !attendantIds) return res.status(400).json({ message: "Missing required fields" });

    // Check if user exists by email, username, or phone
    const existingShop = await db.shop.findUnique({
      where: {
        slug,
      },
    });

    if (existingShop)
      return res
        .status(409)
        .json({ error: `Shop(${name}) already exists`, data: null });

    //create the shop
    const newShop = await db.shop.create({
      data: {
        name,
        slug,
        location,
        adminId,
        attendantIds,
      },
    });

    return res.status(201).json({ data: newShop, error: null });
  } catch (error) {
    console.log(error);
    
    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}

export async function getShops(req: Request, res: Response) {
    try {
        const shops = await db.shop.findMany({
            orderBy: {
                createdAt: "desc"
            }
        });

        if(!shops) return res.status(404).json({ data : null , error: "No shop found" });

        return res.status(201).json({ data : shops , error: null });
    } catch(error) {
        console.log(error);

        return res.status(500).json({ error: "Something Went wrong:", data: null })
    }
}

export async function getShopAttendants(req: Request, res: Response) {
    const { slug } = req.params;
  try {
    const existingShop = await db.shop.findUnique({
      where: {
        slug
      },
    });

    if (!existingShop) return res.status(404).json({ data: null, error: "No shop found" });

    // get users whose ids are in the attendant ids of the exiting shop
    const attendants = await db.user.findMany({
        where: {
            id: {
                in: existingShop.attendantIds
            }
        },
         select: {
            id: true,
            username: true,
            firstname: true,
            lastname: true,
            phone: true,
            email: true
        }
    })

    return res.status(201).json({ data: attendants, error: null });

  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}

export async function getShopById(req: Request, res: Response) {
    const { id } = req.params;
  try {
    const shop = await db.shop.findUnique({
      where: {
        id
      },
    });

    if (!shop) return res.status(404).json({ data: null, error: "No shop found" });

    return res.status(201).json({ data: shop, error: null });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ error: "Something Went wrong:", data: null });
  }
}