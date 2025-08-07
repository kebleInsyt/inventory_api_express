import db from "@/db/db";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { generateAccessToken } from "@/utils/generateJWT";



export async function loginUser(req: Request, res: Response) {
  try {
    const { username, email, password } = req.body;

    // Check if required fields exist
    if ((!username && !email) || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    let existingUser =  null;

    if(email) {
        existingUser = await db.user.findUnique({
           where: {
             email
           },
         });
    }

    if(username) {
        existingUser = await db.user.findUnique({
           where: {
             username
           },
         });
    }

    if(!existingUser) {
        return res.status(403).json({
            error: "Wrong credentials",
            data: null
        })
    }

    const passwordMatch = await bcrypt.compare(password, existingUser.password);
    if(!passwordMatch) {
         return res.status(403).json({
           error: "Wrong credentials",
           data: null,
         });
    }

    //remove the password from returned user info
    const { password: _, ...sanitizedUser} =  existingUser;

    const accessToken = generateAccessToken(sanitizedUser)

    const result = {
        ...sanitizedUser,
        accessToken
    }

    return res.json(result);

  } catch (error) {
    console.log(error);
    console.log("====================================");
    return res.status(500).json({ message: "Something Went wrong" });
  }
}
