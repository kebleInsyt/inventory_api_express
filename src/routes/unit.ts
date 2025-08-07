import { createUnit, deleteUnitById, getUnitById, getUnits, updateUnitById } from "@/controllers/units";
import express from "express";

const unitRouter = express.Router();

unitRouter.post("/unit", createUnit);
unitRouter.get("/unit", getUnits);
unitRouter.get("/unit/:id", getUnitById);
unitRouter.put("/unit/:id", updateUnitById);
unitRouter.delete("/unit/:id", deleteUnitById);

export default unitRouter;
