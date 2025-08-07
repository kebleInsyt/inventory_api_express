import db from "@/db/db";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { User } from "@prisma/client";

export async function createUser ( req: Request, res: Response ) {
  //  console.log("Incoming request body:", req.body);
  //  console.log("Type of req.body:", typeof req.body);

  const {
    username,
    email,
    phone,
    password,
    firstname,
    lastname,
    dob,
    gender,
    image,
    role,
  } = req.body;

  // Check if required fields exist
  if (
    !username ||
    !email ||
    !phone ||
    !password ||
    !firstname ||
    !lastname ||
    !gender ||
    !role
  ) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const trimmedEmail = email?.trim().toLowerCase();
  const trimmedUsername = username?.trim();
  const trimmedPhone = phone?.replace(/\D/g, ""); // numeric-only phone number

  try {
    // Check if user exists by email, username, or phone
    const existingUser = await db.user.findFirst({
      where: {
        OR: [{ email: trimmedEmail }, { username: trimmedUsername }, { phone: trimmedPhone }],
      },
    });

    if (existingUser) {
      let conflictField =
        existingUser.email === trimmedEmail
          ? "Email"
          : existingUser.username === trimmedUsername
          ? "Username"
          : "Phone";
      let actualData =
        existingUser.email === trimmedEmail
          ? email
          : existingUser.username === trimmedUsername
          ? username
          : phone;

      return res
        .status(409)
        .json({ message: `${conflictField}(${actualData}) already exists` });
    }

    // hash password
    const hashedpwd = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await db.user.create({
      data: {
        username: trimmedUsername,
        email: trimmedEmail,
        phone: trimmedEmail,
        password: hashedpwd,
        firstname,
        lastname,
        dob,
        gender,
        image: image ? image : "https://placehold.co/400",
        role,
      },
    });

    //exclude the password from the returned data
    const { password: _, ...sanitizedUsers } = newUser;

    return res.status(201).json(sanitizedUsers);
  } catch (error) {
    console.log(error);
    console.log("====================================");
    return res.status(500).json({ message: "Something Went wrong" });
  }
}

export async function getUsers ( req: Request, res: Response ) {
    try {
        const users = await db.user.findMany({
          orderBy: {
            createdAt: "desc",
          },
        });

        if (users) {
            //exclude the password from the returned data
            const filteredUsers =  users.map(user => {
                const { password, ...others} = user;
                return others;
            })
            return res.status(200).json(filteredUsers);
        } else {
              return res.status(404).json({ message: "No user found" });
        }
        
    } catch (error) {
         console.log(error);
        console.log('====================================');
        return res.status(500).json({ message: 'Something Went wrong' });
    }
}
export async function getUserById ( req: Request, res: Response ) {
    const { id } = req.params;

    try {
        const user = await db.user.findUnique({
          where: {
            id,
          },
        });

        if(user){
            //exclude the password from the returned data
            const { password, ...others} = user;
            return res.status(200).json(others);
        } else {
             return res.status(404).json({ message: "User not found"});
        }  

    } catch (error) {
         console.log(error);
         console.log("====================================");
         return res.status(500).json({ message: "Something Went wrong" });
    }
}

export async function updateUserById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const {
      username,
      email,
      phone,
      password,
      firstname,
      lastname,
      dob,
      gender,
      image,
    } = req.body;


    const existingUser = await db.user.findUnique({ where: { id } });

    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const trimmedEmail = email?.trim();
    const trimmedUsername = username?.trim();
    const trimmedPhone = phone?.replace(/\D/g, "");// numeric-only phone number
    ;


    // Check for conflicting fields with other users
    const conflictingUser = await db.user.findFirst({
      where: {
        AND: [
          { id: { not: id } }, // Exclude current user
          {
            OR: [
              email && { email: { equals: trimmedEmail, mode: "insensitive" } },
              username && {
                username: { equals: trimmedUsername, mode: "insensitive" },
              },
              phone && { phone: trimmedPhone },
            ].filter(Boolean),
          },
        ],
      },
    });

    if (conflictingUser) {
      const conflictField =
        conflictingUser.email === trimmedEmail
          ? "Email"
          : conflictingUser.username === trimmedUsername
          ? "Username"
          : "Phone";

      const actualData =
        conflictingUser.email === trimmedEmail
          ? email
          : conflictingUser.username === trimmedUsername
          ? username
          : phone;

      return res
        .status(409)
        .json({ message: `${conflictField} (${actualData}) already exists` });
    }

    // Hash password if provided
    let hashedpwd = existingUser.password;
    if (password) {
      hashedpwd = await bcrypt.hash(password, 10);
    }

    const dataToUpdate: Partial<User> = {
      firstname,
      lastname,
      dob,
      gender,
      image,
      password: hashedpwd,
    };

    if (trimmedUsername) dataToUpdate.username = trimmedUsername;
    if (trimmedEmail) dataToUpdate.email = trimmedEmail;
    if (trimmedPhone) dataToUpdate.phone = trimmedPhone;

    const updatedUser = await db.user.update({
      where: { id },
      data: dataToUpdate,
    });

    const { password: _, ...sanitizedUser } = updatedUser;
    return res.status(200).json(sanitizedUser);
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
}

export async function updateUserPasswordById ( req: Request, res: Response ) {
    const { id } = req.params;
    const { password } = req.body;


    try {
        const user = await db.user.findUnique({
          where: {
            id,
          },
        });
      
        if (!user) {
           return res.status(404).json({ message: "User not found" });
         }

        const hashedpwd = await bcrypt.hash(password, 10);

        const updatedUser = await db.user.update({
            where: {
            id,
            },
            data: {
              password: hashedpwd
            },
        });

        //exclude the password from the returned data
        const { password: _, ...others} = updatedUser;
        return res.status(200).json(others);
            
    } catch (error) {
         console.log(error);
         console.log("====================================");
         return res.status(500).json({ message: "Something Went wrong" });
    }
}

export async function deleteUserById(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const user = await db.user.findUnique({
      where: {
        id,
      },
    });

    if (user) {
        await db.user.delete({
          where: {
            id,
          },
        });
      return res.status(200).json({ success: true });
    } else {
      return res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    console.log(error);
    console.log("====================================");
    return res.status(500).json({ message: "Something Went wrong" });
  }
}

export async function getAttendants(req: Request, res: Response) {
  try {
    const users = await db.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
      where: {
        role: "ATTENDANT"
      }
    });

    if (users) {
      //exclude the password from the returned data
      const filteredUsers = users.map((user) => {
        const { password, ...others } = user;
        return others;
      });
      return res.status(200).json(filteredUsers);
    } else {
      return res.status(404).json({ message: "No user found" });
    }
  } catch (error) {
    console.log(error);
    console.log("====================================");
    return res.status(500).json({ message: "Something Went wrong" });
  }
}