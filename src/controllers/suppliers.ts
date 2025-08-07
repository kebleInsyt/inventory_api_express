import db from "@/db/db";
import { Customer } from "@prisma/client";
import { Request, Response } from "express"

export async function createSupplier ( req: Request, res: Response ) {
  
    try {
      const {
        supplierType,
        name,
        contactPerson,
        email,
        phone,
        website,
        country,
        location,
        taxPin,
        regNumber,
        bankAccountNumber,
        bankName,
        paymentTerms,
        logo,
        rating,
        notes,
      } = req.body;

      // Check if required fields exist
      if (
        !supplierType ||
        !name ||
        !contactPerson ||
        !phone ||
        !country ||
        !location
      ) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const trimmedEmail = email?.trim().toLowerCase();
      const trimmedReg = regNumber?.trim();
      const trimmedPhone = phone?.replace(/\D/g, ""); // numeric-only phone number

      // Check if user exists by email, username, or phone
      const existingSupplier = await db.supplier.findFirst({
        where: {
          OR: [
            email && { email: { equals: trimmedEmail, mode: "insensitive" } },
            regNumber && { regNumber: { equals: trimmedReg, mode: "insensitive" } },
            phone && { phone: trimmedPhone },
          ].filter(Boolean),
        },
      });

      if (existingSupplier) {
        let conflictField =
          existingSupplier.email === trimmedEmail
            ? "Email"
            : existingSupplier.regNumber === trimmedReg
            ? "Registration Number"
            : "Phone";
        let actualData =
          existingSupplier.email === trimmedEmail
            ? trimmedEmail
            : existingSupplier.regNumber === trimmedReg
            ? trimmedReg
            : trimmedPhone;

        return res
          .status(409)
          .json({ message: `${conflictField}(${actualData}) already exists` });
      }

      const newSupplier = await db.supplier.create({
        data: {
          supplierType,
          name,
          contactPerson,
          email: trimmedEmail,
          phone: trimmedPhone,
          website,
          country,
          location,
          taxPin,
          regNumber: trimmedReg,
          bankAccountNumber,
          bankName,
          paymentTerms,
          logo,
          rating,
          notes,
        },
      });

      return res.status(201).json(newSupplier);
    } catch (error) {
      // return res.status(400).json({ message: error });
      console.log("====================================");
      console.log(error);
      console.log("====================================");
    }
}


export async function getSuppliers (req: Request, res: Response) {
    try {
      const suppliers = await db.supplier.findMany({
        orderBy: { 
            createdAt: 'desc'
        },
      });

    if (suppliers.length === 0) {
      return res.status(404).json({ message: "No Supplier yet" });
    }

      return res.status(200).json(suppliers);

    } catch (error) {
      // return res.status(400).json({ message: error });
      console.log("====================================");
      console.log(error);
      console.log("====================================");
    }

    
}

export async function getSingleSupplier(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const supplier = await db.supplier.findUnique({
      where: {
        id
      },
    });

    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    return res.status(200).json(supplier);

  } catch (error) {
    // return res.status(400).json({ message: error });
    console.log("====================================");
    console.log(error);
    console.log("====================================");
  }
}
