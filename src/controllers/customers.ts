import db from "@/db/db";
import { Customer } from "@prisma/client";
import { Request, Response } from "express"

export async function createCustomer ( req: Request, res: Response ) {
  
    try {
      const {
        customerType,
        firstname,
        lastname,
        email,
        phone,
        dob,
        gender,
        NIN,
        country,
        location,
        maxCreditLimit,
        maxCreditDays,
        taxPin,
      } = req.body;

      // Check if required fields exist
      if (
        !customerType ||
        !firstname ||
        !lastname ||
        !gender ||
        !country ||
        !phone ||
        !location ||
        !maxCreditLimit ||
        !maxCreditDays
      ) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const trimmedEmail = email?.trim().toLowerCase();
      const trimmedNIN = NIN?.trim();
      const trimmedPhone = phone?.replace(/\D/g, ""); // numeric-only phone number

      // Check if user exists by email, username, or phone
      const existingCustomer = await db.customer.findFirst({
        where: {
          OR: [
            email && { email: { equals: trimmedEmail, mode: "insensitive" } },
            NIN && { NIN: { equals: trimmedNIN, mode: "insensitive" } },
            phone && { phone: trimmedPhone },
          ].filter(Boolean),
        },
      });
 
      if (existingCustomer) {
        let conflictField =
          existingCustomer.email === trimmedEmail
            ? "Email"
            : existingCustomer.NIN === trimmedNIN
            ? "NIN"
            : "Phone";
        let actualData =
          existingCustomer.email === trimmedEmail
            ? trimmedEmail
            : existingCustomer.NIN === trimmedNIN
            ? trimmedNIN
            : trimmedPhone;

        return res
          .status(409)
          .json({ message: `${conflictField}(${actualData}) already exists` });
      }
      
      const newCustomer = await db.customer.create({
        data: {
          customerType,
          firstname,
          lastname,
          email: trimmedEmail,
          phone: trimmedPhone,
          dob,
          gender,
          NIN: trimmedNIN,
          country,
          location,
          maxCreditLimit,
          maxCreditDays,
          taxPin,
        },
      });

      return res.status(201).json(newCustomer);
    } catch ( error ) { 
        // return res.status(400).json({ message: error });
        console.log('====================================');
        console.log(error);
        console.log('====================================');
    }
}


export async function getCustomers (req: Request, res: Response) {
    try {
      const customers = await db.customer.findMany({
        orderBy: { 
            createdAt: 'desc'
        },
      });

      if (customers.length === 0) {
        return res.status(404).json({ message: "No Customer yet" });
      }

      return res.status(200).json(customers);

    } catch (error) {
      // return res.status(400).json({ message: error });
      console.log("====================================");
      console.log(error);
      console.log("====================================");
    }

    
}

export async function getSingleCustomer(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const customer = await db.customer.findUnique({
      where: {
        id
      },
    });

    if (!customer) {
      return res.status(404).json({ message: "No customer found" });
    }

      return res.status(200).json(customer);

  } catch (error) {
    // return res.status(400).json({ message: error });
    console.log("====================================");
    console.log(error);
    console.log("====================================");
  }
}
