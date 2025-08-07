import {
  createShop,
  getShopAttendants,
  getShopById,
  getShops,
} from "@/controllers/shops";
import express from "express";

const shopRouter = express.Router();

shopRouter.post("/shops", createShop);
shopRouter.get("/shops", getShops);
shopRouter.get("/attendants/shop/:slug", getShopAttendants);
shopRouter.get("/shops/:id", getShopById);
// shopRouter.put("/users/:id", updateUserById);
// shopRouter.put("/users/update-password/:id", updateUserPasswordById);
// shopRouter.delete("/users/:id", deleteUserById);

export default shopRouter;
